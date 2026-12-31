"""Test-only delivery sink for the isolated Chrome smoke test."""
import os
from pathlib import Path

mail = Path(os.environ["ROOMLY_TEST_MAIL"])
os.environ["ROOMLY_OTP_SECRET"] = "t"*32
from backend.server import app, otp


def capture(email, purpose, code):
    mail.write_text(code)


otp.send = capture
