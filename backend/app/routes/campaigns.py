import io
from typing import List, Optional
import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Brand, Campaign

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
):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found. Create a brand first.")

    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file")

    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read CSV file: {exc}")

    df.columns = [col.strip().lower().replace(" ", "_") for col in df.columns]
    df = df.fillna("")

    saved_count = 0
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
        saved_count += 1

    db.commit()
    return {
        "status": "success",
        "brand_id": brand_id,
        "campaigns_uploaded": saved_count,
    }


@router.get("/{brand_id}", response_model=List[CampaignResponse])
def get_brand_campaigns(brand_id: int, db: Session = Depends(get_db)):
    return (
        db.query(Campaign)
        .filter(Campaign.brand_id == brand_id)
        .order_by(Campaign.engagement_rate.desc())
        .all()
    )