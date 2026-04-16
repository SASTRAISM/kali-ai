from __future__ import annotations

from dataclasses import dataclass

import torch
import torch.nn.functional as F
from torch import Tensor, nn

from app.config import settings


class MultiHeadAttention(nn.Module):
    def __init__(self, hidden_size: int, num_heads: int) -> None:
        super().__init__()
        self.num_heads = num_heads
        self.head_dim = hidden_size // num_heads
        self.q = nn.Linear(hidden_size, hidden_size, bias=False)
        self.k = nn.Linear(hidden_size, hidden_size, bias=False)
        self.v = nn.Linear(hidden_size, hidden_size, bias=False)
        self.out = nn.Linear(hidden_size, hidden_size, bias=False)
        self.dropout = nn.Dropout(0.1)

    def forward(self, x: Tensor) -> Tensor:
        batch_size, seq_len, hidden_size = x.shape
        q = self.q(x).view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)
        k = self.k(x).view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)
        v = self.v(x).view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)

        scores = torch.matmul(q, k.transpose(-2, -1)) * (self.head_dim ** -0.5)
        causal = torch.triu(torch.ones(seq_len, seq_len, device=x.device), diagonal=1).bool()
        scores = scores.masked_fill(causal, float("-inf"))
        probs = F.softmax(scores, dim=-1)
        probs = self.dropout(probs)

        out = torch.matmul(probs, v)
        out = out.transpose(1, 2).contiguous().view(batch_size, seq_len, hidden_size)
        return self.out(out)


class Expert(nn.Module):
    def __init__(self, hidden_size: int, ffn_size: int) -> None:
        super().__init__()
        self.fc1 = nn.Linear(hidden_size, ffn_size)
        self.fc2 = nn.Linear(ffn_size, hidden_size)
        self.act = nn.GELU()
        self.dropout = nn.Dropout(0.1)

    def forward(self, x: Tensor) -> Tensor:
        return self.fc2(self.dropout(self.act(self.fc1(x))))


class MoELayer(nn.Module):
    def __init__(self, hidden_size: int, num_experts: int, active_experts: int, ffn_size: int) -> None:
        super().__init__()
        self.num_experts = num_experts
        self.active_experts = active_experts
        self.experts = nn.ModuleList([Expert(hidden_size, ffn_size) for _ in range(num_experts)])
        self.gate = nn.Linear(hidden_size, num_experts, bias=False)

    def forward(self, x: Tensor) -> Tensor:
        batch_size, seq_len, hidden_size = x.shape
        x_flat = x.view(-1, hidden_size)

        gate_scores = self.gate(x_flat)
        topk_vals, topk_idx = torch.topk(gate_scores, self.active_experts, dim=-1)
        topk_vals = F.softmax(topk_vals, dim=-1)
        output = torch.zeros_like(x_flat)

        for expert_index, expert in enumerate(self.experts):
            mask = (topk_idx == expert_index).any(dim=-1)
            if not mask.any():
                continue

            expert_input = x_flat[mask]
            expert_output = expert(expert_input)
            expert_weights = torch.zeros(mask.sum(), device=x.device, dtype=x.dtype)

            for topk_slot in range(self.active_experts):
                is_this_expert = topk_idx[mask, topk_slot] == expert_index
                expert_weights[is_this_expert] = topk_vals[mask, topk_slot][is_this_expert]

            output[mask] += expert_output * expert_weights.unsqueeze(-1)

        return output.view(batch_size, seq_len, hidden_size)


class TransformerBlock(nn.Module):
    def __init__(self, hidden_size: int, num_heads: int, num_experts: int, active_experts: int, ffn_size: int) -> None:
        super().__init__()
        self.ln1 = nn.LayerNorm(hidden_size)
        self.attn = MultiHeadAttention(hidden_size, num_heads)
        self.ln2 = nn.LayerNorm(hidden_size)
        self.moe = MoELayer(hidden_size, num_experts, active_experts, ffn_size)

    def forward(self, x: Tensor) -> Tensor:
        x = x + self.attn(self.ln1(x))
        x = x + self.moe(self.ln2(x))
        return x


