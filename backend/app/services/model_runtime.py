from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Iterable

import torch
import torch.nn.functional as F
from torch import Tensor, nn

from app.config import settings


def rms_norm(x: Tensor, weight: Tensor, eps: float = 1e-6) -> Tensor:
    norm = x.pow(2).mean(dim=-1, keepdim=True)
    return x * torch.rsqrt(norm + eps) * weight


def rotate_half(x: Tensor) -> Tensor:
    x1 = x[..., ::2]
    x2 = x[..., 1::2]
    return torch.stack((-x2, x1), dim=-1).flatten(-2)


def apply_rope(x: Tensor, inv_freq: Tensor, positions: Tensor) -> Tensor:
    freqs = torch.einsum("i,j->ij", positions.to(inv_freq.dtype), inv_freq)
    emb = torch.cat((freqs, freqs), dim=-1)
    cos = emb.cos()[None, None, :, :]
    sin = emb.sin()[None, None, :, :]
    return (x * cos) + (rotate_half(x) * sin)


class RMSNorm(nn.Module):
    def __init__(self, hidden_size: int) -> None:
        super().__init__()
        self.weight = nn.Parameter(torch.ones(hidden_size))

    def forward(self, x: Tensor) -> Tensor:
        return rms_norm(x, self.weight)


class Attention(nn.Module):
    def __init__(self, hidden_size: int, num_heads: int) -> None:
        super().__init__()
        self.hidden_size = hidden_size
        self.num_heads = num_heads
        self.head_dim = hidden_size // num_heads
        self.qkv = nn.Linear(hidden_size, hidden_size * 3, bias=False)
        self.proj = nn.Linear(hidden_size, hidden_size, bias=False)
        self.register_buffer("rope_inv", torch.zeros(self.head_dim // 2), persistent=True)

    def forward(self, x: Tensor, mask: Tensor) -> Tensor:
        batch_size, seq_len, _ = x.shape
        qkv = self.qkv(x)
        q, k, v = qkv.chunk(3, dim=-1)

        q = q.view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)
        k = k.view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)
        v = v.view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)

        positions = torch.arange(seq_len, device=x.device)
        q = apply_rope(q, self.rope_inv, positions)
        k = apply_rope(k, self.rope_inv, positions)

        scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(self.head_dim)
        scores = scores.masked_fill(mask, torch.finfo(scores.dtype).min)
        probs = torch.softmax(scores, dim=-1)
        out = torch.matmul(probs, v)
        out = out.transpose(1, 2).contiguous().view(batch_size, seq_len, self.hidden_size)
        return self.proj(out)


class SwiGLU(nn.Module):
    def __init__(self, hidden_size: int, ffn_size: int) -> None:
        super().__init__()
        self.w1 = nn.Linear(hidden_size, ffn_size, bias=False)
        self.w2 = nn.Linear(hidden_size, ffn_size, bias=False)
        self.w3 = nn.Linear(ffn_size, hidden_size, bias=False)

    def forward(self, x: Tensor) -> Tensor:
        return self.w3(F.silu(self.w1(x)) * self.w2(x))


class MoE(nn.Module):
    def __init__(self, hidden_size: int, ffn_size: int, expert_count: int) -> None:
        super().__init__()
        self.router = nn.Linear(hidden_size, expert_count, bias=False)
        self.experts = nn.ModuleList([SwiGLU(hidden_size, ffn_size) for _ in range(expert_count)])

    def forward(self, x: Tensor) -> Tensor:
        routing = torch.softmax(self.router(x), dim=-1)
        expert_outputs = torch.stack([expert(x) for expert in self.experts], dim=-2)
        return (routing.unsqueeze(-1) * expert_outputs).sum(dim=-2)


class DecoderBlock(nn.Module):
    def __init__(self, hidden_size: int, num_heads: int, ffn_size: int, expert_count: int | None) -> None:
        super().__init__()
        self.n1 = RMSNorm(hidden_size)
        self.attn = Attention(hidden_size, num_heads)
        self.n2 = RMSNorm(hidden_size)
        self.ffn = MoE(hidden_size, ffn_size, expert_count) if expert_count else SwiGLU(hidden_size, ffn_size)

    def forward(self, x: Tensor, mask: Tensor) -> Tensor:
        x = x + self.attn(self.n1(x), mask)
        x = x + self.ffn(self.n2(x))
        return x


class SarasModel(nn.Module):
    def __init__(
        self,
        vocab_size: int,
        hidden_size: int,
        num_layers: int,
        num_heads: int,
        ffn_size: int,
        moe_layers: Iterable[int],
        expert_count: int,
        prefix_length: int,
    ) -> None:
        super().__init__()
        self.embed = nn.Embedding(vocab_size, hidden_size)
        self.prefix = nn.Parameter(torch.zeros(1, prefix_length, hidden_size))
        self.layers = nn.ModuleList(
            [
                DecoderBlock(
                    hidden_size=hidden_size,
                    num_heads=num_heads,
                    ffn_size=ffn_size,
                    expert_count=expert_count if layer_index in moe_layers else None,
                )
                for layer_index in range(num_layers)
            ]
        )
        self.norm = RMSNorm(hidden_size)
        self.head = nn.Linear(hidden_size, vocab_size, bias=False)

    def forward(self, token_ids: Tensor) -> Tensor:
        token_embeddings = self.embed(token_ids)
        prefix = self.prefix.expand(token_embeddings.size(0), -1, -1)
        x = torch.cat((prefix, token_embeddings), dim=1)

        seq_len = x.size(1)
        causal_mask = torch.triu(
            torch.ones(seq_len, seq_len, device=x.device, dtype=torch.bool),
            diagonal=1,
        )[None, None, :, :]

        for layer in self.layers:
            x = layer(x, causal_mask)

        x = self.norm(x)
        logits = self.head(x)
        return logits[:, prefix.size(1) :, :]


