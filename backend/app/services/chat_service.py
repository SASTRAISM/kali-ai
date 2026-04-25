from app.config import settings
from app.schemas import ChatMessage
from app.services.tokenizer_service import tokenizer_runtime
from app.services.model_runtime import local_model_runtime


class ChatRuntime:
    def __init__(self) -> None:
        self._tokenizer = tokenizer_runtime
        self._eos_id = tokenizer_runtime.eos_id
        self._eos_token = tokenizer_runtime.eos_token

    def _build_instruction(self, message: str, history: list[ChatMessage]) -> str:
        cleaned_message = message.strip()
        if not history:
            return cleaned_message

        transcript: list[str] = []
        for item in history[-6:]:
            content = item.content.strip()
            if item.role == "system":
                transcript.append(f"System: {content}")
            elif item.role == "assistant":
                transcript.append(f"Assistant: {content}")
            else:
                transcript.append(f"User: {content}")

        transcript.append(f"User: {cleaned_message}")
        return "Continue this conversation and answer the latest user message.\n\n" + "\n".join(transcript)

    def _build_prompt_text(self, message: str, history: list[ChatMessage]) -> str:
        instruction = self._build_instruction(message, history)
        return f"### Instruction:\n{instruction}\n\n### Response:\n"

    def _clean_reply_text(self, text: str) -> str:
        if "### Response:" in text:
            text = text.split("### Response:", 1)[-1]
        if "### Instruction:" in text:
            text = text.split("### Instruction:", 1)[0]
        return text.replace(self._eos_token, "").strip()

    def generate_reply(self, message: str, history: list[ChatMessage]) -> str:
        prompt_text = self._build_prompt_text(message, history)
        prompt_ids = self._tokenizer.encode(prompt_text).ids
        generated_ids = local_model_runtime.generate(
            prompt_ids,
            max_new_tokens=max(settings.generation_max_new_tokens, 1),
            temperature=max(settings.generation_temperature, 0.0),
            top_k=max(settings.generation_top_k, 0),
            repetition_penalty=max(settings.generation_repetition_penalty, 1.0),
            eos_token_id=self._eos_id,
        )
        output = self._tokenizer.decode(generated_ids, skip_special_tokens=False)
        return self._clean_reply_text(output)


chat_runtime = ChatRuntime()
