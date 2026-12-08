from flask import Blueprint, request

from services.database import DatabaseService, DatabaseUnavailableError
from services.auth_service import verify_bearer_token, AuthenticationError
from utils.response_formatter import success_response, error_response


report_bp = Blueprint("reports", __name__)


@report_bp.route("/api/reports", methods=["POST"])
def create_report():
    try:
        user_id = verify_bearer_token()
    except AuthenticationError as exc:
        status = 503 if str(exc) == "Authentication is not configured" else 401
        return error_response(str(exc), status)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error_response("Invalid request", 400, "Request body must be a JSON object")
    report_type = payload.get("report_type")
    report_data = payload.get("data")
    if not isinstance(report_type, str) or not report_type.strip():
        return error_response("Invalid request", 400, "report_type is required")
    if len(report_type) > 100:
        return error_response("Invalid request", 400, "report_type is too long")
    if not isinstance(report_data, dict):
        return error_response("Invalid request", 400, "data must be a JSON object")
    if len(request.get_data(as_text=True)) > 100000:
        return error_response("Request payload is too large", 413)

    try:
        records = DatabaseService().create_report(
            user_id=user_id,
            report_type=report_type.strip(),
            report_data=report_data,
        )
        return success_response({"reports": records}, 201)
    except DatabaseUnavailableError as exc:
        return error_response("Database not configured", 503, str(exc))
    except Exception:
        return error_response("Report could not be saved", 502)


@report_bp.route("/api/reports", methods=["GET"])
def list_reports():
    try:
        user_id = verify_bearer_token()
    except AuthenticationError as exc:
        status = 503 if str(exc) == "Authentication is not configured" else 401
        return error_response(str(exc), status)
    try:
        records = DatabaseService().list_reports(user_id)
        return success_response({"reports": records})
    except DatabaseUnavailableError as exc:
        return error_response("Database not configured", 503, str(exc))
    except Exception:
        return error_response("Reports could not be retrieved", 502)
