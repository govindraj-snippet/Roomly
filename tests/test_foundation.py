import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

from backend import migrations
from backend.config import load_settings
from backend.limits import RateLimiter


class Foundation(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "test.sqlite3"
        self.prod = dict(ROOMLY_ENV="production", ROOMLY_HOSTS="example.org",
                         ROOMLY_DB=str(self.path), ROOMLY_SECURE_COOKIE="1",
                         ROOMLY_AUTH_PER_MINUTE="2", ROOMLY_API_PER_MINUTE="20")

    def test_brevo_delivery(self):
        from backend import otp
        import httpx
        from fastapi import HTTPException
        with patch.dict(os.environ, BREVO_API_KEY="test-key", BREVO_SENDER_EMAIL="test@example.org"), patch.object(otp.httpx, "post") as post:
            otp.send("user@example.org", "signup", "002345")
            self.assertEqual(post.call_args.kwargs["headers"]["api-key"], "test-key")
            message = post.call_args.kwargs["json"]
            self.assertIn("002345", message["textContent"])
            self.assertEqual(message["to"], [{"email": "user@example.org"}])
            post.side_effect = httpx.TimeoutException("timeout")
            with self.assertRaises(HTTPException) as error:
                otp.send("user@example.org", "reset", "002345")
            self.assertEqual(error.exception.status_code, 503)

    def test_settings(self):
        self.assertFalse(load_settings({}).secure_cookie)
        self.assertTrue(load_settings(self.prod).secure_cookie)
        for overrides in [dict(ROOMLY_ENV="prod"), dict(ROOMLY_HOSTS="*"),
                          dict(ROOMLY_HOSTS=""), dict(ROOMLY_SECURE_COOKIE="0"),
                          dict(ROOMLY_DB="relative"), dict(ROOMLY_AUTH_PER_MINUTE="0")]:
            with self.assertRaises(ValueError):
                load_settings({**self.prod, **overrides})

    def test_upgrade_preserves_legacy_records(self):
        with closing(sqlite3.connect(self.path)) as db:
            db.executescript(migrations.MIGRATIONS[0])
            db.execute("INSERT INTO users(email,password) VALUES('old','hash')")
            db.commit()
        migrations.migrate(self.path)
        migrations.migrate(self.path)
        with closing(sqlite3.connect(self.path)) as db:
            self.assertEqual(db.execute("SELECT email FROM users").fetchall(), [("old",)])
            self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0],
                             len(migrations.MIGRATIONS))

    def test_failed_upgrade_rolls_back(self):
        with patch.object(migrations, "MIGRATIONS", ("CREATE TABLE example(id);", "INVALID;")):
            with self.assertRaises(sqlite3.Error):
                migrations.migrate(self.path)
        with closing(sqlite3.connect(self.path)) as db:
            self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0], 0)
            self.assertFalse(db.execute("PRAGMA table_info(example)").fetchall())
            db.execute("PRAGMA user_version=9999")
        with self.assertRaises(RuntimeError):
            migrations.migrate(self.path)

    def test_limits_expire(self):
        limiter = RateLimiter(capacity=2)
        with patch("backend.limits.monotonic", side_effect=[0, 1, 2, 3, 60]):
            self.assertEqual(limiter.retry_after("a", 1), 0)
            self.assertEqual(limiter.retry_after("a", 1), 59)
            self.assertEqual(limiter.retry_after("b", 1), 0)
            self.assertGreater(limiter.retry_after("c", 1), 0)
            self.assertEqual(limiter.retry_after("a", 1), 0)

    def test_production(self):
        # Isolate import-time configuration from the development workflow tests.
        result = subprocess.run([sys.executable, "-c", """
from fastapi.testclient import TestClient
from backend import server
from unittest.mock import patch
import os
os.environ['ROOMLY_OTP_SECRET'] = "t"*32
c = TestClient(server.app, base_url='https://example.org')
assert c.get('/docs').status_code == 404
assert c.get('/', headers={'host':'bad.example'}).status_code == 400
health = c.get('/healthz?private=secret-value')
assert health.json() == {'status':'ok'}
assert 'strict-transport-security' in health.headers
print(health.headers['x-request-id'])
assert c.post('/api/auth/signup').status_code == 403
c.headers['x-roomly']='1'
bad = c.post('/api/auth/login',json={'password':'private'})
assert bad.status_code == 422 and 'private' not in bad.text
data = dict(email='demo@example.org',password='secret-value')
with patch.object(server.otp,'send') as mail:
    server.otp.issue(server.database,data['email'],'signup')
    r = c.post('/api/auth/signup',json=dict(**data,code=mail.call_args.args[2]))
assert r.status_code == 200 and 'Secure' in r.headers['set-cookie']
assert c.get('/api/state').status_code == 200
r = c.post('/api/auth/login',json=data)
assert r.status_code == 429 and int(r.headers['retry-after']) > 0
server.DB = server.DB.with_name('missing.sqlite3')
assert c.get('/healthz').status_code == 503
assert not server.DB.exists()
"""], capture_output=True, text=True, env={**os.environ, **self.prod}, timeout=60)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertNotIn("secret-value", result.stderr)
        self.assertNotIn("demo@example.org", result.stderr)
        events = [json.loads(line) for line in result.stderr.splitlines() if line.startswith("{")]
        self.assertTrue(any(row["request_id"] == result.stdout.strip() and
                            row["route"] == "/healthz" for row in events))
