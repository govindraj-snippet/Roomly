"""Roomly local application. Run with uvicorn backend.server:app."""
import hashlib
import hmac
import json
import logging
import re
import secrets
import sqlite3
import time
from contextlib import closing, contextmanager
from pathlib import Path
from threading import BoundedSemaphore
from typing import Literal

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ConfigDict, field_validator
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import places, otp
from .config import load_settings
from .limits import RateLimiter
from .migrations import migrate

ROOT = Path(__file__).resolve().parents[1] / "frontend"
settings = load_settings()
DB = settings.database
migrate(DB)
limiter = RateLimiter()
hash_slots = BoundedSemaphore(2)
logger = logging.getLogger("roomly.requests")
if not logger.handlers:
    logger.addHandler(logging.StreamHandler())
logger.setLevel(logging.INFO)
logger.propagate = False
app = FastAPI(title="Roomly", openapi_url=None if settings.production else "/openapi.json")
app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.hosts)
app.mount("/assets", StaticFiles(directory=ROOT / "assets"))

@contextmanager
def database(write=False):
    db = sqlite3.connect(DB, timeout=10)
    db.row_factory = sqlite3.Row
    try:
        with db:
            db.execute("BEGIN IMMEDIATE" if write else "BEGIN")
            yield db
    finally:
        db.close()

@app.exception_handler(RequestValidationError)
async def validation_error(request, exc):
    # Default validation responses can echo credentials.
    return JSONResponse({"detail": "Check your entries and try again."}, status_code=422)


def reject(request):
    if request.method == "POST" and request.headers.get("x-roomly") != "1":
        return JSONResponse({"detail": "Forbidden"}, status_code=403)
    if request.url.path.startswith("/api/"):
        ip = request.client.host if request.client else "unknown"
        delay = limiter.retry_after(("api", ip), settings.api_limit)
        if not delay and request.url.path.startswith("/api/auth/"):
            delay = limiter.retry_after(("auth", ip), settings.auth_limit)
        if delay:
            return JSONResponse({"detail": "Too many requests. Try again shortly."},
                                status_code=429, headers={"Retry-After": str(delay)})


@app.middleware("http")
async def headers(request: Request, call_next):
    started = time.monotonic()
    request_id = secrets.token_hex(12)
    event = {}
    try:
        response = reject(request) or await call_next(request)
    except Exception as exc:
        event["error_type"] = type(exc).__name__
        response = JSONResponse({"detail": "Internal server error"}, status_code=500)
    route = getattr(request.scope.get("route"), "path", "unmatched")
    status = response.status_code
    logger.info(json.dumps(dict(event, severity="ERROR" if status >= 500 else "INFO",
        request_id=request_id, method=request.method, route=route, status=status,
        duration_ms=round((time.monotonic()-started)*1000, 2))))
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    if settings.production:
        response.headers["Strict-Transport-Security"] = "max-age=31536000"
    response.headers["Cache-Control"] = "no-store"
    response.headers["Content-Security-Policy"] = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'"
    return response

@app.get("/healthz")
def health():
    try:
        with closing(sqlite3.connect(DB.as_uri() + "?mode=ro", uri=True, timeout=1)) as db:
            db.execute("SELECT id FROM users LIMIT 1").fetchone()
    except sqlite3.Error:
        return JSONResponse({"status": "unavailable"}, status_code=503)
    return {"status": "ok"}


class Email(BaseModel):
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

class CodeRequest(Email):
    purpose: Literal["signup", "reset"]


class Credentials(Email):
    code: str | None = Field(default=None, pattern=r"^[0-9]{6}$")
    password: str = Field(min_length=10, max_length=128)

def digest(password, salt):
    return hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=32768, r=8, p=3, maxmem=67108864).hex()

def token(request):
    return hashlib.sha256(request.cookies.get("roomly","").encode()).hexdigest()

