from pathlib import Path
from typing import Annotated, Any

from pydantic import AliasChoices, Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    backend_host: str = Field(default="127.0.0.1", alias="BACKEND_HOST")
    backend_port: int = Field(default=8000, alias="BACKEND_PORT")
    frontend_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:5173"],
        validation_alias=AliasChoices("FRONTEND_ORIGINS", "FRONTEND_ORIGIN"),
    )
    model_path: Path = Field(default=BACKEND_DIR / "saras_merged_final (1).pt", alias="MODEL_PATH")
    tokenizer_path: Path = Field(default=BACKEND_DIR / "unified_tokenizer.json", alias="TOKENIZER_PATH")
    generation_max_new_tokens: int = Field(default=48, alias="GENERATION_MAX_NEW_TOKENS")
    generation_temperature: float = Field(default=0.2, alias="GENERATION_TEMPERATURE")
    generation_top_k: int = Field(default=20, alias="GENERATION_TOP_K")
    generation_top_p: float = Field(default=0.85, alias="GENERATION_TOP_P")
    generation_repetition_penalty: float = Field(default=1.15, alias="GENERATION_REPETITION_PENALTY")
    generation_context_window: int = Field(default=512, alias="GENERATION_CONTEXT_WINDOW")

    @field_validator("frontend_origins", mode="before")
    @classmethod
    def normalize_frontend_origins(cls, value: Any) -> list[str]:
        if value is None:
            return ["http://localhost:5173"]
        if isinstance(value, str):
            origins = [origin.strip() for origin in value.split(",") if origin.strip()]
            return origins or ["http://localhost:5173"]
        if isinstance(value, (list, tuple, set)):
            return [str(origin).strip() for origin in value if str(origin).strip()]
        raise TypeError("FRONTEND_ORIGINS must be a comma-separated string or list of origins")

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        extra="ignore",
        populate_by_name=True,
    )


settings = Settings()