class SLM(nn.Module):
    def __init__(
        self,
        vocab_size: int,
        hidden_size: int,
        num_layers: int,
        num_heads: int,
        num_experts: int,
        active_experts: int,
        max_length: int,
        ffn_size: int,
    ) -> None:
        super().__init__()
        self.max_length = max_length
        self.token_emb = nn.Embedding(vocab_size, hidden_size)
        self.pos_emb = nn.Embedding(max_length, hidden_size)
        self.dropout = nn.Dropout(0.1)
        self.blocks = nn.ModuleList(
            [
                TransformerBlock(hidden_size, num_heads, num_experts, active_experts, ffn_size)
                for _ in range(num_layers)
            ]
        )
        self.ln_final = nn.LayerNorm(hidden_size)
        self.lm_head = nn.Linear(hidden_size, vocab_size, bias=False)
        self.lm_head.weight = self.token_emb.weight

    def forward(self, token_ids: Tensor) -> Tensor:
        _, seq_len = token_ids.shape
        if seq_len > self.max_length:
            raise ValueError(f"Input length {seq_len} exceeds model context window {self.max_length}.")

        pos = torch.arange(seq_len, device=token_ids.device)
        x = self.dropout(self.token_emb(token_ids) + self.pos_emb(pos))
        for block in self.blocks:
            x = block(x)
        x = self.ln_final(x)
        return self.lm_head(x)


@dataclass(slots=True)
class ModelSpec:
    vocab_size: int
    hidden_size: int
    num_layers: int
    num_heads: int
    num_experts: int
    active_experts: int
    max_length: int
    ffn_size: int


