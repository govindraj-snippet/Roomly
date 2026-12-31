"""Offline city and postal lookup. Data © GeoNames, CC BY 4.0."""
import gzip
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1] / "data"
ALIASES={"bangalore":"Bengaluru","bombay":"Mumbai","calcutta":"Kolkata","madras":"Chennai",
         "gurgaon":"Gurugram","new delhi":"Delhi","mysore":"Mysuru","pondicherry":"Puducherry",
         "vizag":"Visakhapatnam","cochin":"Kochi","trivandrum":"Thiruvananthapuram",
         "mangalore":"Mangaluru","allahabad":"Prayagraj","baroda":"Vadodara"}
def canonical(city):
    label=" ".join(city.split())
    return ALIASES.get(label.casefold(),label.title() if label.islower() or label.isupper() else label)

def key(s):
    return re.sub(r"[\s.\-]","",s.casefold())

# Keep postal rows separated when different states share a city name.
regions=defaultdict(dict)
city_regions=defaultdict(set)
REGION_NAMES={"Pondicherry":"Puducherry","Andaman & Nicobar Islands":"Andaman and Nicobar Islands",
              "Jammu & Kashmir":"Jammu and Kashmir"}
# Common city names whose post offices are catalogued under a district or taluk.
EXTRA={
    "Goa":{"Panaji":"403001","Margao":"40360","Mapusa":"40350","Vasco da Gama":"40380"},
    "Lakshadweep":{"Kavaratti":"682555"},
    "Dadra and Nagar Haveli and Daman and Diu":{"Silvassa":"39623"},
    "Ladakh":{"Kargil":"19410"},
    "Odisha":{"Rourkela":"769"},
    "Kerala":{"Kochi":"682","Kozhikode":"673"},
    "Karnataka":{"Hubballi":"580","Belagavi":"590"},
    "Maharashtra":{"Pimpri-Chinchwad":"4110"},
    "Andhra Pradesh":{"Tirupati":"51750","Vijayawada":"520"},
    "West Bengal":{"Siliguri":"734"},
    "Tamil Nadu":{"Hosur":"635"},
    "Bihar":{"Patna":"800"}
}
cities={}
by_city=defaultdict(list)
by_pin=defaultdict(list)
def load():
    with gzip.open(ROOT/"postal.json.gz","rt",encoding="utf8") as f:
        for name,pin,state,labels,lat,lon in json.load(f):
            state=REGION_NAMES.get(state,state)
            if state=="Jammu and Kashmir" and pin.startswith("194"):
                state="Ladakh"
            if state=="Lakshadweep":
                labels=[x for x in labels if x not in ("Kochi","Kavaratti HO")]
            labels.extend(city for city,prefix in EXTRA.get(state,{}).items() if pin.startswith(prefix))
            row=(name,lat,lon,[pin],pin+" · "+state)
            by_pin[pin].append(row)
            for label in set(map(canonical,labels)):
                if not 2<=len(label)<=60 or not all(c.isalpha() or c in " .-'" for c in label):continue
                k=key(label)
                cities.setdefault(k,label)
                by_city[k].append(row)
                regions[state].setdefault(k,[]).append(row)
                city_regions[k].add(state)
load()

def city_name(value):
    name=canonical(value)
    return cities.get(key(name),name)

def city_choices(q):
    query=key(q)
    if not query:return []
    labels=[alias.title() for alias in ALIASES if key(alias).startswith(query)]
    labels.extend(city for k,city in cities.items() if k.startswith(query))
    return sorted(set(labels),key=lambda x:(key(x)!=query,-len(by_city.get(key(city_name(x)),[])),x))[:20]

def state_for(city):
    states=city_regions.get(key(city),set())
    if len(states)==1:
        return next(iter(states))
    return ""

def directory():
    return {state:sorted((cities[k] for k in rows),key=str.casefold)
            for state,rows in sorted(regions.items())}

def fill_region(profile):
    pref=profile["pref"]
    if not pref.get("region"):
        pref["region"]=state_for(pref["city"])
