"""Append migrations in order. Version zero includes existing Roomly installs."""
import sqlite3

MIGRATIONS = (
    """
    CREATE TABLE IF NOT EXISTS users(
      id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL,
      profile TEXT, visible INTEGER DEFAULT 1, alerts INTEGER DEFAULT 1);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid INTEGER, expires INTEGER);
    CREATE TABLE IF NOT EXISTS marks(uid INTEGER, peer INTEGER, kind TEXT, PRIMARY KEY(uid,peer,kind));
    CREATE TABLE IF NOT EXISTS links(sender INTEGER, receiver INTEGER, status TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS pair ON links(min(sender,receiver),max(sender,receiver));
    CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,sender INTEGER,receiver INTEGER,
      body TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS reports(uid INTEGER,peer INTEGER,reason TEXT,
      created TEXT DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(uid,peer));
    """,
    """
    CREATE INDEX IF NOT EXISTS messages_sender ON messages(sender,id);
    CREATE INDEX IF NOT EXISTS messages_receiver ON messages(receiver,id);
    CREATE INDEX IF NOT EXISTS marks_peer ON marks(peer,kind);
    CREATE INDEX IF NOT EXISTS links_sender ON links(sender);
    CREATE INDEX IF NOT EXISTS links_receiver ON links(receiver);
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
    """,
    """
    CREATE TABLE email_codes(
        email TEXT NOT NULL, purpose TEXT NOT NULL, digest TEXT NOT NULL,
        issued INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY(email,purpose));
    CREATE INDEX codes_issued ON email_codes(issued);
    """,
)


def migrate(path):
    db = sqlite3.connect(path, timeout=10, isolation_level=None)
    try:
        db.execute("PRAGMA journal_mode=WAL")
        db.execute("BEGIN IMMEDIATE")
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if not 0 <= version <= len(MIGRATIONS):
            raise RuntimeError("Unsupported Roomly database version")
        for number, script in enumerate(MIGRATIONS[version:], version + 1):
            # executescript implicitly commits. Keep all statements in one transaction.
            statement = ""
            for line in script.splitlines(keepends=True):
                statement += line
                if sqlite3.complete_statement(statement):
                    db.execute(statement)
                    statement = ""
            if statement.strip():
                raise ValueError("Incomplete migration")
            db.execute(f"PRAGMA user_version={number}")
        db.commit()
    finally:
        db.close()