class LocalModelRuntime:
    def __init__(self) -> None:
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self._model: SLM | None = None
        self._model_dtype = torch.float16 if self.device.type == "cuda" else torch.float32

    def _load_checkpoint(self) -> dict:
        checkpoint = torch.load(settings.model_path, map_location="cpu", weights_only=True)
        if isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:
            return checkpoint
        if isinstance(checkpoint, dict):
            return {"model_state_dict": checkpoint}
        raise RuntimeError("Unsupported checkpoint format.")

    def _infer_spec(self, state_dict: dict[str, Tensor], checkpoint: dict) -> ModelSpec:
        embed_weight = state_dict["token_emb.weight"]
        pos_weight = state_dict["pos_emb.weight"]
        gate_weight = state_dict["blocks.0.moe.gate.weight"]
        fc1_weight = state_dict["blocks.0.moe.experts.0.fc1.weight"]

        layer_count = len(
            {
                int(key.split(".")[1])
                for key in state_dict
                if key.startswith("blocks.") and len(key.split(".")) > 2
            }
        )

        return ModelSpec(
            vocab_size=int(checkpoint.get("vocab_size", embed_weight.shape[0])),
            hidden_size=int(embed_weight.shape[1]),
            num_layers=layer_count,
            num_heads=12,
            num_experts=int(gate_weight.shape[0]),
            active_experts=2,
            max_length=int(pos_weight.shape[0]),
            ffn_size=int(fc1_weight.shape[0]),
        )

    def load(self) -> SLM:
        if self._model is not None:
            return self._model

        checkpoint = self._load_checkpoint()
        state_dict = checkpoint["model_state_dict"]
        spec = self._infer_spec(state_dict, checkpoint)
        model = SLM(
            vocab_size=spec.vocab_size,
            hidden_size=spec.hidden_size,
            num_layers=spec.num_layers,
            num_heads=spec.num_heads,
            num_experts=spec.num_experts,
            active_experts=spec.active_experts,
            max_length=spec.max_length,
            ffn_size=spec.ffn_size,
        )

        missing, unexpected = model.load_state_dict(state_dict, strict=False)
        if missing or unexpected:
            raise RuntimeError(
                "Checkpoint does not match runtime architecture. "
                f"Missing keys: {missing[:5]}. Unexpected keys: {unexpected[:5]}."
            )

        model.to(device=self.device, dtype=self._model_dtype)
        model.eval()
        self._model = model
        return model

    @torch.inference_mode()
    def generate(
        self,
        token_ids: list[int],
        *,
        max_new_tokens: int = 64,
        temperature: float = 0.35,
        top_k: int = 40,
        top_p: float = 0.9,
        repetition_penalty: float = 1.15,
        eos_token_id: int = 2,
        stop_token_ids: set[int] | None = None,
        stop_sequences: list[list[int]] | None = None,
        blocked_token_ids: set[int] | None = None,
        context_window: int = 512,
    ) -> list[int]:
        model = self.load()
        generated = list(token_ids)
        stop_ids = stop_token_ids or {eos_token_id}
        blocked_ids = blocked_token_ids or set()
        effective_window = min(context_window, model.max_length)
        tracked_stop_sequences = [sequence for sequence in (stop_sequences or []) if sequence]

        for _ in range(max_new_tokens):
            window = generated[-effective_window:]
            x = torch.tensor([window], dtype=torch.long, device=self.device)
            logits = model(x)[:, -1, :].float()

            if blocked_ids:
                blocked_index = torch.tensor(sorted(blocked_ids), dtype=torch.long, device=self.device)
                logits.index_fill_(1, blocked_index, float("-inf"))

            if repetition_penalty > 1.0:
                for token_id in set(generated):
                    token_logit = logits[:, token_id]
                    logits[:, token_id] = torch.where(
                        token_logit < 0,
                        token_logit * repetition_penalty,
                        token_logit / repetition_penalty,
                    )

            if temperature <= 1e-5:
                next_token = int(torch.argmax(logits, dim=-1).item())
                generated.append(next_token)
                if next_token in stop_ids:
                    break

                completion_ids = generated[len(token_ids) :]
                matched_sequence = next(
                    (
                        sequence
                        for sequence in tracked_stop_sequences
                        if len(completion_ids) >= len(sequence) and completion_ids[-len(sequence) :] == sequence
                    ),
                    None,
                )
                if matched_sequence is not None:
                    del generated[-len(matched_sequence) :]
                    break
                continue

            logits = logits / temperature

            if top_k > 0:
                k = min(top_k, logits.shape[-1])
                topk_vals, _ = torch.topk(logits, k)
                min_val = topk_vals[:, -1].unsqueeze(-1)
                logits = logits.masked_fill(logits < min_val, float("-inf"))

            if 0.0 < top_p < 1.0:
                sorted_logits, sorted_indices = torch.sort(logits, descending=True, dim=-1)
                sorted_probs = F.softmax(sorted_logits, dim=-1)
                cumulative_probs = torch.cumsum(sorted_probs, dim=-1)
                sorted_mask = cumulative_probs > top_p
                sorted_mask[..., 1:] = sorted_mask[..., :-1].clone()
                sorted_mask[..., 0] = False
                removal_mask = torch.zeros_like(logits, dtype=torch.bool)
                removal_mask.scatter_(1, sorted_indices, sorted_mask)
                logits = logits.masked_fill(removal_mask, float("-inf"))

            probs = F.softmax(logits, dim=-1)
            next_tok = torch.multinomial(probs, num_samples=1)
            next_token = int(next_tok.item())
            generated.append(next_token)

            if next_token in stop_ids:
                break

            completion_ids = generated[len(token_ids) :]
            matched_sequence = next(
                (
                    sequence
                    for sequence in tracked_stop_sequences
                    if len(completion_ids) >= len(sequence) and completion_ids[-len(sequence) :] == sequence
                ),
                None,
            )
            if matched_sequence is not None:
                del generated[-len(matched_sequence) :]
                break

        return generated


local_model_runtime = LocalModelRuntime()
