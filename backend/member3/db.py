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
        user_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(users)").fetchall()
        }
        if "role" not in user_columns:
            connection.execute(
                "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'"
            )
        if "status" not in user_columns:
            connection.execute(
                """
                ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'suspended'))
                """
            )
        report_columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(scam_reports)").fetchall()
        }
        if "category" not in report_columns:
            connection.execute(
                "ALTER TABLE scam_reports ADD COLUMN category TEXT NOT NULL DEFAULT 'Other'"
            )
        if "status" not in report_columns:
            connection.execute(
                "ALTER TABLE scam_reports ADD COLUMN status TEXT NOT NULL DEFAULT 'pending'"
            )
        if "description" not in report_columns:
            connection.execute(
                "ALTER TABLE scam_reports ADD COLUMN description TEXT"
            )
        if "suspicious_url" not in report_columns:
            connection.execute(
                "ALTER TABLE scam_reports ADD COLUMN suspicious_url TEXT"
            )
        if "incident_date" not in report_columns:
            connection.execute(
                "ALTER TABLE scam_reports ADD COLUMN incident_date TEXT"
            )
        if "financial_loss" not in report_columns:
            connection.execute(
                "ALTER TABLE scam_reports ADD COLUMN financial_loss REAL"
            )
        connection.execute(
            """
            UPDATE scam_reports
            SET category = CASE
                    WHEN category IS NULL OR category = 'Other'
                    THEN COALESCE(NULLIF(title, ''), 'Other')
                    ELSE category
                END,
                description = COALESCE(description, details),
                suspicious_url = COALESCE(suspicious_url, source_url),
                status = CASE lower(status)
                    WHEN 'reviewed' THEN 'under_review'
                    ELSE lower(status)
                END
            """
        )
        connection.commit()
    finally:
        connection.close()


def row_to_dict(row):
    """Convert a SQLite row to a plain dictionary, preserving None."""
    return dict(row) if row is not None else None
