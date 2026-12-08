"""Password-based registration and revocable opaque login sessions."""

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import re
import secrets
import sqlite3

from .db import connect_database, row_to_dict


PASSWORD_ITERATIONS = 600_000
SESSION_LIFETIME = timedelta(days=7)
_EMAIL_PATTERN = re.compile(r"^[^@\s]{1,64}@[^@\s.]+(?:\.[^@\s.]+)+$")
_DUMMY_SALT = b"TrustTrace invalid-account timing salt"


class ValidationError(ValueError):
    """Raised when account input does not meet validation rules."""


class ConflictError(ValueError):
    """Raised when an account conflicts with an existing account."""


class AuthenticationError(ValueError):
    """Raised when credentials or a session cannot be authenticated."""


@dataclass(frozen=True)
class LoginResult:
    """The one-time session token and public user fields returned at login."""

    session_token: str
    user: dict


def _validate_email(email):
    if not isinstance(email, str):
        raise ValidationError("Email must be a string.")
    normalized = email.strip().lower()
    if len(normalized) > 254 or not _EMAIL_PATTERN.fullmatch(normalized):
        raise ValidationError("Enter a valid email address.")
    return normalized


def _validate_password(password):
    if not isinstance(password, str):
        raise ValidationError("Password must be a string.")
    if len(password) < 12:
        raise ValidationError("Password must be at least 12 characters.")
    if len(password) > 1024:
        raise ValidationError("Password must be no more than 1024 characters.")
    return password


def _hash_password(password, salt):
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS
    )


def _public_user(row):
    user = row_to_dict(row)
    if user is not None:
        user.pop("password_hash", None)
        user.pop("password_salt", None)
        user.pop("password_iterations", None)
    return user


def _utc_now():
    return datetime.now(timezone.utc)


def _token_digest(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def register_user(db_path, email, password, display_name=None):
    """Create an account and its profile; never return password material."""
    normalized_email = _validate_email(email)
    password = _validate_password(password)
    if display_name is not None:
        if not isinstance(display_name, str):
            raise ValidationError("Display name must be a string.")
        display_name = display_name.strip()
        if not display_name or len(display_name) > 80:
            raise ValidationError("Display name must contain 1 to 80 characters.")

    salt = secrets.token_bytes(16)
    password_hash = _hash_password(password, salt)
    now = _utc_now().isoformat()
    connection = connect_database(db_path)
    try:
        with connection:
            cursor = connection.execute(
                """
                INSERT INTO users
                    (email, password_hash, password_salt, password_iterations, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (normalized_email, password_hash, salt, PASSWORD_ITERATIONS, now),
            )
            user_id = cursor.lastrowid
            connection.execute(
                """
                INSERT INTO user_profiles (user_id, display_name, created_at, updated_at)
                VALUES (?, ?, ?, ?)
                """,
                (user_id, display_name, now, now),
            )
        return {"id": user_id, "email": normalized_email, "created_at": now}
    except sqlite3.IntegrityError as exc:
        if "users.email" in str(exc).lower() or "unique constraint" in str(exc).lower():
            raise ConflictError("An account with this email already exists.") from exc
        raise
    finally:
        connection.close()


def login_user(db_path, email, password):
    """Verify credentials and issue a random token stored only as a digest."""
    if not isinstance(password, str) or len(password) > 1024:
        raise AuthenticationError("Invalid email or password.")
    try:
        normalized_email = _validate_email(email)
    except ValidationError:
        normalized_email = ""

    connection = connect_database(db_path)
    try:
        row = connection.execute(
            """
            SELECT id, email, password_hash, password_salt, password_iterations, created_at
            FROM users WHERE email = ? COLLATE NOCASE
            """,
            (normalized_email,),
        ).fetchone()
        if row is None:
            _hash_password(password, _DUMMY_SALT)
            raise AuthenticationError("Invalid email or password.")

        candidate = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            row["password_salt"],
            row["password_iterations"],
        )
        if not hmac.compare_digest(candidate, row["password_hash"]):
            raise AuthenticationError("Invalid email or password.")

        token = secrets.token_urlsafe(32)
        now = _utc_now()
        connection.execute(
            """
            INSERT INTO auth_sessions (token_hash, user_id, created_at, expires_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                _token_digest(token),
                row["id"],
                now.isoformat(),
                (now + SESSION_LIFETIME).isoformat(),
            ),
        )
        connection.commit()
        return LoginResult(token, _public_user(row))
    finally:
        connection.close()


def get_user_for_session(db_path, session_token):
    """Return a public user for a valid token, otherwise raise AuthenticationError."""
    if not isinstance(session_token, str) or not session_token:
        raise AuthenticationError("Invalid or expired session.")
    now = _utc_now().isoformat()
    connection = connect_database(db_path)
    try:
        row = connection.execute(
            """
            SELECT u.id, u.email, u.created_at
            FROM auth_sessions AS s
            JOIN users AS u ON u.id = s.user_id
            WHERE s.token_hash = ? AND s.expires_at > ?
            """,
            (_token_digest(session_token), now),
        ).fetchone()
        if row is None:
            raise AuthenticationError("Invalid or expired session.")
        return row_to_dict(row)
    finally:
        connection.close()


def logout_user(db_path, session_token):
    """Revoke a session token; return True if a live session was removed."""
    if not isinstance(session_token, str) or not session_token:
        return False
    connection = connect_database(db_path)
    try:
        with connection:
            cursor = connection.execute(
                "DELETE FROM auth_sessions WHERE token_hash = ?",
                (_token_digest(session_token),),
            )
            return cursor.rowcount > 0
    finally:
        connection.close()
