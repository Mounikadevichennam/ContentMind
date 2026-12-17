from typing import List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Brand, User
from app.security import get_current_user, require_owned_brand

router = APIRouter(prefix="/api/brands", tags=["Brands"])


# Frontend nundi vache data format ni validate cheyadaniki
class BrandCreate(BaseModel):
    brand_name: str
    industry: str
    target_audience: str
    brand_voice: str
    platforms: List[str] = []
    marketing_goals: List[str] = []
    products: List[str] = []


# Frontend ki tirigi pampinche response format
class BrandResponse(BrandCreate):
    id: int

    model_config = {"from_attributes": True}


# 1. Signed-in user kosam kotha Brand details save cheyadaniki
@router.post("/", response_model=BrandResponse)
def create_brand(
    brand: BrandCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_brand = Brand(
        user_id=current_user.id,
        brand_name=brand.brand_name,
        industry=brand.industry,
        target_audience=brand.target_audience,
        brand_voice=brand.brand_voice,
        platforms=brand.platforms,
        marketing_goals=brand.marketing_goals,
        products=brand.products,
    )
    db.add(new_brand)
    db.commit()
    db.refresh(new_brand)
    return new_brand


# 2. Signed-in user brands matrame list cheyadaniki
@router.get("/", response_model=List[BrandResponse])
def get_brands(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Brand)
        .filter(Brand.user_id == current_user.id)
        .order_by(Brand.id.desc())
        .all()
    )


# 3. Signed-in user latest brand ni techukovadaniki (/{brand_id} kante paine undali!)
@router.get("/latest", response_model=BrandResponse)
def get_latest_brand(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    brand = (
        db.query(Brand)
        .filter(Brand.user_id == current_user.id)
        .order_by(Brand.id.desc())
        .first()
    )
    if not brand:
        raise HTTPException(
            status_code=404,
            detail="No brand found yet. Create a brand first.",
        )
    return brand


# 4. Signed-in user own brand details matrame ID dwara techukovadaniki
@router.get("/{brand_id}", response_model=BrandResponse)
def get_brand(
    brand_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return require_owned_brand(brand_id, current_user, db)