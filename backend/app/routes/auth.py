"""Authentication routes: registration, login, and OTP password reset."""

import hashlib
import hmac
import os
import re
import secrets
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import PasswordResetOTP, User
from app.security import create_access_token, rate_limit

router = APIRouter(prefix="/api/auth", tags=["Auth"])

OTP_EXPIRY_MINUTES = 10
MAX_OTP_ATTEMPTS = 5
MAX_EMAIL_LENGTH = 254
MAX_NAME_LENGTH = 100
EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=MAX_NAME_LENGTH)
    email: str = Field(..., min_length=3, max_length=MAX_EMAIL_LENGTH)
    password: str = Field(..., min_length=8, max_length=256)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=MAX_EMAIL_LENGTH)
    password: str = Field(..., min_length=1, max_length=256)


class ForgotPasswordRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=MAX_EMAIL_LENGTH)


class ResetPasswordRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=MAX_EMAIL_LENGTH)
    otp: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=8, max_length=256)


class UserOut(BaseModel):
    id: int
    name: str
    email: str

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class MessageResponse(BaseModel):
    message: str


def _utc_now() -> datetime:
    """Return current UTC time without tzinfo to match naive DB DateTime columns."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    derived = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100_000,
    ).hex()
    return f"{salt}${derived}"


def _verify_password(password: str, stored_hash: str) -> bool:
    if "$" not in stored_hash:
        return False
    salt, expected_hash = stored_hash.split("$", 1)
    actual_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100_000,
    ).hex()
    return hmac.compare_digest(actual_hash, expected_hash)


def _normalize_email(email: str) -> str:
    cleaned = email.strip().lower()
    if (
        not cleaned
        or len(cleaned) > MAX_EMAIL_LENGTH
        or ".." in cleaned
        or not EMAIL_REGEX.fullmatch(cleaned)
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid email address.",
        )
    return cleaned


def _send_reset_otp_email(to_email: str, otp: str, user_name: str) -> None:
    smtp_host = (os.getenv("SMTP_HOST") or "smtp-relay.brevo.com").strip()
    smtp_port_raw = (os.getenv("SMTP_PORT") or "587").strip()
    smtp_user = (os.getenv("SMTP_USER") or "").strip()
    smtp_password = (os.getenv("SMTP_PASSWORD") or "").strip()
    email_from = (os.getenv("EMAIL_FROM") or "").strip()

    if not smtp_user or not smtp_password or not email_from:
        raise RuntimeError(
            "SMTP settings are missing in backend/.env. "
            "Check SMTP_USER, SMTP_PASSWORD, EMAIL_FROM and restart the backend."
        )

    try:
        smtp_port = int(smtp_port_raw)
    except ValueError as exc:
        raise RuntimeError(f"Invalid SMTP_PORT in backend/.env: {smtp_port_raw}") from exc

    safe_name = (user_name or "there").strip()
    msg = EmailMessage()
    msg["Subject"] = "ContentMind Password Reset Code"
    msg["From"] = email_from
    msg["To"] = to_email
    msg.set_content(
        f"Hi {safe_name},\n\n"
        f"Your 6-digit password reset code is: {otp}\n"
        f"This code expires in {OTP_EXPIRY_MINUTES} minutes.\n\n"
        f"If you did not request a password reset, you can safely ignore this email.\n\n"
        f"- ContentMind Team"
    )

    with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
        server.ehlo()
        if smtp_port != 25:
            server.starttls()
            server.ehlo()
        server.login(smtp_user, smtp_password)
        server.send_message(msg)


# 1. Kotha user account create cheyadaniki
@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit("auth_register", max_requests=10, window_seconds=60))],
)
def register_user(req: RegisterRequest, db: Session = Depends(get_db)):
    name = req.name.strip()
    if not name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Full name is required.",
        )

    email = _normalize_email(req.email)

    if len(req.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least 8 characters.",
        )

    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    new_user = User(
        name=name,
        email=email,
        password_hash=_hash_password(req.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(new_user.id, new_user.email)
    return AuthResponse(
        message="Account created successfully!",
        access_token=token,
        user=UserOut.model_validate(new_user),
    )


# 2. Existing account tho login avvadaniki
@router.post(
    "/login",
    response_model=AuthResponse,
    dependencies=[Depends(rate_limit("auth_login", max_requests=10, window_seconds=60))],
)
def login_user(req: LoginRequest, db: Session = Depends(get_db)):
    email = _normalize_email(req.email)

    user = db.query(User).filter(User.email == email).first()
    if not user or not _verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(user.id, user.email)
    return AuthResponse(
        message="Login successful!",
        access_token=token,
        user=UserOut.model_validate(user),
    )


# 3. Password reset kosam 6-digit OTP email pampadaniki
@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    dependencies=[Depends(rate_limit("auth_forgot", max_requests=6, window_seconds=60))],
)
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    email = _normalize_email(req.email)
    generic_message = (
        "If an account exists with this email, a 6-digit reset code has been sent."
    )

    user = db.query(User).filter(User.email == email).first()
    if not user:
        return MessageResponse(message=generic_message)

    otp = f"{secrets.randbelow(1_000_000):06d}"

    try:
        _send_reset_otp_email(email, otp, user.name)
    except RuntimeError as exc:
        print(f"[Auth SMTP Config Error] {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Email service is temporarily unavailable. Please try again later.",
        ) from exc
    except Exception as exc:
        print(f"[Auth SMTP Error] {type(exc).__name__}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not send reset email right now. Please try again later.",
        ) from exc

    now = _utc_now()
    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.email == email,
        PasswordResetOTP.is_used == False,  # noqa: E712
    ).delete(synchronize_session=False)

    otp_record = PasswordResetOTP(
        email=email,
        otp_hash=_hash_password(otp),
        expires_at=now + timedelta(minutes=OTP_EXPIRY_MINUTES),
        attempts=0,
        is_used=False,
        created_at=now,
    )
    db.add(otp_record)
    db.commit()

    return MessageResponse(message=generic_message)


# 4. OTP verify chesi kotha password set cheyadaniki
@router.post(
    "/reset-password",
    response_model=MessageResponse,
    dependencies=[Depends(rate_limit("auth_reset", max_requests=10, window_seconds=60))],
)
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    email = _normalize_email(req.email)
    otp = req.otp.strip()

    if len(otp) != 6 or not otp.isdigit():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid 6-digit reset code.",
        )

    if len(req.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least 8 characters.",
        )

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code.",
        )

    now = _utc_now()
    otp_record = (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email == email,
            PasswordResetOTP.is_used == False,  # noqa: E712
        )
        .order_by(PasswordResetOTP.id.desc())
        .first()
    )

    if not otp_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code.",
        )

    if otp_record.expires_at < now:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset code has expired. Please request a new one.",
        )

    if otp_record.attempts >= MAX_OTP_ATTEMPTS:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Too many invalid attempts. Please request a new reset code.",
        )

    if not _verify_password(otp, otp_record.otp_hash):
        otp_record.attempts += 1
        if otp_record.attempts >= MAX_OTP_ATTEMPTS:
            otp_record.is_used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid reset code.",
        )

    user.password_hash = _hash_password(req.new_password)
    otp_record.is_used = True
    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.email == email,
        PasswordResetOTP.id != otp_record.id,
        PasswordResetOTP.is_used == False,  # noqa: E712
    ).delete(synchronize_session=False)
    db.commit()

    return MessageResponse(
        message="Password reset successfully! You can now sign in with your new password."
    )