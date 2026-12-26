import logging
import os

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from config import Config
from routes.analysis_routes import analysis_bp
from routes.health_routes import health_bp
from routes.report_routes import report_bp
from routes.history_routes import history_bp
from routes.auth_routes import auth_bp
from routes.platform_routes import platform_bp
from member3.db import initialize_database


load_dotenv()


def create_app(config_object=None):
    app = Flask(__name__)
    app.config.from_object(config_object or Config)
    app.config["MAX_CONTENT_LENGTH"] = app.config["MAX_CONTENT_LENGTH_BYTES"]
    database_path = app.config.get("SQLITE_DATABASE_PATH")
    if database_path:
        initialize_database(database_path)

    allowed_origins = [
        origin.strip()
        for origin in app.config["CORS_ALLOWED_ORIGINS"].split(",")
        if origin.strip()
    ]
    CORS(app, resources={r"/api/*": {"origins": allowed_origins or "*"}})

    logging.basicConfig(
        level=getattr(logging, app.config["LOG_LEVEL"], logging.INFO),
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )

    app.register_blueprint(health_bp)
    app.register_blueprint(analysis_bp)
    app.register_blueprint(report_bp)
    app.register_blueprint(history_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(platform_bp)

    @app.route("/", methods=["GET"])
    def home():
        return jsonify({
            "project": "TrustTrace",
            "message": "Backend is running successfully",
            "mode": app.config["ENVIRONMENT"],
        })

    @app.errorhandler(400)
    def bad_request(error):
        return jsonify(success=False, error="Bad request", details=str(error.description)), 400

    @app.errorhandler(413)
    def request_too_large(_error):
        return jsonify(success=False, error="Request payload is too large"), 413

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify(success=False, error="Endpoint not found"), 404

    @app.errorhandler(500)
    def internal_error(_error):
        app.logger.exception("Unhandled application error")
        return jsonify(success=False, error="An internal server error occurred"), 500

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        host=os.getenv("FLASK_HOST", "127.0.0.1"),
        port=int(os.getenv("PORT", "5000")),
        debug=os.getenv("FLASK_ENV", "development").lower() == "development"
        and os.getenv("FLASK_DEBUG", "0") == "1",
    )
