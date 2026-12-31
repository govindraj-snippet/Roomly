#!/bin/sh
set -eu
temp=$(mktemp -d)
export ROOMLY_DB="$temp/test.sqlite3"
export ROOMLY_TEST_MAIL="$temp/mail"
python3 -m uvicorn --app-dir tests browser_server:app --port 8197 --log-level warning &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" || true; rm -f "$temp/mail" "$temp"/test.sqlite3*; rmdir "$temp"' EXIT
for i in $(seq 1 80); do
  kill -0 "$pid"
  if curl -fs http://127.0.0.1:8197/ >/dev/null; then break; fi
  sleep 0.25
done
kill -0 "$pid"
node tests/smoke-test.cjs
