from __future__ import annotations

from contextlib import nullcontext, redirect_stdout
from dataclasses import dataclass
from typing import Any
import sys

import torch

from app.config import settings
from filesfm import GPT, GPTConfig


@dataclass(slots=True)
class LoadedModelBundle:
    model: GPT
    model_args: dict[str, Any]
    block_size: int


class LocalModelRuntime:
    def __init__(self) -> None:
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self._bundle: LoadedModelBundle | None = None

    def _load_checkpoint(self) -> dict[str, Any]:
        if not settings.model_path.exists():
            raise FileNotFoundError(f"Checkpoint not found at {settings.model_path}")

        checkpoint = torch.load(settings.model_path, map_location=self.device, weights_only=False)
        if not isinstance(checkpoint, dict):
            raise RuntimeError("Checkpoint format is not a dict bundle.")
        if "model_args" not in checkpoint or "model" not in checkpoint:
            raise RuntimeError("Checkpoint must contain 'model_args' and 'model'.")
        return checkpoint

    def _normalize_state_dict(self, state_dict: dict[str, torch.Tensor]) -> dict[str, torch.Tensor]:
        if any(key.startswith("_orig_mod.") for key in state_dict):
            return {key.removeprefix("_orig_mod."): value for key, value in state_dict.items()}
        return state_dict

    def _autocast_context(self):
        if self.device.type != "cuda":
            return nullcontext()
        return torch.amp.autocast(device_type="cuda", dtype=torch.bfloat16)

    def load(self) -> LoadedModelBundle:
        if self._bundle is not None:
            return self._bundle

        checkpoint = self._load_checkpoint()
        model_args = dict(checkpoint["model_args"])
        state_dict = checkpoint["model"]
        if not isinstance(model_args, dict):
            raise RuntimeError("Checkpoint model_args must be a dict.")
        if not isinstance(state_dict, dict):
            raise RuntimeError("Checkpoint model payload must be a state dict.")

        config = GPTConfig(**model_args)
        with redirect_stdout(sys.stderr):
            model = GPT(config)

        normalized_state_dict = self._normalize_state_dict(state_dict)
        missing, unexpected = model.load_state_dict(normalized_state_dict, strict=True)
        if missing or unexpected:
            raise RuntimeError(
                "Checkpoint does not match GPT runtime. "
                f"Missing keys: {missing[:5]}. Unexpected keys: {unexpected[:5]}."
            )

        model.eval()
        model.to(self.device)

        self._bundle = LoadedModelBundle(
            model=model,
            model_args=model_args,
            block_size=int(model_args["block_size"]),
        )
        return self._bundle

    @torch.inference_mode()
    def generate(
        self,
        token_ids: list[int],
        *,
        max_new_tokens: int,
        temperature: float,
        top_k: int,
        repetition_penalty: float,
        eos_token_id: int | None,
    ) -> list[int]:
        bundle = self.load()
        model = bundle.model
        x = torch.tensor(token_ids, dtype=torch.long, device=self.device).unsqueeze(0)

        for _ in range(max_new_tokens):
            x_cond = x if x.size(1) <= bundle.block_size else x[:, -bundle.block_size :]
            with self._autocast_context():
                logits, _ = model(x_cond)

            logits = logits[:, -1, :]

            if repetition_penalty > 1.0:
                for token_id in set(x[0].tolist()):
                    logits[0, token_id] /= repetition_penalty

            if temperature <= 1e-6:
                next_token = int(torch.argmax(logits, dim=-1).item())
            else:
                logits = logits / temperature
                if top_k > 0:
                    values, _ = torch.topk(logits, min(top_k, logits.size(-1)))
                    logits[logits < values[:, [-1]]] = float("-inf")

                probs = torch.softmax(logits, dim=-1)
                next_token = int(torch.multinomial(probs, num_samples=1).item())

            next_token_tensor = torch.tensor([[next_token]], dtype=torch.long, device=self.device)
            x = torch.cat((x, next_token_tensor), dim=1)

            if eos_token_id is not None and next_token == eos_token_id:
                break

        return x[0].tolist()


local_model_runtime = LocalModelRuntime()
