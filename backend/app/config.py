from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    backend_host: str = Field(default="127.0.0.1", alias="BACKEND_HOST")
    backend_port: int = Field(default=8000, alias="BACKEND_PORT")
    frontend_origin: str = Field(default="http://localhost:5173", alias="FRONTEND_ORIGIN")
    model_path: Path = Field(default=BACKEND_DIR / "saras_merged_final (1).pt", alias="MODEL_PATH")
    tokenizer_path: Path = Field(default=BACKEND_DIR / "unified_tokenizer.json", alias="TOKENIZER_PATH")

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        extra="ignore",
        populate_by_name=True,
    )


settings = Settings()
