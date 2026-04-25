from __future__ import annotations

from dataclasses import dataclass, field


VALID_ROLES = {"system", "user", "assistant"}


@dataclass(slots=True)
class ChatMessage:
    role: str
    content: str

    def __post_init__(self) -> None:
        if self.role not in VALID_ROLES:
            raise ValueError("role must be one of: system, user, assistant")
        if not isinstance(self.content, str) or not self.content.strip():
            raise ValueError("content must be a non-empty string")
        self.content = self.content.strip()


@dataclass(slots=True)
class ChatRequest:
    message: str
    history: list[ChatMessage] = field(default_factory=list)

    def __post_init__(self) -> None:
        if not isinstance(self.message, str) or not self.message.strip():
            raise ValueError("message must be a non-empty string")
        self.message = self.message.strip()


@dataclass(slots=True)
class ChatResponse:
    reply: str
    model_ready: bool


@dataclass(slots=True)
class TokenizeRequest:
    text: str

    def __post_init__(self) -> None:
        if not isinstance(self.text, str) or not self.text.strip():
            raise ValueError("text must be a non-empty string")
        self.text = self.text.strip()


@dataclass(slots=True)
class TokenizeResponse:
    ids: list[int]
    tokens: list[str]
    token_count: int
