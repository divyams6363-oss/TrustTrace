from flask import Blueprint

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