def account(db, request, complete=True):
    row = db.execute("SELECT users.* FROM users JOIN sessions ON uid=id WHERE token=? AND expires>?",
                     (token(request),time.time())).fetchone()
    if not row:
        raise HTTPException(401,"Please log in again.")
    if request.headers.get("x-account",str(row["id"])) != str(row["id"]):
        raise HTTPException(401,"Account changed. Please reload.")
    if complete and not row["profile"]:
        raise HTTPException(403,"Complete your profile first.")
    return row

@app.post("/api/auth/code")
def request_code(body: CodeRequest):
    otp.issue(database, body.email.lower(), body.purpose)
    return {"cooldown": otp.COOLDOWN}


@app.post("/api/auth/{mode}")
def auth(mode: Literal["signup","login","reset"], body: Credentials, response: Response, request: Request):
    email = body.email.lower()
    if mode != "login" and not body.code:
        raise HTTPException(422, "Enter the six-digit email code.")
    with database() as db:
        user = db.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
    salt = user["password"].split(":")[0] if mode == "login" and user else secrets.token_hex(16)
    if not hash_slots.acquire(blocking=False):
        raise HTTPException(503, "Please try again shortly.", headers={"Retry-After": "2"})
    try:
        password = salt + ":" + digest(body.password,salt)
    finally:
        hash_slots.release()
    if mode == "login" and (not user or not hmac.compare_digest(password,user["password"])):
        raise HTTPException(401,"Incorrect email or password.")
    key = secrets.token_urlsafe(32)
    with database(True) as db:
        if mode == "login":
            uid = user["id"]
            if not db.execute("SELECT 1 FROM users WHERE id=? AND password=?", (uid,password)).fetchone():
                raise HTTPException(401, "Please log in again.")
        elif not otp.consume(db, email, mode, body.code):
            # Returning a response commits the failed-attempt counter.
            return JSONResponse({"detail": "Invalid or expired code. Request a new code if needed."},
                                status_code=400)
        elif mode == "reset":
            db.execute("UPDATE users SET password=? WHERE email=?", (password,email))
            db.execute("DELETE FROM sessions WHERE uid=(SELECT id FROM users WHERE email=?)", (email,))
            return {"reset": True}
        else:
            uid = db.execute("INSERT INTO users(email,password) VALUES(?,?)",(email,password)).lastrowid
        db.execute("DELETE FROM sessions WHERE expires<=? OR token=?", (time.time(),token(request)))
        db.execute("INSERT INTO sessions VALUES(?,?,?)",(hashlib.sha256(key.encode()).hexdigest(),uid,time.time()+604800))
    response.set_cookie("roomly",key,httponly=True,samesite="strict",max_age=604800,secure=settings.secure_cookie or request.url.scheme=="https")
    return {"id":uid}

@app.post("/api/logout")
def logout(request: Request,response: Response):
    with database(True) as db:
        db.execute("DELETE FROM sessions WHERE token=?", (token(request),))
    response.delete_cookie("roomly")

class Preferences(BaseModel):
    region: str = ""

    @field_validator("region")
    @classmethod
    def valid_region(cls,value):
        if value and value not in places.regions:
            raise ValueError("Choose an Indian state or union territory")
        return value

    city: str = Field(min_length=2,max_length=60,pattern=r"^\p{L}[\p{L}\p{M} .’'-]*$")

    @field_validator("city")
    @classmethod
    def clean_city(cls,value):
        name=places.city_name(value)
        if len(name)<2 or name.casefold()=="all cities":
            raise ValueError("Enter a city or town")
        return name
    min: int = Field(ge=3000,le=100000)
    max: int = Field(ge=3000,le=100000)
    room: Literal["Any room type","Private room","Shared room"]
    sleep: Literal["Early bird","Night owl","Flexible"]
    smoke: Literal["Smoke-free","No preference"]
    clean: Literal["Very tidy","Balanced","Flexible"]

from .matching import CONTACT, GENDERS, Lifestyle, OPTIONS, WEIGHTS, public_profile

