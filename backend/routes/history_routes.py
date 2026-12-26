from flask import Blueprint, request

from services.database import DatabaseService, DatabaseUnavailableError
from services.auth_service import verify_bearer_token, AuthenticationError
from utils.response_formatter import success_response, error_response


history_bp = Blueprint("history", __name__)


@history_bp.route("/api/history", methods=["GET"])
def history():
    try:
        user_id = verify_bearer_token()
    except AuthenticationError as exc:
        status = 503 if str(exc) == "Authentication is not configured" else 401
        return error_response(str(exc), status)
    try:
        records = DatabaseService().list_reports(user_id)
        return success_response({"history": records})
    except DatabaseUnavailableError as exc:
        return error_response("Database not configured", 503, str(exc))
    except Exception:
        return error_response("History could not be retrieved", 502)


@history_bp.route("/api/history/scans", methods=["GET"])
def scan_history():
    try:
        user_id = verify_bearer_token()
    except AuthenticationError as exc:
        status = 503 if str(exc) == "Authentication is not configured" else 401
        return error_response(str(exc), status)
    try:
        records = DatabaseService().list_scan_history(user_id)
        return success_response({"history": records})
    except DatabaseUnavailableError as exc:
        return error_response("Database not configured", 503, str(exc))
    except Exception:
        return error_response("Scan history could not be retrieved", 502)


@history_bp.route("/api/history/scans", methods=["POST"])
def record_scan_history():
    try:
        user_id = verify_bearer_token()
    except AuthenticationError as exc:
        status = 503 if str(exc) == "Authentication is not configured" else 401
        return error_response(str(exc), status)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error_response("Invalid request", 400, "Request body must be a JSON object")
    submitted = payload.get("submitted_content")
    result = payload.get("result")
    verdict = payload.get("verdict")
    if not isinstance(submitted, str) or not isinstance(result, (dict, str)) or not isinstance(verdict, str):
        return error_response("Invalid request", 400, "submitted_content, result, and verdict are required")
    try:
        record = DatabaseService().record_scan(
            user_id,
            submitted,
            result,
            verdict,
            payload.get("confidence"),
        )
        return success_response({"record": record}, 201)
    except DatabaseUnavailableError as exc:
        return error_response("Database not configured", 503, str(exc))
    except Exception:
        return error_response("Scan could not be saved", 502)
