from pathlib import Path

from tokenizers import Tokenizer, decoders, pre_tokenizers

from app.config import settings


class TokenizerRuntime:
    def __init__(self, tokenizer_path: Path) -> None:
        if not tokenizer_path.exists():
            raise FileNotFoundError(f"Tokenizer not found at {tokenizer_path}")

        self.tokenizer_path = tokenizer_path
        self.tokenizer = Tokenizer.from_file(str(tokenizer_path))
        self._restore_byte_level_runtime()
        self.pad_id = self.tokenizer.token_to_id("<pad>")
        self.bos_id = self.tokenizer.token_to_id("<s>")
        self.eos_id = self.tokenizer.token_to_id("</s>")
        self.unk_id = self.tokenizer.token_to_id("<unk>")

    def _restore_byte_level_runtime(self) -> None:
        vocab = self.tokenizer.get_vocab()
        uses_byte_level_tokens = any(token.startswith("\u0120") or token.startswith("\u010a") for token in vocab)
        if not uses_byte_level_tokens:
            return

        # This tokenizer JSON contains byte-level GPT-style tokens, but on this machine
        # it is missing the runtime components that preserve spaces and decode clean text.
        self.tokenizer.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False, use_regex=True)
        self.tokenizer.decoder = decoders.ByteLevel()

    def encode(self, text: str):
        return self.tokenizer.encode(text)


tokenizer_runtime = TokenizerRuntime(settings.tokenizer_path)