class Profile(Lifestyle):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=1,max_length=30,pattern=r"^\p{L}[\p{L}\p{M}’'-]*$")
    area: str = Field(min_length=1,max_length=60)
    bio: str = Field(min_length=3,max_length=500)
    ask: str = Field(min_length=3,max_length=180)
    diet: Literal["Vegetarian","Non-vegetarian","Vegan","No preference"]
    smoking: Literal["Non-smoker","Occasional smoker","Smoker"]
    tidy: int = Field(ge=1,le=5)
    palette: int = Field(ge=0,le=5)
    pref: Preferences

@app.post("/api/profile")
def profile(body: Profile,request: Request):
    if any(CONTACT.search(t) for t in (body.name,body.area,body.bio,body.ask)):
        raise HTTPException(422,"Remove social handles, links and phone numbers from your profile.")
    city=places.key(body.pref.city)
    if body.pref.region and city in places.city_regions and body.pref.region not in places.city_regions[city]:
        raise HTTPException(422,"Choose a city in the selected state or union territory.")
    if not body.pref.region:
        body.pref.region=places.state_for(body.pref.city)
    if body.pref.min>body.pref.max:
        raise HTTPException(422,"Check your rent range.")
    with database(True) as db:
        uid = account(db,request,False)["id"]
        db.execute("UPDATE users SET profile=? WHERE id=?",(body.model_dump_json(),uid))

PAIR = "(sender=? AND receiver=?) OR (sender=? AND receiver=?)"
class Action(BaseModel):
    peer: int = Field(default=0,ge=0,lt=2**63)
    value: str = Field(default="",max_length=300)

@app.post("/api/action/{kind}")
def action(kind: str,body: Action,request: Request):
    with database(True) as db:
        u = account(db,request)["id"]
        p,v = body.peer,body.value.strip()
        if kind in ("alerts","visible"):
            db.execute(f"UPDATE users SET {kind}=? WHERE id=?",(v=="true",u))
            return
        pair = (u,p,p,u)
        peer = db.execute("SELECT visible FROM users WHERE id=? AND profile IS NOT NULL",(p,)).fetchone()
        if not peer or p==u:
            raise HTTPException(404,"Profile unavailable.")
        def mark(label,enable):
            if enable:
                db.execute("INSERT OR IGNORE INTO marks VALUES(?,?,?)",(u,p,label))
            else:
                db.execute("DELETE FROM marks WHERE uid=? AND peer=? AND kind=?",(u,p,label))
        if kind=="unblock":
            return mark("blocked",False)
        blocked = db.execute("SELECT 1 FROM marks WHERE kind='blocked' AND ((uid=? AND peer=?) OR (uid=? AND peer=?))",pair).fetchone()
        link = db.execute("SELECT * FROM links WHERE "+PAIR,pair).fetchone()
        if blocked or (not peer["visible"] and not link):
            raise HTTPException(403,"Profile unavailable.")
        status = link["status"] if link else None
        incoming = link and link["receiver"]==u
        if kind in ("save","unsave"):
            mark("saved",kind=="save")
        elif kind in ("pass","restore") and not link:
            mark("hidden",kind=="pass")
            mark("saved",kind=="restore" and v=="true")
        elif kind=="request" and not link:
            db.execute("INSERT INTO links VALUES(?,?,'pending')",(u,p))
            db.execute("DELETE FROM marks WHERE uid=? AND peer=? AND kind='hidden'",(p,u))
        elif kind in ("accept","decline") and incoming and status=="pending":
            db.execute("UPDATE links SET status=? WHERE sender=? AND receiver=?",("connected" if kind=="accept" else "declined",p,u))
            if kind=="decline":
                mark("hidden",True)
                mark("saved",False)
        elif kind=="undo-decline" and incoming and status=="declined":
            db.execute("UPDATE links SET status='pending' WHERE sender=? AND receiver=?",(p,u))
            mark("hidden",False)
            mark("saved",v=="true")
        elif kind=="block" or (kind=="withdraw" and status=="pending" and not incoming) or (kind=="close" and status=="connected"):
            db.execute("DELETE FROM links WHERE "+PAIR,pair)
            db.execute("DELETE FROM messages WHERE "+PAIR,pair)
            if kind=="block":
                db.execute("DELETE FROM marks WHERE (uid=? AND peer=?) OR (uid=? AND peer=?)",pair)
                mark("blocked",True)
        elif kind=="message" and status=="connected" and v:
            if re.search(r"@|(?:\d[\s-]*){7,}|https?://",v,re.I):
                raise HTTPException(422,"Keep contact details and links out of chat.")
            db.execute("INSERT INTO messages(sender,receiver,body) VALUES(?,?,?)",(u,p,v))
        elif kind=="report" and v in ("Misleading profile","Unwanted contact","Suspected scam","Other concern"):
            db.execute("INSERT OR REPLACE INTO reports(uid,peer,reason) VALUES(?,?,?)",(u,p,v))
        else:
            raise HTTPException(409,"This action is no longer available. Refresh and try again.")

