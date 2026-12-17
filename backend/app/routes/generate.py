import sys
from pathlib import Path
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

# Root ContentMind folder ni Python path lo add chesthunnam (ai_engine & hindsight_engine import avvadaniki)
ROOT_DIR = Path(__file__).resolve().parents[3]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from ai_engine.strategy import generate_post, generate_strategy
from hindsight_engine.memory_service import recall_memories, reflect_insights, retain_memory
from app.database import get_db
from app.models import Brand, Campaign, GeneratedContent, User
from app.security import get_current_user, require_owned_brand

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


# 1. AI Post & Caption Generate chesi Hindsight Memory + Supabase lo save cheyadaniki
@router.post("/post/{brand_id}")
def create_ai_post(
    brand_id: int,
    req: PostGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    brand = require_owned_brand(brand_id, current_user, db)

    # Hindsight Memory nundi relevant past learnings recall chesthunnam
    query = f"{req.platform} {req.content_type} {req.topic} {req.goal}"
    hindsight_memories = recall_memories(brand_id=brand_id, query=query, limit=5)

    # Supabase lo unna past campaigns kuda backup context ga theesukuntunnam
    past_campaigns = (
        db.query(Campaign)
        .filter(Campaign.brand_id == brand_id)
        .order_by(Campaign.engagement_rate.desc())
        .limit(5)
        .all()
    )
    combined_memories = hindsight_memories + _campaigns_to_memories(past_campaigns)

    brand_dict = _brand_to_dict(brand)
    request_params = req.model_dump()

    try:
        ai_result = generate_post(
            brand=brand_dict,
            memories=combined_memories,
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

    # Generate ayina kotha post ni Hindsight memory lo retain chesthunnam
    retain_memory(
        brand_id=brand_id,
        content=f"Generated {req.platform} {req.content_type} on '{req.topic}': {ai_result.get('hook', '')}",
        metadata={
            "type": "generated_post",
            "platform": req.platform,
            "content_type": req.content_type,
            "topic": req.topic,
        },
    )

    return {
        "id": saved_record.id,
        "brand_id": brand_id,
        "platform": req.platform,
        "topic": req.topic,
        **ai_result,
    }


# 2. Hindsight Reflect Insights tho Next Week Content Strategy Generate cheyadaniki
@router.post("/strategy/{brand_id}")
def create_weekly_strategy(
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

    # Hindsight reflect_insights dwara top_formats, flop_patterns, content_gaps analyze chesthunnam
    insights = reflect_insights(brand_id=brand_id, campaigns_data=campaigns_data)

    try:
        strategy = generate_strategy(brand=_brand_to_dict(brand), insights=insights)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return {"brand_id": brand_id, "brand_name": brand.brand_name, **strategy}


# 3. Brand kosam generate ayina past AI posts history chudadaniki
@router.get("/history/{brand_id}")
def get_generated_history(
    brand_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_owned_brand(brand_id, current_user, db)
    return (
        db.query(GeneratedContent)
        .filter(GeneratedContent.brand_id == brand_id)
        .order_by(GeneratedContent.id.desc())
        .all()
    )