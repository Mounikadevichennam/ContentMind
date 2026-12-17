import io
import logging
import sys
from pathlib import Path
from typing import List, Optional
import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

# Root ContentMind folder ni Python path lo add chesthunnam (hindsight_engine import avvadaniki)
ROOT_DIR = Path(__file__).resolve().parents[3]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.database import get_db
from app.models import Campaign, User
from app.security import get_current_user, require_owned_brand
from hindsight_engine.memory_service import retain_memory

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/campaigns", tags=["Campaigns"])


class CampaignResponse(BaseModel):
    id: int
    brand_id: int
    campaign_id: Optional[str] = None
    platform: str
    content_type: str
    topic: str
    caption: Optional[str] = None
    posted_date: Optional[str] = None
    impressions: int
    likes: int
    comments: int
    shares: int
    engagement_rate: float
    audience_feedback: Optional[str] = None

    model_config = {"from_attributes": True}


@router.post("/upload/{brand_id}")
async def upload_campaigns_csv(
    brand_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_owned_brand(brand_id, current_user, db)

    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file")

    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read CSV file: {exc}")

    df.columns = [col.strip().lower().replace(" ", "_") for col in df.columns]
    df = df.fillna("")

    saved_campaigns: List[Campaign] = []
    for _, row in df.iterrows():
        impressions = int(float(row["impressions"])) if str(row.get("impressions", "")).strip() else 0
        likes = int(float(row["likes"])) if str(row.get("likes", "")).strip() else 0
        comments = int(float(row["comments"])) if str(row.get("comments", "")).strip() else 0
        shares = int(float(row["shares"])) if str(row.get("shares", "")).strip() else 0

        raw_er = str(row.get("engagement_rate", "")).strip().replace("%", "")
        if raw_er:
            engagement_rate = round(float(raw_er), 2)
        elif impressions > 0:
            engagement_rate = round(((likes + comments + shares) / impressions) * 100, 2)
        else:
            engagement_rate = 0.0

        campaign = Campaign(
            brand_id=brand_id,
            campaign_id=str(row.get("campaign_id", "")) or None,
            platform=str(row.get("platform", "Instagram")).strip() or "Instagram",
            content_type=str(row.get("content_type", "Post")).strip() or "Post",
            topic=str(row.get("topic", "General")).strip() or "General",
            caption=str(row.get("caption", "")) or None,
            posted_date=str(row.get("posted_date", "")) or None,
            impressions=impressions,
            likes=likes,
            comments=comments,
            shares=shares,
            engagement_rate=engagement_rate,
            audience_feedback=str(row.get("audience_feedback", "")) or None,
        )
        db.add(campaign)
        saved_campaigns.append(campaign)

    db.commit()

    # Upload ayina campaigns ni Hindsight memory lo kuda store chesthunnam
    retained_count = 0
    for camp in saved_campaigns:
        outcome = "win" if camp.engagement_rate >= 3.0 else ("flop" if camp.engagement_rate < 2.0 else "average")
        content = (
            f"Campaign {camp.campaign_id or ''} ({outcome.upper()}): "
            f"{camp.platform} {camp.content_type} on '{camp.topic}'. "
            f"Engagement rate: {camp.engagement_rate}%. "
            f"Caption: {camp.caption or 'N/A'}. "
            f"Audience feedback: {camp.audience_feedback or 'None'}."
        )
        try:
            retain_memory(
                brand_id=brand_id,
                content=content,
                metadata={
                    "type": "past_campaign",
                    "outcome": outcome,
                    "platform": camp.platform,
                    "content_type": camp.content_type,
                    "topic": camp.topic,
                    "engagement_rate": camp.engagement_rate,
                },
            )
            retained_count += 1
        except Exception as exc:
            logger.warning(f"Failed to retain campaign memory for {camp.campaign_id}: {exc}")

    return {
        "status": "success",
        "brand_id": brand_id,
        "campaigns_uploaded": len(saved_campaigns),
        "memories_retained": retained_count,
    }


@router.get("/{brand_id}", response_model=List[CampaignResponse])
def get_brand_campaigns(
    brand_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_owned_brand(brand_id, current_user, db)
    return (
        db.query(Campaign)
        .filter(Campaign.brand_id == brand_id)
        .order_by(Campaign.engagement_rate.desc())
        .all()
    )