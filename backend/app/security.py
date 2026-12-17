"""JWT authentication, ownership checks, and simple rate limiting."""

import os
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Brand, User

JWT_ALGORITHM = "HS256"
DEFAULT_EXPIRE_HOURS = 24

bearer_scheme = HTTPBearer(auto_error=False)

_rate_lock = threading.Lock()
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def _get_jwt_secret() -> str:
    secret = (os.getenv("JWT_SECRET_KEY") or "").strip()
    if len(secret) < 32:
        raise RuntimeError(
            "JWT_SECRET_KEY must be set in backend/.env (at least 32 characters)."
        )
    return secret


def _get_expire_hours() -> int:
    raw = (os.getenv("JWT_EXPIRE_HOURS") or str(DEFAULT_EXPIRE_HOURS)).strip()
    try:
        hours = int(raw)
        return max(1, hours)
    except ValueError:
        return DEFAULT_EXPIRE_HOURS


def create_access_token(user_id: int, email: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "email": email,
        "iat": now,
        "exp": now + timedelta(hours=_get_expire_hours()),
    }
    return jwt.encode(payload, _get_jwt_secret(), algorithm=JWT_ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials
    try:
        secret = _get_jwt_secret()
    except RuntimeError as exc:
        print(f"[Auth Config Error] {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Authentication service is not configured.",
        ) from exc

    try:
        payload = jwt.decode(token, secret, algorithms=[JWT_ALGORITHM])
        user_id = int(payload.get("sub", ""))
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except (jwt.InvalidTokenError, TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account not found. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def require_owned_brand(brand_id: int, current_user: User, db: Session) -> Brand:
    """Return brand only if it belongs to the signed-in user."""
    brand = (
        db.query(Brand)
        .filter(Brand.id == brand_id, Brand.user_id == current_user.id)
        .first()
    )
    if not brand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Brand not found.",
        )
    return brand


def check_rate_limit(bucket_key: str, max_requests: int, window_seconds: int) -> None:
    """In-memory sliding-window limiter (resets on server restart)."""
    now = time.monotonic()
    cutoff = now - window_seconds

    with _rate_lock:
        if len(_rate_buckets) > 2000:
            stale_keys = [
                key for key, dq in _rate_buckets.items() if not dq or dq[-1] < cutoff
            ]
            for key in stale_keys:
                del _rate_buckets[key]

        hits = _rate_buckets[bucket_key]
        while hits and hits[0] <= cutoff:
            hits.popleft()

        if len(hits) >= max_requests:
            retry_after = max(1, int(window_seconds - (now - hits[0])) + 1)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many requests. Please try again in {retry_after} seconds.",
                headers={"Retry-After": str(retry_after)},
            )

        hits.append(now)


def rate_limit(action: str, max_requests: int, window_seconds: int):
    """FastAPI dependency that rate-limits by action and client IP."""

    def _dependency(request: Request) -> None:
        client_ip = request.client.host if request.client else "unknown"
        check_rate_limit(f"{action}:{client_ip}", max_requests, window_seconds)

    return _dependency