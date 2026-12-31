"""python build_places.py IN.zip (GeoNames postal export, not the full dump)."""
from pathlib import Path
import gzip
import json
import sys
import zipfile

# Additional search labels for postal districts that span multiple towns.
prefixes = {
    "110":"Delhi","400":"Mumbai","500":"Hyderabad","560":"Bengaluru","600":"Chennai",
    "700":"Kolkata","411":"Pune","781":"Guwahati","682":"Kochi","695":"Thiruvananthapuram",
    "751":"Bhubaneswar","160":"Chandigarh","530":"Visakhapatnam","20130":"Noida",
    "20131":"Greater Noida","122":"Gurugram","421":"Thane","570":"Mysuru","575":"Mangaluru",
    "4007":"Navi Mumbai","605":"Puducherry","390":"Vadodara","43100":"Chhatrapati Sambhajinagar",
    "492":"Raipur","834":"Ranchi","248":"Dehradun","403":"Goa","194":"Ladakh"
}
rows=[]
with zipfile.ZipFile(sys.argv[1]) as z:
    for line in z.read("IN.txt").decode().splitlines():
        r=line.split("\t")
        pin,name,state,district,town=r[1],r[2],r[3],r[5],r[7]
        if len(name)>60 or not name:continue
        keys=[district,town]
        keys.extend(label for start,label in prefixes.items() if pin.startswith(start))
        keys=[x.strip() for x in keys if x.strip().lower() not in ("","na","nil","sadar","n/a","-")]
        lat,lon=(float(r[9]),float(r[10])) if r[9] and r[10] else (None,None)
        rows.append([name,pin,state,keys,lat,lon])
with gzip.open(Path(__file__).resolve().parents[1] / 'data' / 'postal.json.gz','wt',encoding='utf8') as out:
    json.dump(rows,out,ensure_ascii=False,separators=(',',':'))
print(len(rows))
