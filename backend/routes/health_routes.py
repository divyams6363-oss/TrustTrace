from flask import Blueprint, current_app
from utils.response_formatter import success_response


health_bp = Blueprint("health", __name__)


@health_bp.route("/api/health", methods=["GET"])
def health():
    database_configured = bool(
        current_app.config["SUPABASE_URL"]
        and (current_app.config["SUPABASE_ANON_KEY"] or current_app.config["SUPABASE_SERVICE_ROLE_KEY"])
    )
    return success_response({
        "status": "healthy",
        "database_configured": database_configured,
        "detection_engine": "local_rule_based",
    })
