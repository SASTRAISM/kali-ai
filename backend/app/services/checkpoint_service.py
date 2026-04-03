from __future__ import annotations

from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

import torch

from app.config import settings


@dataclass(slots=True)
class CheckpointSummary:
    path: str
    vocab_size: int | None
    hidden_size: int | None
    layer_count: int
    expert_layer_count: int
    expert_count: int
    prefix_shape: list[int] | None
    embedding_shape: list[int] | None
    head_shape: list[int] | None
    sample_keys: list[str]


class CheckpointInspector:
    def __init__(self, checkpoint_path: Path) -> None:
        self.checkpoint_path = checkpoint_path
        self._summary: CheckpointSummary | None = None

    def _load_raw_checkpoint(self) -> dict[str, Any]:
        if not self.checkpoint_path.exists():
            raise FileNotFoundError(f"Checkpoint not found at {self.checkpoint_path}")

        checkpoint = torch.load(self.checkpoint_path, map_location="cpu", weights_only=False)
        if not isinstance(checkpoint, dict):
            raise TypeError("Checkpoint format is not a dict bundle.")

        return checkpoint

    def summary(self) -> dict[str, Any]:
        if self._summary is None:
            checkpoint = self._load_raw_checkpoint()
            state = checkpoint.get("model_state_dict") if isinstance(checkpoint.get("model_state_dict"), dict) else checkpoint

            if not isinstance(state, dict):
                raise TypeError("Checkpoint does not contain a readable state dict.")

            layer_prefix = "blocks." if any(key.startswith("blocks.") for key in state) else "layers."
            expert_marker = ".moe.experts." if layer_prefix == "blocks." else ".ffn.experts."
            router_suffix = "moe.gate.weight" if layer_prefix == "blocks." else "ffn.router.weight"

            layer_indexes = {
                int(key.split(".")[1])
                for key in state
                if key.startswith(layer_prefix) and len(key.split(".")) > 2
            }
            expert_layer_indexes = {
                int(key.split(".")[1]) for key in state if expert_marker in key and key.startswith(layer_prefix)
            }

            router_key = next((key for key in state if key.endswith(router_suffix)), None)
            router_weight = state.get(router_key) if router_key else None
            expert_count = int(router_weight.shape[0]) if router_weight is not None else 0

            prefix_tensor = state.get("prefix") or state.get("pos_emb.weight")
            embed_tensor = state.get("embed.weight") or state.get("token_emb.weight")
            head_tensor = state.get("head.weight") or state.get("lm_head.weight")

            hidden_size = None
            if embed_tensor is not None and hasattr(embed_tensor, "shape") and len(embed_tensor.shape) > 1:
                hidden_size = int(embed_tensor.shape[1])

            self._summary = CheckpointSummary(
                path=str(self.checkpoint_path),
                vocab_size=checkpoint.get("vocab_size") or (int(embed_tensor.shape[0]) if embed_tensor is not None else None),
                hidden_size=hidden_size,
                layer_count=len(layer_indexes),
                expert_layer_count=len(expert_layer_indexes),
                expert_count=expert_count,
                prefix_shape=list(prefix_tensor.shape) if prefix_tensor is not None else None,
                embedding_shape=list(embed_tensor.shape) if embed_tensor is not None else None,
                head_shape=list(head_tensor.shape) if head_tensor is not None else None,
                sample_keys=list(state.keys())[:12],
            )

        return asdict(self._summary)


checkpoint_inspector = CheckpointInspector(settings.model_path)
