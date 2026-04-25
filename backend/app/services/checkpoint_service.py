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
    block_size: int | None
    n_layer: int | None
    n_head: int | None
    n_embd: int | None
    dropout: float | None
    bias: bool | None
    use_moe: bool | None
    num_experts: int | None
    num_experts_per_tok: int | None
    model_key_count: int
    sample_model_keys: list[str]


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
            model_args = checkpoint.get("model_args")
            model_state = checkpoint.get("model")
            if not isinstance(model_args, dict):
                raise TypeError("Checkpoint does not contain model_args.")
            if not isinstance(model_state, dict):
                raise TypeError("Checkpoint does not contain a readable model state dict.")

            self._summary = CheckpointSummary(
                path=str(self.checkpoint_path),
                vocab_size=int(model_args["vocab_size"]) if "vocab_size" in model_args else None,
                block_size=int(model_args["block_size"]) if "block_size" in model_args else None,
                n_layer=int(model_args["n_layer"]) if "n_layer" in model_args else None,
                n_head=int(model_args["n_head"]) if "n_head" in model_args else None,
                n_embd=int(model_args["n_embd"]) if "n_embd" in model_args else None,
                dropout=float(model_args["dropout"]) if "dropout" in model_args else None,
                bias=bool(model_args["bias"]) if "bias" in model_args else None,
                use_moe=bool(model_args["use_moe"]) if "use_moe" in model_args else None,
                num_experts=int(model_args["num_experts"]) if "num_experts" in model_args else None,
                num_experts_per_tok=int(model_args["num_experts_per_tok"])
                if "num_experts_per_tok" in model_args
                else None,
                model_key_count=len(model_state),
                sample_model_keys=list(model_state.keys())[:12],
            )

        return asdict(self._summary)


checkpoint_inspector = CheckpointInspector(settings.model_path)
