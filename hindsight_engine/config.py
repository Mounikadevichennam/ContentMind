"""Configuration for the Hindsight Memory System. Owner: Nishitha."""

import os
from dataclasses import dataclass
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()


def get_hindsight_api_key() -> str:
    return os.getenv("HINDSIGHT_API_KEY", "").strip()


def get_hindsight_api_url() -> str:
    return os.getenv("HINDSIGHT_API_URL", "https://api.hindsight.ai").strip().rstrip("/")


def get_bank_id(brand_id: int) -> str:
    return f"contentmind_brand_{brand_id}"


@dataclass
class HindsightConfig:
    api_key: str
    base_url: str

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self.base_url)


@lru_cache(maxsize=1)
def get_hindsight_config() -> HindsightConfig:
    return HindsightConfig(
        api_key=get_hindsight_api_key(),
        base_url=get_hindsight_api_url(),
    )


@lru_cache(maxsize=1)
def get_hindsight_client():
    cfg = get_hindsight_config()
    if not cfg.is_configured:
        return None

    try:
        from hindsight_client import Hindsight

        return Hindsight(base_url=cfg.base_url, api_key=cfg.api_key)
    except ImportError:
        return None
