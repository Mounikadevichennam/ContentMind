"""Configuration for the Hindsight Memory System. Owner: Nishitha."""

import os

from dotenv import load_dotenv

load_dotenv()

HINDSIGHT_API_KEY = os.getenv("HINDSIGHT_API_KEY", "")
