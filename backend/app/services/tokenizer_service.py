from pathlib import Path

from tokenizers import ByteLevelBPETokenizer

from app.config import settings


class TokenizerRuntime:
    def __init__(self, vocab_path: Path, merges_path: Path) -> None:
        if not vocab_path.exists():
            raise FileNotFoundError(f"Tokenizer vocab not found at {vocab_path}")
        if not merges_path.exists():
            raise FileNotFoundError(f"Tokenizer merges not found at {merges_path}")

        self.vocab_path = vocab_path
        self.merges_path = merges_path
        self.tokenizer = ByteLevelBPETokenizer(str(vocab_path), str(merges_path))
        self.eos_token = "<|endoftext|>"
        self.pad_id = None
        self.bos_id = self.tokenizer.token_to_id(self.eos_token)
        self.eos_id = self.tokenizer.token_to_id(self.eos_token)
        self.unk_id = None

    def encode(self, text: str):
        return self.tokenizer.encode(text)

    def decode(self, token_ids: list[int], *, skip_special_tokens: bool = False) -> str:
        try:
            return self.tokenizer.decode(token_ids, skip_special_tokens=skip_special_tokens)
        except TypeError:
            return self.tokenizer.decode(token_ids)


tokenizer_runtime = TokenizerRuntime(settings.vocab_path, settings.merges_path)
