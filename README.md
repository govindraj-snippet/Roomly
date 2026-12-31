# Roomly production layout

FastAPI serves the unchanged frontend and API on the same origin. Run commands from this directory. The original app can keep running during tests. Only one server can bind port 8000 at a time.

## Run locally

Use Python 3.11 or newer in a virtual environment.

```sh
python3 -m pip install -r backend/requirements.txt
python3 -m uvicorn backend.server:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000. The new instance starts empty. It stores accounts and messages in var/roomly.sqlite3 unless ROOMLY_DB specifies another path. Keep database files outside frontend/.

## Verify

```sh
python3 -m pip install httpx
python3 -m unittest discover -s tests
sh tests/test-browser.sh
```

Tests use temporary databases. Browser tests require Chrome, Node 22+, curl and port 8197.

## Single-host deployment

Run `docker compose up -d --build` with Docker Compose v2. SQLite persists in the roomly-data volume. Back up the database using SQLite backup tools and test restoration before upgrades.

Before public access, configure a reverse proxy with HTTPS and request limits, including login throttling. Set ROOMLY_SECURE_COOKIE=1 and ROOMLY_HOSTS=localhost,127.0.0.1,your.actual.hostname in .env and recreate the container. Keep the loopback host for health checks. Review account recovery, moderation, location privacy and capacity before launch.

## Location data

See frontend/assets/areas-source.txt for OpenStreetMap attribution.
The local index uses [GeoNames India postal data](https://download.geonames.org/export/zip/IN.zip) © GeoNames, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), converted and grouped by postal labels and selected PIN prefixes. Rebuild with `python scripts/build_places.py IN.zip` and restart. Search by PIN to find areas outside a city label. Postal labels do not always follow municipal boundaries. Coordinates can represent an entire postal zone. Manual entry and optional GPS are available.
