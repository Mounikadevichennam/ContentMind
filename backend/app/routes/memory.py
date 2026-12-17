"""Hindsight memory insights routes."""

import sys
from pathlib import Path
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

# Root ContentMind folder ni Python path lo add chesthunnam (hindsight_engine import avvadaniki)
ROOT_DIR = Path(__file__).resolve().parents[3]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.database import get_db
from app.models import Campaign, User
from app.security import get_current_user, require_owned_brand
from hindsight_engine.memory_service import recall_memories, reflect_insights

router = APIRouter(prefix="/api/memory", tags=["Hindsight Memory"])


@router.get("/insights/{brand_id}")
def get_brand_memory_insights(
    brand_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    brand = require_owned_brand(brand_id, current_user, db)

    campaigns = (
        db.query(Campaign)
        .filter(Campaign.brand_id == brand_id)
        .order_by(Campaign.engagement_rate.desc())
        .all()
    )

    campaigns_data = [
        {
            "platform": c.platform,
            "format": c.content_type,
            "topic": c.topic,
            "engagement_rate": c.engagement_rate or 0.0,
            "feedback": c.audience_feedback or "",
        }
        for c in campaigns
    ]

    insights = reflect_insights(brand_id=brand_id, campaigns_data=campaigns_data)

    recalled_memories = recall_memories(
        brand_id=brand_id,
        query=f"{brand.brand_name} {brand.industry} best performing content and feedback",
        limit=5,
    )

    return {
        "brand_id": brand_id,
        "brand_name": brand.brand_name,
        "campaigns_analyzed": len(campaigns_data),
        **insights,
        "recent_memories": recalled_memories,
    }