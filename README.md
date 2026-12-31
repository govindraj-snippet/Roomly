# Roomly production layout

FastAPI serves the unchanged frontend and API on the same origin. Run commands from this directory. The original app can keep running during tests. Only one server can bind port 8000 at a time.

## Run locally

Use Python 3.11 or newer in a virtual environment.

```sh
python3 -m pip install -r backend/requirements.txt
python3 -m uvicorn backend.server:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000. The new instance starts empty. It stores accounts and messages in var/roomly.sqlite3 unless ROOMLY_DB specifies another path. Keep database files outside frontend/.

## Brevo signup and password recovery

In the project root create an ignored `.env` file. Set BREVO_API_KEY to a
Brevo transactional API key, BREVO_SENDER_EMAIL to the verified sender address,
and BREVO_SENDER_NAME to Roomly. Set ROOMLY_OTP_SECRET once using a random
secret (generate with `python -c "import secrets; print(secrets.token_hex(32))"`).
Keep all four settings on the server. Mail settings are read for each delivery. Restart for other settings. Leave production
settings out of the local file. Use separate secrets in production.

Sign up and Forgot password send a six-digit code, valid for five minutes
with five guesses and a 60-second resend cooldown. Resending replaces the
previous code. Resetting the password revokes existing sessions. Existing
users continue to log in with a password only. Tests mock delivery.

## Verify

```sh
python3 -m pip install -r backend/requirements-test.txt
python3 -m unittest discover -s tests
sh tests/test-browser.sh
```

Tests use temporary databases. Browser tests require Chrome, Node 22+, curl and port 8197.

## Single VM without Docker

Local development works without any environment variables. The application reads
process variables at startup. It also loads the root .env without overriding existing variables.
For a production VM, use .env.example as a template for a systemd EnvironmentFile
outside the checkout. Replace the example hostname and create the database
directory on persistent storage, writable only by the service account.

| Variable | Development default | Production |
| --- | --- | --- |
| ROOMLY_ENV | development | production |
| ROOMLY_DB | var/roomly.sqlite3 | Required absolute path outside frontend |
| ROOMLY_HOSTS | localhost,127.0.0.1,testserver | Explicit comma-separated names without ports, including the health probe host |
| ROOMLY_SECURE_COOKIE | 0 (also secure on HTTPS) | 1 |
| ROOMLY_AUTH_PER_MINUTE | 10 | Login and signup combined per IP |
| ROOMLY_API_PER_MINUTE | 180 | All API requests per IP, including auth |

Run from the checkout with the virtual environment activated and production
variables exported. Use one worker behind a local HTTPS reverse proxy.

```sh
python -m uvicorn backend.server:app --host 127.0.0.1 --port 8000 --workers 1 --proxy-headers --forwarded-allow-ips=127.0.0.1 --no-access-log
curl -fsS http://127.0.0.1:8000/healthz
```

Terminate TLS at the proxy, redirect HTTP to HTTPS, preserve Host, overwrite
X-Forwarded-For with the client IP and set X-Forwarded-Proto. Limit request sizes
and traffic there too. Keep port 8000 private. Production sets HSTS, forces
secure cookies and disables API documentation. The in-memory limits reset on
restart and are independent per worker. Use shared limits before scaling out.
A 429 response includes Retry-After in seconds.

GET /healthz returns 200 when the users table can be read and 503 on database
errors. Request logs go to stderr as JSON with a request ID, route template,
status and elapsed milliseconds. Match the X-Request-ID response header to the
log. Disable separate access logs that capture raw URLs or query strings.

### Database upgrades

Before upgrading, stop writes and take a verified SQLite backup including any
pending WAL changes using the SQLite backup API. Keep a copy off the VM.
Startup automatically applies pending migrations from backend/migrations.py.
Existing unversioned Roomly databases start at version zero. SQLite user_version
records successful upgrades. Append migrations in order, one complete statement
per line or across multiple lines. A failed migration rolls back and prevents
startup. For a downgrade, stop the service, restore the matching backup to a
fresh path and restart the previous release with ROOMLY_DB pointing to it.

### Optional Compose deployment

Compose uses its own persistent volume and reads .env for substitutions.
Set ROOMLY_ENV=production, ROOMLY_SECURE_COOKIE=1 and ROOMLY_HOSTS explicitly
for production. Keep the same proxy and backup precautions. Run
`docker compose up -d --build` to start.

## Location data

See frontend/assets/areas-source.txt for OpenStreetMap attribution.
The local index uses [GeoNames India postal data](https://download.geonames.org/export/zip/IN.zip) © GeoNames, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), converted and grouped by postal labels and selected PIN prefixes. Rebuild with `python scripts/build_places.py IN.zip` and restart. Search by PIN to find areas outside a city label. Postal labels do not always follow municipal boundaries. Coordinates can represent an entire postal zone. Manual entry and optional GPS are available.
