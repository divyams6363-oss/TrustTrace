"""SQLite connection and schema initialization helpers."""

import sqlite3
from pathlib import Path


_REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
_SCHEMA_PATH = _REPOSITORY_ROOT / "database" / "schema.sql"


def connect_database(db_path):
    """Open a configured SQLite connection; the caller must close it."""
    path = Path(db_path)
    if str(path) != ":memory:":
        path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(str(path), timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 10000")
    return connection


def initialize_database(db_path):
    """Create the database tables and indexes if they do not already exist."""
    schema = _SCHEMA_PATH.read_text(encoding="utf-8")
    connection = connect_database(db_path)
    try:
        connection.executescript(schema)
        connection.commit()
    finally:
        connection.close()


def row_to_dict(row):
    """Convert a SQLite row to a plain dictionary, preserving None."""
    return dict(row) if row is not None else None
