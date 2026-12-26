"""Validated user profile, scam report, scan history, and learning progress APIs."""

from datetime import date, datetime, timezone
import math
import sqlite3

from .auth import ValidationError
from .db import connect_database, row_to_dict


def _validate_user_id(user_id):
    if isinstance(user_id, bool) or not isinstance(user_id, int) or user_id < 1:
        raise ValidationError("User ID must be a positive integer.")


def _validate_text(value, field, maximum, optional=False):
    if value is None and optional:
        return None
    if not isinstance(value, str):
        raise ValidationError("{} must be a string.".format(field))
    value = value.strip()
    if not value and not optional:
        raise ValidationError("{} cannot be empty.".format(field))
    if len(value) > maximum:
        raise ValidationError("{} must be no more than {} characters.".format(field, maximum))
    return value or None


def _now():
    return datetime.now(timezone.utc).isoformat()


def _require_user(connection, user_id):
    row = connection.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone()
    if row is None:
        raise NotFoundError("User not found.")


class NotFoundError(ValueError):
    """Raised when a requested user-owned record does not exist."""


def get_profile(db_path, user_id):
    _validate_user_id(user_id)
    connection = connect_database(db_path)
    try:
        row = connection.execute(
            """
            SELECT u.id AS user_id, u.email, p.display_name, p.bio,
                   p.created_at, p.updated_at
            FROM users AS u
            JOIN user_profiles AS p ON p.user_id = u.id
            WHERE u.id = ?
            """,
            (user_id,),
        ).fetchone()
        if row is None:
            raise NotFoundError("User profile not found.")
        return row_to_dict(row)
    finally:
        connection.close()


def update_profile(db_path, user_id, display_name=None, bio=None):
    _validate_user_id(user_id)
    if display_name is None and bio is None:
        raise ValidationError("Provide a display name or bio to update.")
    if display_name is not None:
        display_name = _validate_text(display_name, "Display name", 80)
    if bio is not None:
        bio = _validate_text(bio, "Bio", 500, optional=True)

    connection = connect_database(db_path)
    try:
        with connection:
            _require_user(connection, user_id)
            current = connection.execute(
                "SELECT display_name, bio FROM user_profiles WHERE user_id = ?",
                (user_id,),
            ).fetchone()
            if current is None:
                raise NotFoundError("User profile not found.")
            connection.execute(
                """
                UPDATE user_profiles
                SET display_name = ?, bio = ?, updated_at = ?
                WHERE user_id = ?
                """,
                (
                    current["display_name"] if display_name is None else display_name,
                    current["bio"] if bio is None else bio,
                    _now(),
                    user_id,
                ),
            )
        return get_profile(db_path, user_id)
    finally:
        connection.close()


def create_scam_report(
    db_path,
    user_id,
    title,
    details,
    source_url=None,
    *,
    category=None,
    incident_date=None,
    financial_loss=None,
):
    _validate_user_id(user_id)
    title = _validate_text(title, "Title", 160)
    details = _validate_text(details, "Details", 10_000)
    source_url = _validate_text(source_url, "Source URL", 2048, optional=True)
    if source_url is not None and not source_url.lower().startswith(("http://", "https://")):
        raise ValidationError("Source URL must use HTTP or HTTPS.")
    category = _validate_text(category or title, "Category", 100)
    if incident_date is not None:
        incident_date = _validate_text(incident_date, "Incident date", 10)
        try:
            parsed_date = date.fromisoformat(incident_date)
        except ValueError as exc:
            raise ValidationError("Incident date must use YYYY-MM-DD format.") from exc
        if parsed_date > date.today():
            raise ValidationError("Incident date cannot be in the future.")
    if financial_loss is not None:
        try:
            financial_loss = float(financial_loss)
        except (TypeError, ValueError) as exc:
            raise ValidationError("Financial loss must be a non-negative number.") from exc
        if not math.isfinite(financial_loss) or financial_loss < 0:
            raise ValidationError("Financial loss must be a non-negative number.")
    now = _now()
    connection = connect_database(db_path)
    try:
        with connection:
            _require_user(connection, user_id)
            cursor = connection.execute(
                """
                INSERT INTO scam_reports
                    (user_id, title, details, source_url, created_at, category,
                     description, suspicious_url, status, incident_date, financial_loss)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
                """,
                (
                    user_id,
                    title,
                    details,
                    source_url,
                    now,
                    category,
                    details,
                    source_url,
                    incident_date,
                    financial_loss,
                ),
            )
            report_id = cursor.lastrowid
        return {
            "id": report_id,
            "user_id": user_id,
            "title": title,
            "details": details,
            "source_url": source_url,
            "created_at": now,
            "category": category,
            "description": details,
            "suspicious_url": source_url,
            "status": "pending",
            "incident_date": incident_date,
            "financial_loss": financial_loss,
        }
    except sqlite3.IntegrityError:
        _raise_missing_user(db_path, user_id)
        raise
    finally:
        connection.close()


