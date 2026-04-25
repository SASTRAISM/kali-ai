from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]


def _load_env_file(path: Path) -> dict[str, str]:
    if not path.exists():
        return {}

    values: dict[str, str] = {}
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue

        separator_index = line.find("=")
        if separator_index == -1:
            continue

        key = line[:separator_index].strip()
        value = line[separator_index + 1 :].strip().strip("\"'")
        if key:
            values[key] = value

    return values


def _read_env(env_values: dict[str, str], *names: str) -> str | None:
    for name in names:
        if name in os.environ:
            return os.environ[name]
        if name in env_values:
            return env_values[name]
    return None


def _parse_origins(value: str | None) -> list[str]:
    if not value:
        return ["http://localhost:5173"]

    origins = [origin.strip() for origin in value.split(",") if origin.strip()]
    return origins or ["http://localhost:5173"]


def _parse_int(value: str | None, default: int) -> int:
    if value is None:
        return default
    try:
        return int(value)
    except ValueError:
        return default


def _parse_float(value: str | None, default: float) -> float:
    if value is None:
        return default
    try:
        return float(value)
    except ValueError:
        return default


def _resolve_path(value: str | None, default: Path) -> Path:
    if not value:
        return default

    path = Path(value)
    if path.is_absolute():
        return path
    return (BACKEND_DIR / path).resolve()


@dataclass(slots=True)
class Settings:
    backend_host: str
    backend_port: int
    frontend_origins: list[str]
    model_path: Path
    vocab_path: Path
    merges_path: Path
    generation_max_new_tokens: int
    generation_temperature: float
    generation_top_k: int
    generation_repetition_penalty: float


def load_settings() -> Settings:
    env_values = _load_env_file(BACKEND_DIR / ".env")

    return Settings(
        backend_host=_read_env(env_values, "BACKEND_HOST") or "127.0.0.1",
        backend_port=_parse_int(_read_env(env_values, "BACKEND_PORT"), 8000),
        frontend_origins=_parse_origins(_read_env(env_values, "FRONTEND_ORIGINS", "FRONTEND_ORIGIN")),
        model_path=_resolve_path(_read_env(env_values, "MODEL_PATH"), BACKEND_DIR / "filesfm" / "ft_ckpt.pt"),
        vocab_path=_resolve_path(_read_env(env_values, "VOCAB_PATH"), BACKEND_DIR / "filesfm" / "vocab.json"),
        merges_path=_resolve_path(_read_env(env_values, "MERGES_PATH"), BACKEND_DIR / "filesfm" / "merges.txt"),
        generation_max_new_tokens=_parse_int(_read_env(env_values, "GENERATION_MAX_NEW_TOKENS"), 300),
        generation_temperature=_parse_float(_read_env(env_values, "GENERATION_TEMPERATURE"), 0.7),
        generation_top_k=_parse_int(_read_env(env_values, "GENERATION_TOP_K"), 40),
        generation_repetition_penalty=_parse_float(_read_env(env_values, "GENERATION_REPETITION_PENALTY"), 1.3),
    )


settings = load_settings()
