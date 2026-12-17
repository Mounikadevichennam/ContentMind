import json
import logging
import re
from typing import Any

from .groq_service import generate_completion
from .prompts import build_content_prompt, build_strategy_prompt

logger = logging.getLogger(__name__)


def _parse_json_safely(raw_response: str) -> dict[str, Any]:
    cleaned = raw_response.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        parsed = json.loads(cleaned)
        if not isinstance(parsed, dict):
            raise ValueError("Parsed JSON is not a dictionary.")
        return parsed
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse LLM JSON output: {e} | Raw: {raw_response[:300]}")
        raise ValueError(f"AI engine returned malformed JSON: {e}") from e


def _ensure_str_list(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str) and value.strip():
        return [value.strip()]
    return []


def generate_post(
    brand: dict[str, Any],
    memories: list[dict[str, Any]],
    request_params: dict[str, Any],
) -> dict[str, Any]:
    system_prompt, user_prompt = build_content_prompt(
        brand=brand,
        memories=memories or [],
        request_params=request_params or {},
    )

    raw_output = generate_completion(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        json_mode=True,
        temperature=0.7,
    )

    data = _parse_json_safely(raw_output)

    hashtags = [
        tag if tag.startswith("#") else f"#{tag}"
        for tag in _ensure_str_list(data.get("hashtags"))
    ]

    return {
        "caption": str(data.get("caption", "")).strip(),
        "hashtags": hashtags,
        "hook": str(data.get("hook", "")).strip(),
        "strategy_reasoning": str(data.get("strategy_reasoning", "")).strip(),
        "memory_used": _ensure_str_list(data.get("memory_used")),
    }


def generate_strategy(
    brand: dict[str, Any],
    insights: dict[str, Any],
) -> dict[str, Any]:
    system_prompt, user_prompt = build_strategy_prompt(
        brand=brand,
        insights=insights or {},
    )

    raw_output = generate_completion(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        json_mode=True,
        temperature=0.5,
    )

    data = _parse_json_safely(raw_output)

    return {
        "recommended_topics": _ensure_str_list(data.get("recommended_topics")),
        "best_formats": _ensure_str_list(data.get("best_formats")),
        "action_plan": _ensure_str_list(data.get("action_plan")),
    }