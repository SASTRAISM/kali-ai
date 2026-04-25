from __future__ import annotations

import json
import sys
import traceback
from dataclasses import dataclass
from typing import Any


@dataclass(slots=True)
class RuntimeBundle:
    chat_runtime: Any
    checkpoint_inspector: Any
    tokenizer_runtime: Any
    chat_message_model: Any


class RequestError(Exception):
    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.status_code = status_code


runtime_bundle: RuntimeBundle | None = None


def load_runtime() -> RuntimeBundle:
    global runtime_bundle
    if runtime_bundle is not None:
        return runtime_bundle

    from app.schemas import ChatMessage
    from app.services.chat_service import chat_runtime
    from app.services.checkpoint_service import checkpoint_inspector
    from app.services.tokenizer_service import tokenizer_runtime

    runtime_bundle = RuntimeBundle(
        chat_runtime=chat_runtime,
        checkpoint_inspector=checkpoint_inspector,
        tokenizer_runtime=tokenizer_runtime,
        chat_message_model=ChatMessage,
    )
    return runtime_bundle


def write_response(payload: dict[str, Any]) -> None:
    sys.stdout.write(json.dumps(payload) + "\n")
    sys.stdout.flush()


def require_non_empty_string(value: Any, field_name: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise RequestError(f"{field_name} must be a non-empty string.")
    return value.strip()


def parse_history(value: Any, chat_message_model: Any) -> list[Any]:
    if value is None:
        return []

    if not isinstance(value, list):
        raise RequestError("history must be an array.")

    history: list[Any] = []
    for index, item in enumerate(value):
        if not isinstance(item, dict):
            raise RequestError(f"history[{index}] must be an object.")

        role = item.get("role")
        content = item.get("content")

        try:
            history.append(chat_message_model(role=role, content=content))
        except Exception as error:
            raise RequestError(f"history[{index}] is invalid: {error}") from error

    return history


def handle_request(action: str, payload: dict[str, Any]) -> dict[str, Any]:
    runtime = load_runtime()

    if action == "ping":
        return {"status": "ok"}

    if action == "model_summary":
        return runtime.checkpoint_inspector.summary()

    if action == "tokenize":
        text = require_non_empty_string(payload.get("text"), "text")
        encoding = runtime.tokenizer_runtime.encode(text)
        return {
            "ids": encoding.ids,
            "tokens": encoding.tokens,
            "token_count": len(encoding.ids),
        }

    if action == "chat":
        message = require_non_empty_string(payload.get("message"), "message")
        history = parse_history(payload.get("history"), runtime.chat_message_model)

        try:
            reply = runtime.chat_runtime.generate_reply(message=message, history=history)
        except RuntimeError as error:
            raise RequestError(str(error), status_code=503) from error

        return {"reply": reply, "model_ready": True}

    raise RequestError(f"Unsupported action: {action}")


def process_line(raw_line: str) -> None:
    request_id: str | None = None

    try:
        message = json.loads(raw_line)
        if not isinstance(message, dict):
            raise RequestError("Worker request must be a JSON object.")

        raw_request_id = message.get("id")
        if not isinstance(raw_request_id, str) or not raw_request_id:
            raise RequestError("Worker request id is missing.")
        request_id = raw_request_id

        action = message.get("action")
        if not isinstance(action, str) or not action:
            raise RequestError("Worker action is required.")

        payload = message.get("payload")
        if payload is None:
            payload = {}
        if not isinstance(payload, dict):
            raise RequestError("Worker payload must be an object.")

        result = handle_request(action, payload)
        write_response({"id": request_id, "ok": True, "result": result})
    except RequestError as error:
        write_response(
            {
                "id": request_id,
                "ok": False,
                "error": {
                    "message": str(error),
                    "statusCode": error.status_code,
                    "type": error.__class__.__name__,
                },
            }
        )
    except Exception as error:
        traceback.print_exc(file=sys.stderr)
        write_response(
            {
                "id": request_id,
                "ok": False,
                "error": {
                    "message": str(error) or "Unhandled worker error.",
                    "statusCode": 500,
                    "type": error.__class__.__name__,
                },
            }
        )


def main() -> int:
    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        process_line(line)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