def list_scam_reports(db_path, user_id, limit=50, offset=0):
    _validate_user_id(user_id)
    _validate_pagination(limit, offset)
    connection = connect_database(db_path)
    try:
        _require_user(connection, user_id)
        rows = connection.execute(
            """
            SELECT id, user_id, title, details, source_url, created_at,
                   category, description, suspicious_url, status,
                   incident_date, financial_loss
            FROM scam_reports WHERE user_id = ?
            ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?
            """,
            (user_id, limit, offset),
        ).fetchall()
        return [row_to_dict(row) for row in rows]
    finally:
        connection.close()


def record_scan(db_path, user_id, submitted_content, result, verdict, confidence=None):
    _validate_user_id(user_id)
    submitted_content = _validate_text(submitted_content, "Submitted content", 10_000)
    result = _validate_text(result, "Result", 10_000)
    verdict = _validate_text(verdict, "Verdict", 32)
    if confidence is not None:
        if isinstance(confidence, bool) or not isinstance(confidence, (int, float)):
            raise ValidationError("Confidence must be a number from 0 to 1.")
        if not 0 <= confidence <= 1:
            raise ValidationError("Confidence must be a number from 0 to 1.")
        confidence = float(confidence)
    now = _now()
    connection = connect_database(db_path)
    try:
        with connection:
            _require_user(connection, user_id)
            cursor = connection.execute(
                """
                INSERT INTO scan_history
                    (user_id, submitted_content, result, verdict, confidence, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (user_id, submitted_content, result, verdict, confidence, now),
            )
            scan_id = cursor.lastrowid
        return {
            "id": scan_id,
            "user_id": user_id,
            "submitted_content": submitted_content,
            "result": result,
            "verdict": verdict,
            "confidence": confidence,
            "created_at": now,
        }
    except sqlite3.IntegrityError:
        _raise_missing_user(db_path, user_id)
        raise
    finally:
        connection.close()


def list_scan_history(db_path, user_id, limit=50, offset=0):
    _validate_user_id(user_id)
    _validate_pagination(limit, offset)
    connection = connect_database(db_path)
    try:
        _require_user(connection, user_id)
        rows = connection.execute(
            """
            SELECT id, user_id, submitted_content, result, verdict, confidence, created_at
            FROM scan_history WHERE user_id = ?
            ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?
            """,
            (user_id, limit, offset),
        ).fetchall()
        return [row_to_dict(row) for row in rows]
    finally:
        connection.close()


def update_learning_progress(db_path, user_id, course_key, progress_percent, completed=False):
    _validate_user_id(user_id)
    course_key = _validate_text(course_key, "Course key", 100)
    if isinstance(progress_percent, bool) or not isinstance(progress_percent, int):
        raise ValidationError("Progress must be a whole number from 0 to 100.")
    if not 0 <= progress_percent <= 100:
        raise ValidationError("Progress must be a whole number from 0 to 100.")
    if not isinstance(completed, bool):
        raise ValidationError("Completed must be a boolean.")
    if completed and progress_percent != 100:
        raise ValidationError("Completed learning progress must be 100 percent.")
    now = _now()
    connection = connect_database(db_path)
    try:
        with connection:
            _require_user(connection, user_id)
            connection.execute(
                """
                INSERT INTO learning_progress
                    (user_id, course_key, progress_percent, completed, updated_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT (user_id, course_key) DO UPDATE SET
                    progress_percent = excluded.progress_percent,
                    completed = excluded.completed,
                    updated_at = excluded.updated_at
                """,
                (user_id, course_key, progress_percent, int(completed), now),
            )
        return get_learning_progress(db_path, user_id)
    finally:
        connection.close()


def get_learning_progress(db_path, user_id):
    _validate_user_id(user_id)
    connection = connect_database(db_path)
    try:
        _require_user(connection, user_id)
        rows = connection.execute(
            """
            SELECT course_key, progress_percent, completed, updated_at
            FROM learning_progress WHERE user_id = ?
            ORDER BY course_key
            """,
            (user_id,),
        ).fetchall()
        progress = [row_to_dict(row) for row in rows]
        for entry in progress:
            entry["completed"] = bool(entry["completed"])
        return progress
    finally:
        connection.close()


def _validate_pagination(limit, offset):
    if isinstance(limit, bool) or not isinstance(limit, int) or not 1 <= limit <= 100:
        raise ValidationError("Limit must be an integer from 1 to 100.")
    if isinstance(offset, bool) or not isinstance(offset, int) or offset < 0:
        raise ValidationError("Offset must be a non-negative integer.")


def _raise_missing_user(db_path, user_id):
    connection = connect_database(db_path)
    try:
        _require_user(connection, user_id)
    finally:
        connection.close()