@dataclass(slots=True)
class ModelSpec:
    vocab_size: int
    hidden_size: int
    num_layers: int
    num_heads: int
    ffn_size: int
    moe_layers: list[int]
    expert_count: int
    prefix_length: int


class LocalModelRuntime:
    def __init__(self) -> None:
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self._model: SarasModel | None = None
        self._model_dtype = torch.float16 if self.device.type == "cuda" else torch.float32

    def _load_checkpoint(self) -> dict:
        checkpoint = torch.load(settings.model_path, map_location="cpu", weights_only=False)
        if not isinstance(checkpoint, dict) or "model_state_dict" not in checkpoint:
            raise RuntimeError("Unsupported checkpoint format.")
        return checkpoint

    def _infer_spec(self, state_dict: dict[str, Tensor], checkpoint: dict) -> ModelSpec:
        embed_weight = state_dict["embed.weight"]
        qkv_weight = state_dict["layers.0.attn.qkv.weight"]
        prefix = state_dict["prefix"]
        moe_layers = sorted(
            {
                int(key.split(".")[1])
                for key in state_dict
                if key.startswith("layers.") and ".ffn.experts." in key
            }
        )
        router_key = next(key for key in state_dict if key.endswith("ffn.router.weight"))
        expert_count = int(state_dict[router_key].shape[0])
        layer_count = len(
            {
                int(key.split(".")[1])
                for key in state_dict
                if key.startswith("layers.") and len(key.split(".")) > 2
            }
        )
        hidden_size = int(embed_weight.shape[1])
        qkv_out = int(qkv_weight.shape[0] // 3)
        if qkv_out != hidden_size:
            raise RuntimeError("Unexpected qkv layout in checkpoint.")
        num_heads = 12 if hidden_size % 12 == 0 else max(1, hidden_size // 64)
        ffn_size = int(state_dict["layers.0.ffn.w1.weight"].shape[0])
        return ModelSpec(
            vocab_size=int(checkpoint.get("vocab_size", embed_weight.shape[0])),
            hidden_size=hidden_size,
            num_layers=layer_count,
            num_heads=num_heads,
            ffn_size=ffn_size,
            moe_layers=moe_layers,
            expert_count=expert_count,
            prefix_length=int(prefix.shape[1]),
        )

    def load(self) -> SarasModel:
        if self._model is not None:
            return self._model

        checkpoint = self._load_checkpoint()
        state_dict = checkpoint["model_state_dict"]
        spec = self._infer_spec(state_dict, checkpoint)
        model = SarasModel(
            vocab_size=spec.vocab_size,
            hidden_size=spec.hidden_size,
            num_layers=spec.num_layers,
            num_heads=spec.num_heads,
            ffn_size=spec.ffn_size,
            moe_layers=spec.moe_layers,
            expert_count=spec.expert_count,
            prefix_length=spec.prefix_length,
        )

        remapped_state = {}
        for key, value in state_dict.items():
            remapped_key = key.replace(".attn.rope.inv", ".attn.rope_inv")
            remapped_state[remapped_key] = value

        missing, unexpected = model.load_state_dict(remapped_state, strict=False)
        if missing or unexpected:
            raise RuntimeError(
                f"Checkpoint mismatch while loading model. Missing: {missing}. Unexpected: {unexpected}."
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
        max_new_tokens: int = 160,
        temperature: float = 0.8,
        top_p: float = 0.92,
        eos_token_id: int = 3,
        stop_token_ids: set[int] | None = None,
        context_window: int = 512,
    ) -> list[int]:
        model = self.load()
        generated = list(token_ids)
        stop_ids = stop_token_ids or {eos_token_id}

        for _ in range(max_new_tokens):
            window = generated[-context_window:]
            input_ids = torch.tensor([window], device=self.device, dtype=torch.long)
            logits = model(input_ids)[0, -1, :].float()

            if temperature <= 0:
                next_token = int(torch.argmax(logits).item())
            else:
                logits = logits / temperature
                probs = torch.softmax(logits, dim=-1)
                sorted_probs, sorted_indices = torch.sort(probs, descending=True)
                cumulative = torch.cumsum(sorted_probs, dim=-1)
                cutoff = cumulative > top_p
                cutoff[..., 1:] = cutoff[..., :-1].clone()
                cutoff[..., 0] = False
                sorted_probs[cutoff] = 0
                sorted_probs = sorted_probs / sorted_probs.sum()
                sampled = torch.multinomial(sorted_probs, num_samples=1)
                next_token = int(sorted_indices[sampled].item())

            generated.append(next_token)
            if next_token in stop_ids:
                break

        return generated


local_model_runtime = LocalModelRuntime()
