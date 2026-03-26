from app.schemas import ChatMessage
from app.services.tokenizer_service import tokenizer_runtime
from app.services.model_runtime import local_model_runtime


class ChatRuntime:
    def __init__(self) -> None:
        self._tokenizer = tokenizer_runtime.tokenizer
        self._special = {
            "bos": 2,
            "eos": 3,
            "sys": 7,
            "user": 8,
            "bot": 9,
        }

    def _encode_turn(self, role_token: str, content: str) -> list[int]:
        special_id = self._special[role_token]
        content_ids = self._tokenizer.encode(content).ids
        return [special_id, *content_ids, self._special["eos"]]

    def _build_prompt_ids(self, message: str, history: list[ChatMessage]) -> list[int]:
        system_prompt = (
            "You are KALI, a helpful and concise assistant for website users. "
            "Answer clearly and stay grounded in the conversation."
        )
        prompt_ids = [self._special["bos"], *self._encode_turn("sys", system_prompt)]

        for item in history[-8:]:
            if item.role == "user":
                prompt_ids.extend(self._encode_turn("user", item.content))
            elif item.role == "assistant":
                prompt_ids.extend(self._encode_turn("bot", item.content))

        prompt_ids.extend(self._encode_turn("user", message))
        prompt_ids.append(self._special["bot"])
        return prompt_ids[-512:]

    def generate_reply(self, message: str, history: list[ChatMessage]) -> str:
        prompt_ids = self._build_prompt_ids(message, history)
        generated = local_model_runtime.generate(
            prompt_ids,
            eos_token_id=self._special["eos"],
            stop_token_ids={self._special["eos"], self._special["user"], self._special["sys"]},
        )
        completion_ids = generated[len(prompt_ids) :]
        cleaned_ids = [
            token_id
            for token_id in completion_ids
            if token_id not in {self._special["bos"], self._special["eos"], self._special["sys"], self._special["user"], self._special["bot"]}
        ]
        reply = self._tokenizer.decode(cleaned_ids, skip_special_tokens=True).strip()

        if reply:
            return reply

        raise RuntimeError(
            "The local model returned an empty reply. The backend is running, but the checkpoint may need prompt-format or architecture tuning."
        )


chat_runtime = ChatRuntime()
