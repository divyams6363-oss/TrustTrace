from flask import Blueprint, current_app, request
import sqlite3

from config import ADMIN_EMAIL
from member3 import (
    AuthenticationError,
    ConflictError,
    NotFoundError,
    get_profile,
    get_user_for_session,
    login_user,
    logout_user,
    register_user,
    update_profile,
    get_learning_progress,
    update_learning_progress,
)
from member3.auth import ValidationError
from utils.response_formatter import error_response, success_response


auth_bp = Blueprint("auth", __name__)


def _db_path():
    return current_app.config["SQLITE_DATABASE_PATH"]


def _is_admin_email(email):
    return isinstance(email, str) and email.strip().lower() == ADMIN_EMAIL


def _get_user_role(user_id):
    connection = sqlite3.connect(_db_path())
    connection.row_factory = sqlite3.Row
    try:
        row = connection.execute(
            "SELECT u.role, u.email FROM users u WHERE u.id = ?", (user_id,)
        ).fetchone()
        if not row:
            return "user"
        role = "admin" if _is_admin_email(row["email"]) else "user"
        if row["role"] != role:
            connection.execute("UPDATE users SET role = ? WHERE id = ?", (role, user_id))
            connection.commit()
        return role
    finally:
        connection.close()


def _session_token():
    authorization = request.headers.get("Authorization", "")
    if not authorization.startswith("Bearer ") or len(authorization.strip()) == 7:
        return None
    return authorization.split(" ", 1)[1].strip()


@auth_bp.route("/api/auth/register", methods=["POST"])
def register():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error_response("Invalid request", 400, "Request body must be a JSON object")
    try:
        user = register_user(
            _db_path(),
            payload.get("email"),
            payload.get("password"),
            payload.get("name") or payload.get("display_name"),
        )
        role = "admin" if _is_admin_email(user["email"]) else "user"
        connection = sqlite3.connect(_db_path())
        try:
            connection.execute("UPDATE users SET role = ? WHERE id = ?", (role, user["id"]))
            connection.commit()
        finally:
            connection.close()
        login = login_user(_db_path(), user["email"], payload["password"])
        return success_response({
            "token": login.session_token,
            "user": {**login.user, "name": get_profile(_db_path(), login.user["id"])["display_name"], "role": role},
        }, 201)
    except ValidationError as exc:
        return error_response("Invalid account data", 400, str(exc))
    except ConflictError as exc:
        return error_response("Account already exists", 409, str(exc))


@auth_bp.route("/api/auth/login", methods=["POST"])
def login():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error_response("Invalid request", 400, "Request body must be a JSON object")
    try:
        login = login_user(_db_path(), payload.get("email"), payload.get("password"))
        profile = get_profile(_db_path(), login.user["id"])
        return success_response({
            "token": login.session_token,
            "user": {**login.user, "name": profile["display_name"], "role": _get_user_role(login.user["id"])},
        })
    except (ValidationError, AuthenticationError) as exc:
        return error_response("Invalid email or password", 401, str(exc))


@auth_bp.route("/api/auth/me", methods=["GET"])
def me():
    token = _session_token()
    if not token:
        return error_response("A valid Bearer token is required", 401)
    try:
        user = get_user_for_session(_db_path(), token)
        profile = get_profile(_db_path(), user["id"])
        return success_response({"user": {**user, "name": profile["display_name"], "role": _get_user_role(user["id"])}})
    except (AuthenticationError, NotFoundError) as exc:
        return error_response("Invalid or expired session", 401, str(exc))


@auth_bp.route("/api/auth/logout", methods=["POST"])
def logout():
    token = _session_token()
    if not token:
        return error_response("A valid Bearer token is required", 401)
    logout_user(_db_path(), token)
    return success_response({"logged_out": True})


@auth_bp.route("/api/profile", methods=["PUT", "PATCH"])
def profile():
    token = _session_token()
    if not token:
        return error_response("A valid Bearer token is required", 401)
    try:
        user = get_user_for_session(_db_path(), token)
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return error_response("Invalid request", 400, "Request body must be a JSON object")
        result = update_profile(
            _db_path(),
            user["id"],
            display_name=payload.get("name") if "name" in payload else payload.get("display_name"),
            bio=payload.get("bio") if "bio" in payload else None,
        )
        return success_response({"profile": result})
    except AuthenticationError as exc:
        return error_response("Invalid or expired session", 401, str(exc))
    except ValidationError as exc:
        return error_response("Invalid profile data", 400, str(exc))


@auth_bp.route("/api/profile", methods=["GET"])
def get_profile_api():
    token = _session_token()
    if not token:
        return error_response("A valid Bearer token is required", 401)
    try:
        user = get_user_for_session(_db_path(), token)
        result = get_profile(_db_path(), user["id"])
        return success_response({"profile": result})
    except (AuthenticationError, NotFoundError) as exc:
        return error_response("Invalid or expired session", 401, str(exc))


@auth_bp.route("/api/learning-progress", methods=["GET"])
def learning_progress():
    token = _session_token()
    if not token:
        return error_response("A valid Bearer token is required", 401)
    try:
        user = get_user_for_session(_db_path(), token)
        return success_response({"progress": get_learning_progress(_db_path(), user["id"])})
    except (AuthenticationError, NotFoundError) as exc:
        return error_response("Invalid or expired session", 401, str(exc))


@auth_bp.route("/api/learning-progress", methods=["PUT"])
def save_learning_progress():
    token = _session_token()
    if not token:
        return error_response("A valid Bearer token is required", 401)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error_response("Invalid request", 400, "Request body must be a JSON object")
    try:
        user = get_user_for_session(_db_path(), token)
        result = update_learning_progress(
            _db_path(),
            user["id"],
            payload.get("course_key"),
            payload.get("progress_percent"),
            payload.get("completed", False),
        )
        return success_response({"progress": result})
    except AuthenticationError as exc:
        return error_response("Invalid or expired session", 401, str(exc))
    except ValidationError as exc:
        return error_response("Invalid learning progress", 400, str(exc))
