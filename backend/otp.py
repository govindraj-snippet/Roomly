"""Single-use email challenges. Keep credentials and plaintext codes out of logs."""
import hmac
import os
import secrets
import time

import httpx
from fastapi import HTTPException

from .config import file_settings

LIFETIME = 300
COOLDOWN = 60
TRIES = 5


def secret():
    value = os.getenv("ROOMLY_OTP_SECRET") or file_settings().get("ROOMLY_OTP_SECRET", "")
    if len(value) < 32:
        raise HTTPException(503, "Email verification is not configured.")
    return value.encode()


def fingerprint(email, purpose, code):
    return hmac.digest(secret(), f"{purpose}:{email}:{code}".encode(), "sha256").hex()


def send(email, purpose, code):
    config = {**file_settings(), **os.environ}
    key = config.get("BREVO_API_KEY")
    sender = config.get("BREVO_SENDER_EMAIL")
    if not key or not sender:
        raise HTTPException(503, "Email verification is not configured.")
    action = "Create your Roomly account" if purpose == "signup" else "Reset your Roomly password"
    body = {
        "sender": {"name": config.get("BREVO_SENDER_NAME") or "Roomly", "email": sender},
        "to": [{"email": email}],
        "subject": action,
        "textContent": f"{action}\n\nYour code is {code}. It expires in 5 minutes. "
                       "Never share it. If you did not request it, ignore this email.",
        "htmlContent": f"""<div style="font:16px Arial;color:#35272a;max-width:480px;margin:auto">
            <h2 style="color:#802740">Roomly</h2><h1 style="font-size:22px">{action}</h1>
            <p>Enter this code in Roomly within 5 minutes.</p>
            <p style="letter-spacing:6px;font-size:32px;background:#faf3ef;padding:20px">{code}</p>
            <p>Never share this code. If you didn't request it, ignore this email.</p></div>""",
    }
    try:
        response = httpx.post("https://api.brevo.com/v3/smtp/email", json=body,
                              headers={"api-key": key}, timeout=10)
        response.raise_for_status()
    except httpx.HTTPError:
        raise HTTPException(503, "Could not send the email. Please try again later.") from None


def issue(database, email, purpose):
    now = int(time.time())
    code = f"{secrets.randbelow(1000000):06d}"
    digest = fingerprint(email, purpose, code)
    with database(True) as db:
        db.execute("DELETE FROM email_codes WHERE issued<=?", (now-LIFETIME,))
        row = db.execute("SELECT issued FROM email_codes WHERE email=? AND purpose=?",
                         (email, purpose)).fetchone()
        if row and now-row[0] < COOLDOWN:
            raise HTTPException(429, "Please wait before requesting another code.",
                                headers={"Retry-After": str(COOLDOWN-now+row[0])})
        exists = db.execute("SELECT 1 FROM users WHERE email=?", (email,)).fetchone()
        eligible = bool(exists) == (purpose == "reset")
        db.execute("INSERT OR REPLACE INTO email_codes VALUES(?,?,?,?,0)",
                   (email, purpose, digest if eligible else "", now))
    if eligible:
        try:
            send(email, purpose, code)
        except HTTPException:
            with database(True) as db:
                db.execute("DELETE FROM email_codes WHERE email=? AND purpose=? AND digest=?",
                           (email, purpose, digest))
            raise


def consume(db, email, purpose, code):
    """Caller commits failed attempts too, and changes credentials in this transaction."""
    pair = (email, purpose)
    row = db.execute("SELECT * FROM email_codes WHERE email=? AND purpose=?", pair).fetchone()
    if not row or row["issued"] + LIFETIME <= time.time() or row["attempts"] >= TRIES:
        return False
    if not hmac.compare_digest(row["digest"], fingerprint(email, purpose, code)):
        db.execute("UPDATE email_codes SET attempts=attempts+1 WHERE email=? AND purpose=?", pair)
        return False
    db.execute("DELETE FROM email_codes WHERE email=?", (email,))
    return True
