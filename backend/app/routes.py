from fastapi import APIRouter, HTTPException, status

from app.schemas import ChatRequest, ChatResponse, TokenizeRequest, TokenizeResponse
from app.services.chat_service import chat_runtime
from app.services.checkpoint_service import checkpoint_inspector
from app.services.tokenizer_service import tokenizer_runtime


router = APIRouter(prefix="/api")


@router.get("/model/summary", tags=["model"])
def get_model_summary() -> dict:
    return checkpoint_inspector.summary()


@router.post("/tokenize", response_model=TokenizeResponse, tags=["model"])
def tokenize_text(payload: TokenizeRequest) -> TokenizeResponse:
    encoding = tokenizer_runtime.encode(payload.text)
    return TokenizeResponse(
        ids=encoding.ids,
        tokens=encoding.tokens,
        token_count=len(encoding.ids),
    )


@router.post("/chat", response_model=ChatResponse, tags=["chat"])
def chat(payload: ChatRequest) -> ChatResponse:
    try:
        reply = chat_runtime.generate_reply(message=payload.message, history=payload.history)
    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(error),
        ) from error

    return ChatResponse(reply=reply, model_ready=True)
