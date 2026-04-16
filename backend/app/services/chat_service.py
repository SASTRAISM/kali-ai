import re
from dataclasses import dataclass

from app.config import settings
from app.schemas import ChatMessage
from app.services.tokenizer_service import tokenizer_runtime
from app.services.model_runtime import local_model_runtime


@dataclass(slots=True)
class ReplyCandidate:
    reply: str
    raw_text: str
    quality_penalty: int


class ChatRuntime:
    def __init__(self) -> None:
        self._tokenizer = tokenizer_runtime.tokenizer
        self._bos_id = tokenizer_runtime.bos_id or 1
        self._eos_id = tokenizer_runtime.eos_id or 2
        self._context_window = settings.generation_context_window
        self._stop_sequences = self._build_stop_sequences()
        self._blocked_reply_token_ids = self._build_blocked_reply_token_ids()

    def _build_prompt_text(self, message: str, history: list[ChatMessage]) -> str:
        parts = [
            "System: You are KALI, a helpful assistant.",
            "System: Give clear, direct, natural answers.",
            "System: Answer the user's message directly in plain language.",
            "System: Do not output markup, usernames, timestamps, HTML, or role labels.",
            "System: Do not imitate wiki pages, forum posts, transcripts, or metadata.",
        ]

        for item in history[-6:]:
            role = "User" if item.role == "user" else "Assistant"
            if item.role == "system":
                role = "System"
            parts.append(f"{role}: {item.content.strip()}")

        parts.append(f"User: {message.strip()}")
        parts.append("Assistant:")
        return "\n".join(parts)

    def _build_stop_sequences(self) -> list[list[int]]:
        sequences: list[list[int]] = []
        seen: set[tuple[int, ...]] = set()

        for marker in (
            "\nUser:",
            "\nSystem:",
            "\nAssistant:",
            " User:",
            " System:",
            " Assistant:",
            "User:",
            "System:",
            "Assistant:",
        ):
            token_ids = self._tokenizer.encode(marker).ids
            if not token_ids:
                continue

            key = tuple(token_ids)
            if key in seen:
                continue

            seen.add(key)
            sequences.append(token_ids)

        return sequences

    def _build_prompt_ids(self, message: str, history: list[ChatMessage]) -> list[int]:
        prompt_text = self._build_prompt_text(message, history)
        prompt_ids = self._tokenizer.encode(prompt_text).ids
        if self._bos_id is not None:
            prompt_ids = [self._bos_id, *prompt_ids]
        return prompt_ids[-self._context_window :]

    def _build_blocked_reply_token_ids(self) -> set[int]:
        blocked_token_ids: set[int] = set()
        blocked_markers = (
            "User:",
            " User:",
            "System:",
            " System:",
            "Assistant:",
            " Assistant:",
            "[[",
            "{{",
            "user talk",
            " User talk",
            "UTC",
        )

        for marker in blocked_markers:
            token_ids = self._tokenizer.encode(marker).ids
            if token_ids:
                blocked_token_ids.add(token_ids[0])

        return blocked_token_ids

    def _truncate_at_role_marker(self, reply: str) -> str:
        match = re.search(r"(?:^|\n)\s*(?:User|Assistant|System)\s*:", reply)
        if not match:
            return reply
        return reply[: match.start()]

    def _clean_reply_text(self, reply: str) -> str:
        text = self._truncate_at_role_marker(reply)
        text = text.replace("\u0120", " ").replace("\u010a", "\n").replace("\u0109", "\t")
        text = text.replace("\ufffd", " ")
        text = re.sub(r"\s+", " ", text)
        text = re.sub(r"\s+([,;:.!?])", r"\1", text)
        text = re.sub(r"([,;:.!?]){2,}", r"\1", text)
        text = re.sub(r"\b(\w+)(?:\s+\1\b){2,}", r"\1", text, flags=re.IGNORECASE)
        text = re.sub(r"\b(and|in|the|of|to|for|on|at|by)\b(?:\s+\1\b){1,}", r"\1", text, flags=re.IGNORECASE)
        text = re.sub(r"(Assistant|User|System)\s*:", "", text, flags=re.IGNORECASE)
        return text.strip(" \n\t,;:")

    def _looks_corrupted(self, text: str) -> bool:
        snippet = text.strip()
        if not snippet:
            return True

        corruption_patterns = (
            r"&lt;|&gt;",
            r"<span\b",
            r"\bUser talk:",
            r"\buser talk page\b",
            r"\(UTC\)",
            r"\{\{|\}\}",
            r"\[\[|\]\]",
            r"\|\w",
        )
        return any(re.search(pattern, snippet, flags=re.IGNORECASE) for pattern in corruption_patterns)

    def _has_repeated_phrase(self, text: str) -> bool:
        words = re.findall(r"[A-Za-z']+", text.lower())
        if len(words) < 8:
            return False

        for size in range(4, min(8, len(words) // 2) + 1):
            seen: dict[tuple[str, ...], int] = {}
            for index in range(len(words) - size + 1):
                phrase = tuple(words[index : index + size])
                seen[phrase] = seen.get(phrase, 0) + 1
                if seen[phrase] >= 2:
                    return True

        return False

    def _looks_low_quality(self, text: str) -> bool:
        snippet = text.strip()
        if not snippet:
            return True
        if self._has_repeated_phrase(snippet):
            return True

        words = re.findall(r"[A-Za-z']+", snippet.lower())
        if len(words) >= 12:
            unique_ratio = len(set(words)) / len(words)
            if unique_ratio < 0.55:
                return True

        return False

    def _score_reply(self, reply: str, raw_text: str) -> int:
        penalty = 0
        if not reply:
            penalty += 100
        if self._looks_corrupted(raw_text):
            penalty += 80
        if self._looks_corrupted(reply):
            penalty += 60
        if self._looks_low_quality(reply):
            penalty += 40
        if len(reply.split()) < 2:
            penalty += 10
        return penalty

    def _generation_profiles(self) -> list[dict[str, float | int]]:
        base_top_k = max(settings.generation_top_k, 0)
        base_temperature = max(settings.generation_temperature, 0.0)
        base_top_p = min(max(settings.generation_top_p, 0.0), 1.0)
        base_penalty = max(settings.generation_repetition_penalty, 1.0)
        base_max_new_tokens = max(settings.generation_max_new_tokens, 1)

        return [
            {
                "max_new_tokens": base_max_new_tokens,
                "temperature": base_temperature,
                "top_k": base_top_k,
                "top_p": base_top_p,
                "repetition_penalty": base_penalty,
            },
            {
                "max_new_tokens": min(base_max_new_tokens, 40),
                "temperature": min(base_temperature, 0.15),
                "top_k": min(base_top_k, 12) if base_top_k > 0 else 12,
                "top_p": min(base_top_p, 0.75) if base_top_p > 0 else 0.75,
                "repetition_penalty": max(base_penalty, 1.2),
            },
            {
                "max_new_tokens": min(base_max_new_tokens, 32),
                "temperature": 0.0,
                "top_k": 0,
                "top_p": 1.0,
                "repetition_penalty": max(base_penalty, 1.25),
            },
        ]

    def _generate_candidate(self, prompt_ids: list[int], profile: dict[str, float | int]) -> ReplyCandidate:
        generated = local_model_runtime.generate(
            prompt_ids,
            max_new_tokens=int(profile["max_new_tokens"]),
            temperature=float(profile["temperature"]),
            top_k=int(profile["top_k"]),
            top_p=float(profile["top_p"]),
            repetition_penalty=float(profile["repetition_penalty"]),
            eos_token_id=self._eos_id,
            stop_token_ids={self._eos_id} if self._eos_id is not None else None,
            stop_sequences=self._stop_sequences,
            blocked_token_ids=self._blocked_reply_token_ids,
            context_window=self._context_window,
        )

        completion_ids = generated[len(prompt_ids) :]
        if self._eos_id is not None:
            completion_ids = [token_id for token_id in completion_ids if token_id != self._eos_id]

        raw_text = self._tokenizer.decode(completion_ids, skip_special_tokens=True).strip()
        reply = self._clean_reply_text(raw_text)
        return ReplyCandidate(
            reply=reply,
            raw_text=raw_text,
            quality_penalty=self._score_reply(reply, raw_text),
        )

    def generate_reply(self, message: str, history: list[ChatMessage]) -> str:
        prompt_ids = self._build_prompt_ids(message, history)
        candidates = [self._generate_candidate(prompt_ids, profile) for profile in self._generation_profiles()]

        for candidate in candidates:
            if candidate.quality_penalty == 0:
                return candidate.reply

        best_candidate = min(candidates, key=lambda candidate: candidate.quality_penalty)
        return best_candidate.reply or self._clean_reply_text(best_candidate.raw_text) or best_candidate.raw_text


chat_runtime = ChatRuntime()
