"""SQLAlchemy models. Owner: Mounika."""

from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from app.database import Base


def _utc_now_naive() -> datetime:
    """Return current UTC time without tzinfo to match naive DB DateTime columns."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Brand(Base):
    __tablename__ = "brands"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    brand_name = Column(String(150), nullable=False)
    industry = Column(String(100), nullable=False)
    target_audience = Column(Text, nullable=False)
    brand_voice = Column(String(150), nullable=False)
    platforms = Column(JSON, default=list)
    marketing_goals = Column(JSON, default=list)
    products = Column(JSON, default=list)
    created_at = Column(DateTime, default=_utc_now_naive)


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=False)
    campaign_id = Column(String(50), nullable=True)
    platform = Column(String(50), nullable=False)
    content_type = Column(String(50), nullable=False)
    topic = Column(String(200), nullable=False)
    caption = Column(Text, nullable=True)
    posted_date = Column(String(50), nullable=True)
    impressions = Column(Integer, default=0)
    likes = Column(Integer, default=0)
    comments = Column(Integer, default=0)
    shares = Column(Integer, default=0)
    engagement_rate = Column(Float, default=0.0)
    audience_feedback = Column(Text, nullable=True)


class GeneratedContent(Base):
    __tablename__ = "generated_contents"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=False)
    platform = Column(String(50), nullable=False)
    content_type = Column(String(50), nullable=False)
    topic = Column(String(200), nullable=False)
    goal = Column(String(150), nullable=True)
    caption = Column(Text, nullable=False)
    hashtags = Column(JSON, default=list)
    hook = Column(Text, nullable=True)
    strategy_reasoning = Column(Text, nullable=True)
    memory_used = Column(JSON, default=list)
    created_at = Column(DateTime, default=_utc_now_naive)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=_utc_now_naive)


class PasswordResetOTP(Base):
    __tablename__ = "password_reset_otps"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), index=True, nullable=False)
    otp_hash = Column(String(255), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False, nullable=False)
    attempts = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=_utc_now_naive)