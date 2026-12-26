from flask import Blueprint, request

from detection.text_detector import analyze_text
from detection.url_detector import analyze_url
from detection.digital_arrest import analyze_digital_arrest
from detection.app_checker import analyze_app
from services.validation_service import text_payload, url_payload, digital_payload, app_payload
from utils.response_formatter import success_response, error_response


analysis_bp = Blueprint("analysis", __name__, url_prefix="/api/analyze")


def _json_object():
    payload = request.get_json(silent=True)
    if payload is None:
        raise ValueError("Request body must contain valid JSON")
    return payload


@analysis_bp.route("/text", methods=["POST"])
def analyze_text_api():
    try:
        data = text_payload(_json_object())
        return success_response(analyze_text(data["message"]))
    except ValueError as exc:
        return error_response("Invalid request", 400, str(exc))


@analysis_bp.route("/url", methods=["POST"])
def analyze_url_api():
    try:
        data = url_payload(_json_object())
        return success_response(analyze_url(data["url"]))
    except ValueError as exc:
        return error_response("Invalid request", 400, str(exc))


@analysis_bp.route("/digital-arrest", methods=["POST"])
def analyze_digital_arrest_api():
    try:
        data = digital_payload(_json_object())
        return success_response(analyze_digital_arrest(data["message"]))
    except ValueError as exc:
        return error_response("Invalid request", 400, str(exc))


@analysis_bp.route("/app", methods=["POST"])
def analyze_app_api():
    try:
        data = app_payload(_json_object())
        return success_response(analyze_app(data))
    except ValueError as exc:
        return error_response("Invalid request", 400, str(exc))
