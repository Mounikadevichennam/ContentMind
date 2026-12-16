import sys
from pathlib import Path
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

# Root ContentMind folder ni Python path lo add chesthunnam (ai_engine import avvadaniki)
ROOT_DIR = Path(__file__).resolve().parents[3]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from ai_engine.strategy import generate_post, generate_strategy
from app.database import get_db
from app.models import Brand, Campaign, GeneratedContent

router = APIRouter(prefix="/api/generate", tags=["AI Content & Strategy"])


class PostGenerateRequest(BaseModel):
    platform: str = "Instagram"
    content_type: str = "Post"
    topic: str
    goal: str = "engagement and brand recall"
    cta: str = "Comment your thoughts below!"
    notes: Optional[str] = ""


def _brand_to_dict(brand: Brand) -> dict[str, Any]:
    goals = ", ".join(brand.marketing_goals) if isinstance(brand.marketing_goals, list) else ""
    products = ", ".join(brand.products) if isinstance(brand.products, list) else ""
    return {
        "name": brand.brand_name,
        "brand_name": brand.brand_name,
        "industry": brand.industry,
        "brand_voice": brand.brand_voice,
        "tone": brand.brand_voice,
        "target_audience": brand.target_audience,
        "platforms": brand.platforms or ["Instagram", "LinkedIn"],
        "guidelines": f"Marketing Goals: {goals}. Products/Services: {products}.",
    }


def _campaigns_to_memories(campaigns: List[Campaign]) -> list[dict[str, Any]]:
    memories = []
    for c in campaigns:
        outcome = "win" if (c.engagement_rate or 0) >= 3.0 else "flop"
        memories.append({
            "id": c.campaign_id or f"camp_{c.id}",
            "outcome": outcome,
            "summary": (
                f"{c.platform} {c.content_type} on topic '{c.topic}'. "
                f"Caption: {c.caption or 'N/A'}. "
                f"Audience feedback: {c.audience_feedback or 'None'}."
            ),
            "engagement_rate": f"{c.engagement_rate}%",
        })
    return memories


# 1. AI Post & Caption Generate chesi Supabase lo save cheyadaniki
@router.post("/post/{brand_id}")
def create_ai_post(
    brand_id: int,
    req: PostGenerateRequest,
    db: Session = Depends(get_db),
):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    past_campaigns = (
        db.query(Campaign)
        .filter(Campaign.brand_id == brand_id)
        .order_by(Campaign.engagement_rate.desc())
        .limit(10)
        .all()
    )

    brand_dict = _brand_to_dict(brand)
    memories = _campaigns_to_memories(past_campaigns)
    request_params = req.model_dump()

    try:
        ai_result = generate_post(
            brand=brand_dict,
            memories=memories,
            request_params=request_params,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    valid_cols = set(GeneratedContent.__table__.columns.keys())
    candidate_data = {
        "brand_id": brand_id,
        "platform": req.platform,
        "content_type": req.content_type,
        "topic": req.topic,
        "hook": ai_result.get("hook", ""),
        "caption": ai_result.get("caption", ""),
        "hashtags": ai_result.get("hashtags", []),
        "strategy_reasoning": ai_result.get("strategy_reasoning", ""),
        "memory_used": ai_result.get("memory_used", []),
        "status": "draft",
    }
    filtered_data = {k: v for k, v in candidate_data.items() if k in valid_cols}

    saved_record = GeneratedContent(**filtered_data)
    db.add(saved_record)
    db.commit()
    db.refresh(saved_record)

    return {
        "id": saved_record.id,
        "brand_id": brand_id,
        "platform": req.platform,
        "topic": req.topic,
        **ai_result,
    }


# 2. Next Week Content Strategy Generate cheyadaniki
@router.post("/strategy/{brand_id}")
def create_weekly_strategy(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")

    campaigns = (
        db.query(Campaign)
        .filter(Campaign.brand_id == brand_id)
        .order_by(Campaign.engagement_rate.desc())
        .all()
    )

    if campaigns:
        avg_er = round(sum(c.engagement_rate for c in campaigns) / len(campaigns), 2)
        insights = {
            "total_past_campaigns": len(campaigns),
            "average_engagement_rate": f"{avg_er}%",
            "top_performing_posts": [
                {"platform": c.platform, "type": c.content_type, "topic": c.topic, "er": f"{c.engagement_rate}%"}
                for c in campaigns[:3]
            ],
            "lowest_performing_posts": [
                {"platform": c.platform, "type": c.content_type, "topic": c.topic, "er": f"{c.engagement_rate}%"}
                for c in campaigns[-2:]
            ],
        }
    else:
        insights = {}

    try:
        strategy = generate_strategy(brand=_brand_to_dict(brand), insights=insights)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return {"brand_id": brand_id, "brand_name": brand.brand_name, **strategy}


# 3. Brand kosam generate ayina past AI posts history chudadaniki
@router.get("/history/{brand_id}")
def get_generated_history(brand_id: int, db: Session = Depends(get_db)):
    return (
        db.query(GeneratedContent)
        .filter(GeneratedContent.brand_id == brand_id)
        .order_by(GeneratedContent.id.desc())
        .all()
    )