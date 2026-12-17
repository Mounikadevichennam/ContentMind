"""User authentication routes (register, login & password reset)."""

import hashlib
import hmac
import html
import os
import re
import secrets
import smtplib
import ssl
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import PasswordResetOTP, User

router = APIRouter(prefix="/api/auth", tags=["Auth"])

OTP_EXPIRE_MINUTES = 10
OTP_MAX_ATTEMPTS = 5
MAX_NAME_LENGTH = 120
MAX_EMAIL_LENGTH = 255
MAX_PASSWORD_LENGTH = 256

EMAIL_REGEX = re.compile(
    r"^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+"
    r"@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?"
    r"(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$"
)


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    email: str
    otp: str
    new_password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    message: str
    user: UserOut


class MessageResponse(BaseModel):
    message: str


def _utc_now_naive() -> datetime:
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
        raise RuntimeError("SMTP_PORT in backend/.env must be a number (e.g. 587).") from exc

    safe_name = html.escape(user_name or "there")

    msg = EmailMessage()
    msg["Subject"] = "ContentMind Password Reset Code"
    msg["From"] = email_from if "<" in email_from else f"ContentMind <{email_from}>"
    msg["To"] = to_email

    msg.set_content(
        f"Hi {user_name or 'there'},\n\n"
        f"Your ContentMind password reset code is: {otp}\n\n"
        f"This code will expire in {OTP_EXPIRE_MINUTES} minutes.\n"
        f"If you did not request a password reset, you can safely ignore this email.\n\n"
        f"— ContentMind"
    )

    msg.add_alternative(
        f"""
        <div style="font-family: Arial, sans-serif; color: #29283d; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #f1e6da; border-radius: 16px; background: #fffdfa;">
          <h2 style="margin: 0 0 12px; color: #ed683c;">ContentMind Password Reset</h2>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6;">
            Hi {safe_name}, use the 6-digit code below to reset your password:
          </p>
          <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 14px 20px; border-radius: 12px; background: #fff0e9; color: #d9542c; margin: 16px 0;">
            {otp}
          </div>
          <p style="margin: 0 0 8px; font-size: 13px; color: #6b7280;">
            This code expires in <strong>{OTP_EXPIRE_MINUTES} minutes</strong>.
          </p>
          <p style="margin: 0; font-size: 12px; color: #9ca3af;">
            If you did not request this, you can safely ignore this email.
          </p>
        </div>
        """,
        subtype="html",
    )

    context = ssl.create_default_context()
    if smtp_port == 465:
        with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context, timeout=15) as server:
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
    else:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)


# 1. Kotha account create cheyadaniki
@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(req: RegisterRequest, db: Session = Depends(get_db)):
    name = req.name.strip()
    if not name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Name is required.",
        )

    if len(name) > MAX_NAME_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Name must be at most {MAX_NAME_LENGTH} characters.",
        )

    if len(req.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least 8 characters.",
        )

    if len(req.password) > MAX_PASSWORD_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Password must be at most {MAX_PASSWORD_LENGTH} characters.",
        )

    email = _normalize_email(req.email)

    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    new_user = User(
        name=name,
        email=email,
        password_hash=_hash_password(req.password),
    )
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        ) from exc

    return AuthResponse(
        message="Account created successfully!",
        user=UserOut.model_validate(new_user),
    )


# 2. Existing account tho login avvadaniki
@router.post("/login", response_model=AuthResponse)
def login_user(req: LoginRequest, db: Session = Depends(get_db)):
    email = _normalize_email(req.email)

    user = db.query(User).filter(User.email == email).first()
    if not user or not _verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    return AuthResponse(
        message="Login successful!",
        user=UserOut.model_validate(user),
    )


# 3. Password reset kosam 6-digit OTP email pampadaniki
@router.post("/forgot-password", response_model=MessageResponse)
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

    # Email send success ayyaka matrame old OTPs invalidate chesi kotha OTP save cheyadam
    (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email == email,
            PasswordResetOTP.used.is_(False),
        )
        .update({"used": True}, synchronize_session=False)
    )

    otp_entry = PasswordResetOTP(
        email=email,
        otp_hash=_hash_password(otp),
        expires_at=_utc_now_naive() + timedelta(minutes=OTP_EXPIRE_MINUTES),
        used=False,
        attempts=0,
    )
    db.add(otp_entry)
    db.commit()

    return MessageResponse(message=generic_message)


# 4. OTP verify chesi kotha password set cheyadaniki
@router.post("/reset-password", response_model=MessageResponse)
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

    if len(req.new_password) > MAX_PASSWORD_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Password must be at most {MAX_PASSWORD_LENGTH} characters.",
        )

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code.",
        )

    otp_record = (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email == email,
            PasswordResetOTP.used.is_(False),
        )
        .order_by(PasswordResetOTP.created_at.desc(), PasswordResetOTP.id.desc())
        .first()
    )
    if not otp_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code. Please request a new one.",
        )

    if _utc_now_naive() > otp_record.expires_at:
        otp_record.used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset code has expired. Please request a new one.",
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        otp_record.used = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Too many invalid attempts. Please request a new code.",
        )

    if not _verify_password(otp, otp_record.otp_hash):
        otp_record.attempts += 1
        if otp_record.attempts >= OTP_MAX_ATTEMPTS:
            otp_record.used = True
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Too many invalid attempts. Please request a new code.",
            )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid reset code. Please check and try again.",
        )

    user.password_hash = _hash_password(req.new_password)
    otp_record.used = True
    (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email == email,
            PasswordResetOTP.used.is_(False),
            PasswordResetOTP.id != otp_record.id,
        )
        .update({"used": True}, synchronize_session=False)
    )
    db.commit()

    return MessageResponse(
        message="Password reset successfully! You can now sign in with your new password."
    )