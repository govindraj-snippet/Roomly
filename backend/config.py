import os
import re
from dataclasses import dataclass
from pathlib import Path

from dotenv import dotenv_values

BASE = Path(__file__).resolve().parents[1]


def file_settings():
    return {k: v for k, v in dotenv_values(BASE / ".env", interpolate=False).items()
            if v is not None}


@dataclass(frozen=True)
class Settings:
    production: bool
    database: Path
    hosts: tuple[str, ...]
    secure_cookie: bool
    auth_limit: int
    api_limit: int


def load_settings(env=None):
    if env is None:
        env = {**file_settings(), **os.environ}
    mode = env.get("ROOMLY_ENV", "development")
    if mode not in ("development", "production"):
        raise ValueError("Invalid ROOMLY_ENV")
    prod = mode == "production"
    default = "" if prod else "localhost,127.0.0.1,testserver"
    hosts = tuple(h.strip().lower() for h in env.get("ROOMLY_HOSTS", default).split(","))
    if any(not re.fullmatch(r"[a-z0-9][a-z0-9.-]*", h) for h in hosts):
        raise ValueError("Set ROOMLY_HOSTS to explicit hostnames without ports")
    cookie = env.get("ROOMLY_SECURE_COOKIE", "1" if prod else "0")
    if cookie not in ("0", "1") or (prod and cookie != "1"):
        raise ValueError("Production requires ROOMLY_SECURE_COOKIE=1")
    db = Path(env.get("ROOMLY_DB", BASE / "var" / "roomly.sqlite3"))
    if prod and ("ROOMLY_DB" not in env or not db.is_absolute()):
        raise ValueError("Set ROOMLY_DB to an absolute persistent path")
    db = db.resolve()
    if db.is_relative_to((BASE / "frontend").resolve()):
        raise ValueError("Keep ROOMLY_DB outside frontend")
    auth = int(env.get("ROOMLY_AUTH_PER_MINUTE", "10"))
    api = int(env.get("ROOMLY_API_PER_MINUTE", "180"))
    if min(auth, api) < 1:
        raise ValueError("Rate limits must be positive")
    return Settings(prod, db, hosts, cookie == "1", auth, api)
