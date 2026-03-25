from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(system|user|assistant)$")
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1)
    history: list[ChatMessage] = Field(default_factory=list)


class ChatResponse(BaseModel):
    reply: str
    model_ready: bool


class TokenizeRequest(BaseModel):
    text: str = Field(min_length=1)


class TokenizeResponse(BaseModel):
    ids: list[int]
    tokens: list[str]
    token_count: int
