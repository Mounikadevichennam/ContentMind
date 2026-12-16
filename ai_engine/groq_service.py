import os
import logging
from typing import Optional
from dotenv import load_dotenv
from groq import Groq, APIConnectionError, RateLimitError, APIStatusError

load_dotenv()

logger = logging.getLogger(__name__)

DEFAULT_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
FALLBACK_MODEL = "openai/gpt-oss-20b"


def _get_groq_client() -> Groq:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError(
            "GROQ_API_KEY is missing. Ensure it is set in your .env file or environment variables."
        )
    return Groq(api_key=api_key)


def generate_completion(
    system_prompt: str,
    user_prompt: str,
    json_mode: bool = True,
    model: Optional[str] = None,
    temperature: float = 0.7,
) -> str:
    client = _get_groq_client()
    target_model = model or DEFAULT_MODEL

    request_kwargs = {
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "model": target_model,
        "temperature": temperature,
        "max_tokens": 2048,
    }

    if json_mode:
        request_kwargs["response_format"] = {"type": "json_object"}

    try:
        response = client.chat.completions.create(**request_kwargs)
        content = response.choices[0].message.content
        if not content:
            raise RuntimeError("Groq returned an empty response.")
        return content.strip()

    except RateLimitError as e:
        logger.warning(f"Rate limit hit on {target_model}. Retrying with {FALLBACK_MODEL}: {e}")
        request_kwargs["model"] = FALLBACK_MODEL
        try:
            response = client.chat.completions.create(**request_kwargs)
            return (response.choices[0].message.content or "").strip()
        except Exception as fallback_err:
            logger.error(f"Fallback model also failed: {fallback_err}")
            raise RuntimeError(f"Groq service unavailable due to rate limits: {fallback_err}") from fallback_err

    except APIConnectionError as e:
        logger.error(f"Failed to connect to Groq API: {e}")
        raise RuntimeError("Network error while connecting to Groq API.") from e

    except APIStatusError as e:
        logger.error(f"Groq API returned HTTP {e.status_code}: {e.message}")
        raise RuntimeError(f"Groq API error ({e.status_code}): {e.message}") from e

    except Exception as e:
        logger.error(f"Unexpected error in generate_completion: {e}")
        raise RuntimeError(f"AI completion failed: {str(e)}") from e