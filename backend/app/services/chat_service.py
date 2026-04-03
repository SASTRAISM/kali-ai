import re

from app.schemas import ChatMessage
from app.services.tokenizer_service import tokenizer_runtime
from app.services.model_runtime import local_model_runtime


class ChatRuntime:
    def __init__(self) -> None:
        self._tokenizer = tokenizer_runtime.tokenizer
        self._bos_id = tokenizer_runtime.bos_id or 1
        self._eos_id = tokenizer_runtime.eos_id or 2

    def _build_prompt_text(self, message: str, history: list[ChatMessage]) -> str:
        parts = [
            "System: You are KALI, a helpful assistant.",
            "System: Give clear, direct, natural answers.",
        ]

        for item in history[-6:]:
            role = "User" if item.role == "user" else "Assistant"
            if item.role == "system":
                role = "System"
            parts.append(f"{role}: {item.content.strip()}")

        parts.append(f"User: {message.strip()}")
        parts.append("Assistant:")
        return "\n".join(parts)

    def _build_prompt_ids(self, message: str, history: list[ChatMessage]) -> list[int]:
        prompt_text = self._build_prompt_text(message, history)
        prompt_ids = self._tokenizer.encode(prompt_text).ids
        if self._bos_id is not None:
            prompt_ids = [self._bos_id, *prompt_ids]
        return prompt_ids[-512:]

    def _clean_reply_text(self, reply: str) -> str:
        text = reply.replace("\u0120", " ").replace("\u010a", "\n").replace("\u0109", "\t")
        text = text.replace("\ufffd", " ")
        text = re.sub(r"\s+", " ", text)
        text = re.sub(r"\s+([,;:.!?])", r"\1", text)
        text = re.sub(r"([,;:.!?]){2,}", r"\1", text)
        text = re.sub(r"\b(\w+)(?:\s+\1\b){2,}", r"\1", text, flags=re.IGNORECASE)
        text = re.sub(r"\b(and|in|the|of|to|for|on|at|by)\b(?:\s+\1\b){1,}", r"\1", text, flags=re.IGNORECASE)
        text = re.sub(r"(Assistant|User|System)\s*:", "", text, flags=re.IGNORECASE)
        return text.strip(" \n\t,;:")

    def generate_reply(self, message: str, history: list[ChatMessage]) -> str:
        prompt_ids = self._build_prompt_ids(message, history)
        generated = local_model_runtime.generate(
            prompt_ids,
            eos_token_id=self._eos_id,
            stop_token_ids={self._eos_id} if self._eos_id is not None else None,
        )

        completion_ids = generated[len(prompt_ids) :]
        if self._eos_id is not None:
            completion_ids = [token_id for token_id in completion_ids if token_id != self._eos_id]

        raw_text = self._tokenizer.decode(completion_ids, skip_special_tokens=True).strip()
        reply = self._clean_reply_text(raw_text)
        return reply if reply else raw_text


chat_runtime = ChatRuntime()
