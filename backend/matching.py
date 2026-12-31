"""Viewer-specific roommate ranking. Coordinates stay on the server."""
from math import asin, cos, radians, sin, sqrt
import re
import unicodedata
from typing import Annotated

from pydantic import BaseModel, Field, model_validator

# Importance from 0 (ignore) to 5 (highest).
WEIGHTS = dict(distance=5, budget=5, city=5, hours=4, sleep=4, smoking=4,
               room=4, tidiness=3, profession=2, workplace=2, diet=2,
               weekends=2, guests=2, gender=4)
GENDERS = ["Woman", "Man", "Non-binary", "Another gender"]
OPTIONS = {
    "profession": ["Technology", "Healthcare", "Education", "Finance", "Creative",
                   "Engineering", "Hospitality", "Business", "Public service", "Student", "Other"],
    "workplace": ["On site", "Remote", "Hybrid", "Variable"],
    "weekends": ["Saturday and Sunday", "Weekdays", "Rotating"],
    "guests": ["Rarely", "Occasionally", "Frequently"],
}
Clock = Annotated[str, Field(pattern=r"^(?:[01]\d|2[0-3]):[0-5]\d$")]
CONTACT = re.compile(r"@|https?://|www\.|\b(?:instagram|insta|snapchat|telegram|whatsapp)\b|(?:\d[ .()-]*){7,}", re.I)

class Lifestyle(BaseModel):
    latitude: float | None = Field(None,ge=-90,le=90)
    longitude: float | None = Field(None,ge=-180,le=180)
    start: Clock | None = None
    end: Clock | None = None
    gender: str = ""
    preferred_gender: str = ""
    profession: str = ""
    workplace: str = ""
    weekends: str = ""
    guests: str = ""
    weights: dict[str,Annotated[int,Field(ge=0,le=5)]] = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_options(self):
        if (self.latitude is None)!=(self.longitude is None):
            raise ValueError("Both coordinates are required")
        if (self.start is None)!=(self.end is None) or self.start and self.start==self.end:
            raise ValueError("Enter a valid shift")
        if any(value and value not in GENDERS for value in (self.gender, self.preferred_gender)):
            raise ValueError("Unknown gender option")
        for field, options in OPTIONS.items():
            if getattr(self,field) not in ["",*options]:
                raise ValueError("Unknown profile option")
        if self.weights.keys()-WEIGHTS.keys() or not any({**WEIGHTS,**self.weights}.values()):
            raise ValueError("Select at least one priority")
        return self

def distance_km(a,b):
    if any(p.get(k) is None for p in (a,b) for k in ("latitude","longitude")):
        return None
    x,y = radians(a["latitude"]),radians(b["latitude"])
    d = radians(a["longitude"]-b["longitude"])
    h = sin((x-y)/2)**2 + cos(x)*cos(y)*sin(d/2)**2
    return 12742 * asin(sqrt(min(1,h)))

def hours_overlap(a,b):
    def minutes(clock):
        return int(clock[:2])*60+int(clock[3:])
    def interval(profile):
        start,end = map(minutes,(profile["start"],profile["end"]))
        return start,end if end>start else end+1440
    x,y = interval(a)
    u,v = interval(b)
    overlap = sum(max(0,min(y,v+i)-max(x,u+i)) for i in (-1440,0,1440))
    return overlap/max(y-x,v-u)

def public_profile(viewer, other, uid):
    a,b = viewer["pref"],other["pref"]
    distance = distance_km(viewer,other)
    factors = dict(city=a["city"]==b["city"] and a.get("region")==b.get("region"),budget=a["min"]<=b["max"] and b["min"]<=a["max"],
                   room=a["room"]==b["room"] or "Any room type" in (a["room"],b["room"]),
                   sleep=a["sleep"]==b["sleep"] or "Flexible" in (a["sleep"],b["sleep"]),
                   smoking=a["smoke"]=="No preference" or other["smoking"]=="Non-smoker",
                   tidiness=other["tidy"]>={"Very tidy":5,"Balanced":3,"Flexible":1}[a["clean"]])
    if viewer["diet"]!="No preference":
        factors["diet"]=viewer["diet"]==other["diet"]
    if viewer.get("preferred_gender"):
        factors["gender"] = viewer["preferred_gender"] == other.get("gender")
    for key in OPTIONS:
        if viewer.get(key) and viewer[key] not in ("Other","Variable","Rotating"):
            factors[key]=viewer[key]==other.get(key)
    if viewer.get("start"):
        factors["hours"]=hours_overlap(viewer,other) if other.get("start") else 0
    band = None
    if viewer.get("latitude") is not None:
        band = next((n for n in [1,3,5,10,20,50] if distance is not None and distance<=n),None)
        if band is None and distance is not None:
            band=51
        factors["distance"]={1:1,3:.9,5:.75,10:.5,20:.25,50:.1,51:0,None:0}[band]
    weights = {**WEIGHTS,**viewer.get("weights",{})}
    total = sum(weights[k] for k in factors)
    score = round(100*sum(weights[k]*v for k,v in factors.items())/total) if total else None
    # Explicit allowlist prevents new private fields from leaking to other accounts.
    person = {k:other.get(k,"") for k in (*OPTIONS,"gender","start","end","palette","diet","area","bio","ask")}
    for key in ("area","bio","ask"):
        person[key]=CONTACT.sub("[private]",person[key])
    first=other["name"].split()[0]
    if not all(unicodedata.category(c)[0] in ("L","M") or c in "-'’" for c in first):
        first="Member"
    person.update(id=str(uid),name=first,first=first,city=b["city"],region=b.get("region",""),min=b["min"],max=b["max"],
                  sleep=b["sleep"],room="Either room type" if b["room"]=="Any room type" else b["room"],
                  clean=other["tidy"],smoke=other["smoking"],band=band,score=score,
                  overlap=round(factors["hours"]*100) if viewer.get("start") and other.get("start") else None)
    return person,distance
