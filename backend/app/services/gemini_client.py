"""
Shared Gemini REST text generation helper with model fallback and thinking-token guards.
"""
from __future__ import annotations

import contextvars
import logging
from typing import Optional

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

_request_gemini_key: contextvars.ContextVar[Optional[str]] = contextvars.ContextVar(
    "request_gemini_key", default=None
)


def set_request_gemini_key(api_key: Optional[str]) -> contextvars.Token:
    """Bind a per-request BYOK Gemini API key for the current async execution context."""
    cleaned = (api_key or "").strip() or None
    return _request_gemini_key.set(cleaned)


def reset_request_gemini_key(token: contextvars.Token) -> None:
    """Reset the per-request Gemini API key after the HTTP request finishes."""
    _request_gemini_key.reset(token)


def get_request_gemini_key() -> Optional[str]:
    """Return the per-request BYOK key if supplied on the current HTTP request."""
    return _request_gemini_key.get()


def get_effective_gemini_key() -> str:
    """Return per-request BYOK key when present, otherwise fallback to server settings."""
    return (_request_gemini_key.get() or settings.gemini_api_key or "").strip()


async def generate_gemini_text(
    *,
    system_prompt: Optional[str],
    user_prompt: str,
    temperature: float = 0.2,
    max_output_tokens: int = 4096,
    min_chars_on_max_tokens: int = 200,
    min_chars: int = 1,
    timeout: float = 30.0,
    log_prefix: str = "Gemini",
) -> Optional[str]:
    """Call Gemini generateContent across configured fallback aliases, returning non-thought text."""
    api_key = get_effective_gemini_key()
    if not api_key or len(api_key) <= 5:
        return None

    candidate_models = []
    for model_name in [
        settings.gemini_model,
        "gemini-3.5-flash-lite",
        "gemini-flash-lite-latest",
        "gemini-3.5-flash",
    ]:
        if model_name and model_name not in candidate_models:
            candidate_models.append(model_name)

    payload: dict = {
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "maxOutputTokens": max_output_tokens,
        },
    }
    if system_prompt:
        payload["systemInstruction"] = {"parts": [{"text": system_prompt}]}

    async with httpx.AsyncClient(timeout=timeout) as client:
        for model_name in candidate_models:
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{model_name}:generateContent?key={api_key}"
            )
            try:
                resp = await client.post(url, json=payload)
                if resp.status_code != 200:
                    logger.warning(
                        f"[{log_prefix}] Model {model_name} returned HTTP {resp.status_code}: {resp.text[:180]}"
                    )
                    continue

                data = resp.json()
                candidates = data.get("candidates", [])
                if not candidates:
                    continue

                cand = candidates[0]
                finish_reason = cand.get("finishReason", "")
                parts = cand.get("content", {}).get("parts", [])
                text_parts = [
                    p.get("text", "")
                    for p in parts
                    if p.get("text") and not p.get("thought")
                ]
                candidate_text = "\n".join(text_parts).strip()

                if finish_reason == "MAX_TOKENS" and len(candidate_text) < min_chars_on_max_tokens:
                    logger.warning(
                        f"[{log_prefix}] Model {model_name} exhausted maxOutputTokens on thinking "
                        f"(len={len(candidate_text)}); trying next model."
                    )
                    continue

                if len(candidate_text) >= min_chars:
                    return candidate_text

                logger.warning(
                    f"[{log_prefix}] Model {model_name} returned short response "
                    f"({len(candidate_text)} < {min_chars} chars); trying next model."
                )
            except Exception as ex:
                logger.warning(
                    f"[{log_prefix}] Model {model_name} request failed ({type(ex).__name__}): {ex}"
                )

    return None
