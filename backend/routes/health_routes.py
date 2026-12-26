from flask import Blueprint, current_app
from utils.response_formatter import success_response


health_bp = Blueprint("health", __name__)


@health_bp.route("/api/health", methods=["GET"])
def health():
    sqlite_database = current_app.config.get("SQLITE_DATABASE_PATH")
    database_configured = bool(sqlite_database)
    return success_response({
        "status": "healthy",
        "database_configured": database_configured,
        "detection_engine": "local_rule_based",
    })