@app.get("/api/locations")
def location_directory():
    return places.directory()

@app.get("/api/cities")
def city_suggestions(q: str):
    return places.city_choices(q[:60])

@app.get("/api/city-name")
def canonical_city(q: str):
    return places.city_name(q[:60])

@app.get("/api/areas")
def postal_areas(city: str, pin: str="",region: str=""):
    if region:
        rows=places.regions.get(region,{}).get(places.key(places.city_name(city)),[])
        return [row for row in rows if row[3][0]==pin] if pin else rows
    if pin:
        return places.by_pin.get(pin,[])
    return places.by_city.get(places.key(places.city_name(city)),[])

@app.get("/api/state")
def state(request: Request):
    with database() as db:
        me = account(db,request,False)
        u = me["id"]
        out = dict(id=u,options=OPTIONS,genders=GENDERS,priorities=WEIGHTS,profile=json.loads(me["profile"] or "null"),alerts=bool(me["alerts"]),
                   profileVisible=bool(me["visible"]),people=[],messages={},saved=[],hidden=[],
                   blocked=[],sent=[],requests=[],connected=[])
        if not me["profile"]:
            return out
        out["profile"]["name"]=out["profile"]["name"].split()[0]
        places.fill_region(out["profile"])
        distances = []
        excluded = set()
        related = set()
        for row in db.execute("SELECT * FROM marks WHERE uid=? OR (peer=? AND kind='blocked')",(u,u)):
            if row["uid"]!=u:
                excluded.add(row["uid"])
            else:
                out[row["kind"]].append(str(row["peer"]))
        for a,b,status in db.execute("SELECT * FROM links WHERE sender=? OR receiver=?",(u,u)):
            other = b if a==u else a
            if status=="declined":
                if a==u:
                    excluded.add(other)
                continue
            related.add(other)
            out["connected" if status=="connected" else "sent" if a==u else "requests"].append(str(other))
        for i,data,visible in db.execute("SELECT id,profile,visible FROM users WHERE id!=? AND profile IS NOT NULL",(u,)):
            if str(i) in out["blocked"]:
                out["people"].append(dict(id=str(i),name="Blocked member #"+str(i)))
                continue
            if i in excluded or not (visible or i in related):
                continue
            person = json.loads(data)
            places.fill_region(person)
            public,km = public_profile(out["profile"],person,i)
            out["people"].append(public)
            if km is not None:
                distances.append((km,i,public))
        for index,(_,_,public) in enumerate(sorted(distances)):
            public["nearbyRank"]=index
        available = {p["id"] for p in out["people"]}
        out["saved"] = [i for i in out["saved"] if i in available]
        for row in db.execute("SELECT * FROM messages WHERE sender=? OR receiver=? ORDER BY id",(u,u)):
            mine = row["sender"]==u
            key = str(row["receiver"] if mine else row["sender"])
            out["messages"].setdefault(key,[]).append(dict(mine=mine,text=row["body"],time=row["created"]+"Z"))
        return out

@app.get("/")
def index():
    return FileResponse(ROOT/"index.html")

@app.get("/{file}")
def static(file: str):
    if file not in {"styles.css","hybrid.css","refresh.css","account.css","app.js","account.js"}:
        raise HTTPException(404)
    return FileResponse(ROOT/file)
