"""
Email service for sending verification and notification emails.
"""
from typing import Optional
import secrets

from app.core.config import settings


def generate_verification_token() -> str:
    """
    Generate a secure verification token for email verification.

    Returns:
        Random verification token
    """
    return secrets.urlsafe_b64encode(secrets.token_bytes(32)).decode('utf-8')


def generate_verification_link(email: str, token: str) -> str:
    """
    Generate email verification link.

    Args:
        email: User's email address
        token: Verification token

    Returns:
        Full verification URL
    """
    return f"{settings.FRONTEND_URL}/verify-email?token={token}&email={email}"


# async def send_verification_email(email: str, name: str, verification_link: str) -> bool:
#     """
#     Send email verification email to user.

#     Args:
#         email: User's email address
#         name: User's name
#         verification_link: Email verification link

#     Returns:
#         True if email sent successfully, False otherwise
#     """
#     # TODO: Implement actual email sending with SendGrid
#     # For MVP, this is a placeholder that logs the email
#     print(f"""
#     ===== EMAIL VERIFICATION =====
#     To: {email}
#     Subject: Verify Your Roomly Email

#     Hi {name},

#     Welcome to Roomly! Please verify your email address to complete your registration.

#     Click the link below to verify:
#     {verification_link}

#     This link will expire in 24 hours.

#     If you didn't create a Roomly account, please ignore this email.

#     Best regards,
#     The Roomly Team
#     ===== END EMAIL =====
#     """)
#     return True


# async def send_password_reset_email(email: str, name: str, reset_link: str) -> bool:
#     """
#     Send password reset email to user.

#     Args:
#         email: User's email address
#         name: User's name
#         reset_link: Password reset link

#     Returns:
#         True if email sent successfully, False otherwise
#     """
#     # TODO: Implement actual email sending with SendGrid
#     print(f"""
#     ===== PASSWORD RESET EMAIL =====
#     To: {email}
#     Subject: Reset Your Roomly Password

#     Hi {name},

#     We received a request to reset your Roomly password.

#     Click the link below to reset your password:
#     {reset_link}

#     This link will expire in 1 hour.

#     If you didn't request a password reset, please ignore this email.

#     Best regards,
#     The Roomly Team
#     ===== END EMAIL =====
#     """)
#     return True


# async def send_match_notification_email(email: str, name: str, match_name: str) -> bool:
#     """
#     Send match notification email to user.

#     Args:
#         email: User's email address
#         name: User's name
#         match_name: Matched user's name

#     Returns:
#         True if email sent successfully, False otherwise
#     """
#     # TODO: Implement actual email sending with SendGrid
#     print(f"""
#     ===== NEW MATCH EMAIL =====
#     To: {email}
#     Subject: You Have a New Roommate Match on Roomly!

#     Hi {name},

#     Great news! You have a new match with {match_name}.

#     Log in to your Roomly account to view their profile and start chatting.

#     {settings.FRONTEND_URL}/matches

#     Best regards,
#     The Roomly Team
#     ===== END EMAIL =====
#     """)
#     return True


# For MVP, return success without actual email sending
# TODO: Implement with SendGrid in production
async def send_verification_email(email: str, name: str, verification_link: str) -> bool:
    """Placeholder for email verification - returns True for MVP."""
    return True


async def send_password_reset_email(email: str, name: str, reset_link: str) -> bool:
    """Placeholder for password reset email - returns True for MVP."""
    return True


async def send_match_notification_email(email: str, name: str, match_name: str) -> bool:
    """Placeholder for match notification email - returns True for MVP."""
    return True
