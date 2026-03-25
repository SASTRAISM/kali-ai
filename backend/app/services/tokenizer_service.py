from pathlib import Path

from tokenizers import Tokenizer

from app.config import settings


class TokenizerRuntime:
    def __init__(self, tokenizer_path: Path) -> None:
        if not tokenizer_path.exists():
            raise FileNotFoundError(f"Tokenizer not found at {tokenizer_path}")

        self.tokenizer_path = tokenizer_path
        self.tokenizer = Tokenizer.from_file(str(tokenizer_path))

    def encode(self, text: str):
        return self.tokenizer.encode(text)


tokenizer_runtime = TokenizerRuntime(settings.tokenizer_path)
