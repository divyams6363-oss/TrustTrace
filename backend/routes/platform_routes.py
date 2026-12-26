import json
import sqlite3
from datetime import datetime, timezone

from flask import Blueprint, current_app, request

from config import ADMIN_EMAIL
from member3.auth import AuthenticationError, get_user_for_session
from utils.response_formatter import error_response, success_response


platform_bp = Blueprint("platform", __name__)
REPORT_STATUSES = {"pending", "under_review", "resolved", "rejected"}


class AuthorizationError(PermissionError):
    pass


def _db_path():
    return current_app.config["SQLITE_DATABASE_PATH"]


def _connect():
    connection = sqlite3.connect(_db_path())
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def _authorized_user():
    authorization = request.headers.get("Authorization", "")
    if not authorization.startswith("Bearer ") or len(authorization.strip()) == 7:
        raise AuthenticationError("A valid Bearer token is required")
    token = authorization.split(" ", 1)[1].strip()
    return get_user_for_session(_db_path(), token)


def _require_admin():
    user = _authorized_user()
    connection = _connect()
    try:
        row = connection.execute(
            "SELECT role, email FROM users WHERE id = ?", (user["id"],)
        ).fetchone()
        if (
            not row
            or row["role"] != "admin"
            or row["email"].strip().lower() != ADMIN_EMAIL
        ):
            raise AuthorizationError("Administrator access is required")
        return user
    finally:
        connection.close()


def _pagination():
    try:
        page = int(request.args.get("page", "1"))
        limit = int(request.args.get("limit", "25"))
    except ValueError as exc:
        raise ValueError("Page and limit must be integers") from exc
    if page < 1 or not 1 <= limit <= 100:
        raise ValueError("Page must be positive and limit must be from 1 to 100")
    return page, limit, (page - 1) * limit


def _report_stats(connection):
    row = connection.execute(
        """
        SELECT COUNT(*) AS total,
               SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
               SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) AS under_review,
               SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
               SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
        FROM scam_reports
        """
    ).fetchone()
    return {
        "total": row["total"],
        "by_status": {
            status: row[status] or 0 for status in REPORT_STATUSES
        },
    }


@platform_bp.route("/api/analyses", methods=["POST"])
def create_analysis():
    try:
        user = _authorized_user()
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            raise ValueError("Request body must be a JSON object")
        analysis_type = payload.get("analysis_type")
        submitted = payload.get("submitted_content")
        risk_score = payload.get("risk_score")
        risk_level = payload.get("risk_level")
        result = payload.get("result")
        if analysis_type not in {"text", "url", "digital-arrest", "app"}:
            raise ValueError("A valid analysis type is required")
        if not isinstance(submitted, str) or not 1 <= len(submitted.strip()) <= 10000:
            raise ValueError("Submitted content must contain 1 to 10,000 characters")
        if isinstance(risk_score, bool) or not isinstance(risk_score, (int, float)):
            raise ValueError("Risk score must be a number")
        risk_score = max(0, min(100, round(float(risk_score))))
        if risk_level not in {"LOW", "MEDIUM", "HIGH"}:
            raise ValueError("Risk level must be LOW, MEDIUM, or HIGH")
        if not isinstance(result, dict):
            raise ValueError("Result must be a JSON object")
        connection = _connect()
        try:
            cursor = connection.execute(
                """
                INSERT INTO analyses
                    (user_id, analysis_type, submitted_content, risk_score, risk_level, result_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user["id"],
                    analysis_type,
                    submitted.strip(),
                    risk_score,
                    risk_level,
                    json.dumps(result),
                    datetime.now(timezone.utc).isoformat(),
                ),
            )
            connection.commit()
            record_id = cursor.lastrowid
        finally:
            connection.close()
        return success_response({"analysis": {"id": record_id}}, 201)
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except ValueError as exc:
        return error_response("Invalid request", 400, str(exc))


@platform_bp.route("/api/analyses", methods=["GET"])
def list_analyses():
    try:
        user = _authorized_user()
        search = (request.args.get("search") or "").strip().lower()
        risk_filter = (request.args.get("risk") or "").upper()
        connection = _connect()
        try:
            rows = connection.execute(
                """
                SELECT id, analysis_type, submitted_content, risk_score, risk_level,
                       result_json, created_at
                FROM analyses
                WHERE user_id = ?
                ORDER BY created_at DESC, id DESC
                """,
                (user["id"],),
            ).fetchall()
            records = []
            for row in rows:
                record = dict(row)
                if risk_filter and risk_filter != "ALL" and record["risk_level"] != risk_filter:
                    continue
                if search and search not in record["submitted_content"].lower():
                    continue
                record["result"] = json.loads(record.pop("result_json"))
                records.append(record)
        finally:
            connection.close()
        return success_response({"analyses": records})
    except AuthenticationError as exc:
        return error_response(str(exc), 401)


@platform_bp.route("/api/analyses/<int:analysis_id>", methods=["DELETE"])
def delete_analysis(analysis_id):
    try:
        user = _authorized_user()
        connection = _connect()
        try:
            cursor = connection.execute(
                "DELETE FROM analyses WHERE id = ? AND user_id = ?",
                (analysis_id, user["id"]),
            )
            connection.commit()
            if cursor.rowcount == 0:
                return error_response("Analysis not found", 404)
        finally:
            connection.close()
        return success_response({"deleted": True})
    except AuthenticationError as exc:
        return error_response(str(exc), 401)


@platform_bp.route("/api/quiz/results", methods=["POST"])
def save_quiz_result():
    try:
        user = _authorized_user()
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            raise ValueError("Request body must be a JSON object")
        score = payload.get("score")
        total = payload.get("total")
        if isinstance(score, bool) or not isinstance(score, int) or score < 0:
            raise ValueError("Score must be a non-negative integer")
        if isinstance(total, bool) or not isinstance(total, int) or total < 0:
            raise ValueError("Total must be a non-negative integer")
        answers = payload.get("answers")
        if not isinstance(answers, (dict, list)):
            raise ValueError("Answers must be a JSON object or array")
        connection = _connect()
        try:
            cursor = connection.execute(
                """
                INSERT INTO quiz_results
                    (user_id, category, score, total, answers_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    user["id"],
                    str(payload.get("category") or "General Cyber Safety")[:100],
                    score,
                    total,
                    json.dumps(answers),
                    datetime.now(timezone.utc).isoformat(),
                ),
            )
            connection.commit()
            record_id = cursor.lastrowid
        finally:
            connection.close()
        return success_response({"quiz_result": {"id": record_id, "score": score, "total": total}}, 201)
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except ValueError as exc:
        return error_response("Invalid request", 400, str(exc))


@platform_bp.route("/api/quiz/results", methods=["GET"])
def list_quiz_results():
    try:
        user = _authorized_user()
        connection = _connect()
        try:
            rows = connection.execute(
                """
                SELECT id, category, score, total, created_at
                FROM quiz_results
                WHERE user_id = ?
                ORDER BY created_at DESC, id DESC
                LIMIT 50
                """,
                (user["id"],),
            ).fetchall()
        finally:
            connection.close()
        return success_response({"results": [dict(row) for row in rows]})
    except AuthenticationError as exc:
        return error_response(str(exc), 401)


@platform_bp.route("/api/admin/summary", methods=["GET"])
def admin_summary():
    try:
        _require_admin()
        connection = _connect()
        try:
            users = connection.execute("SELECT COUNT(*) AS count FROM users").fetchone()["count"]
            analyses = connection.execute("SELECT COUNT(*) AS count FROM analyses").fetchone()["count"]
            risk_rows = connection.execute(
                """
                SELECT risk_level, COUNT(*) AS count
                FROM analyses GROUP BY risk_level
                """
            ).fetchall()
            report_stats = _report_stats(connection)
        finally:
            connection.close()
        return success_response({
            "summary": {
                "users": users,
                "analyses": analyses,
                "reports": report_stats["total"],
                "risk_distribution": {row["risk_level"]: row["count"] for row in risk_rows},
                "report_status_counts": report_stats["by_status"],
            }
        })
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except AuthorizationError as exc:
        return error_response(str(exc), 403)


@platform_bp.route("/api/admin/reports", methods=["GET"])
def admin_reports():
    try:
        _require_admin()
        search = (request.args.get("search") or "").strip()
        status = (request.args.get("status") or "all").strip().lower()
        category = (request.args.get("category") or "").strip()
        page, limit, offset = _pagination()
        if len(search) > 200:
            raise ValueError("Search must be 200 characters or fewer")
        if status != "all" and status not in REPORT_STATUSES:
            raise ValueError("Status filter is invalid")
        if len(category) > 100:
            raise ValueError("Category filter is invalid")

        clauses = []
        parameters = []
        if status != "all":
            clauses.append("status = ?")
            parameters.append(status)
        if category:
            clauses.append("category = ?")
            parameters.append(category)
        if search:
            clauses.append(
                """
                instr(
                    lower(category || ' ' || description || ' ' || COALESCE(suspicious_url, '')),
                    lower(?)
                ) > 0
                """
            )
            parameters.append(search)
        where_clause = f"WHERE {' AND '.join(clauses)}" if clauses else ""

        connection = _connect()
        try:
            total = connection.execute(
                f"SELECT COUNT(*) AS count FROM scam_reports {where_clause}",
                parameters,
            ).fetchone()["count"]
            rows = connection.execute(
                f"""
                SELECT id, user_id, category, description, suspicious_url, created_at,
                       status, incident_date, financial_loss
                FROM scam_reports
                {where_clause}
                ORDER BY created_at DESC, id DESC
                LIMIT ? OFFSET ?
                """,
                [*parameters, limit, offset],
            ).fetchall()
            categories = connection.execute(
                """
                SELECT DISTINCT category FROM scam_reports
                WHERE category IS NOT NULL AND category != ''
                ORDER BY category COLLATE NOCASE
                """
            ).fetchall()
        finally:
            connection.close()
        return success_response({
            "reports": [dict(row) for row in rows],
            "categories": [row["category"] for row in categories],
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "pages": (total + limit - 1) // limit,
            },
        })
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except AuthorizationError as exc:
        return error_response(str(exc), 403)
    except ValueError as exc:
        return error_response("Invalid report filters", 400, str(exc))


@platform_bp.route("/api/admin/reports/stats", methods=["GET"])
def admin_report_stats():
    try:
        _require_admin()
        connection = _connect()
        try:
            stats = _report_stats(connection)
        finally:
            connection.close()
        return success_response({"stats": stats})
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except AuthorizationError as exc:
        return error_response(str(exc), 403)


@platform_bp.route("/api/admin/reports/<int:report_id>", methods=["GET"])
def get_admin_report(report_id):
    try:
        _require_admin()
        connection = _connect()
        try:
            row = connection.execute(
                """
                SELECT id, user_id, category, description, suspicious_url, created_at,
                       status, incident_date, financial_loss
                FROM scam_reports
                WHERE id = ?
                """,
                (report_id,),
            ).fetchone()
        finally:
            connection.close()
        if row is None:
            return error_response("Report not found", 404)
        return success_response({"report": dict(row)})
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except AuthorizationError as exc:
        return error_response(str(exc), 403)


@platform_bp.route("/api/admin/reports/<int:report_id>", methods=["PATCH"])
def update_admin_report(report_id):
    try:
        _require_admin()
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict) or payload.get("status") not in REPORT_STATUSES:
            raise ValueError("Status must be pending, under_review, resolved, or rejected")
        connection = _connect()
        try:
            cursor = connection.execute(
                "UPDATE scam_reports SET status = ? WHERE id = ?",
                (payload["status"], report_id),
            )
            connection.commit()
            if cursor.rowcount == 0:
                return error_response("Report not found", 404)
        finally:
            connection.close()
        return success_response({"report": {"id": report_id, "status": payload["status"]}})
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except AuthorizationError as exc:
        return error_response(str(exc), 403)
    except ValueError as exc:
        return error_response("Invalid request", 400, str(exc))


@platform_bp.route("/api/admin/users", methods=["GET"])
def admin_users():
    try:
        _require_admin()
        search = (request.args.get("search") or "").strip()
        status = (request.args.get("status") or "all").strip().lower()
        page, limit, offset = _pagination()
        if len(search) > 200:
            raise ValueError("Search must be 200 characters or fewer")
        if status not in {"all", "active", "suspended"}:
            raise ValueError("Account status filter is invalid")

        clauses = []
        parameters = []
        if status != "all":
            clauses.append("u.status = ?")
            parameters.append(status)
        if search:
            clauses.append(
                """
                instr(
                    lower(COALESCE(p.display_name, '') || ' ' || u.email),
                    lower(?)
                ) > 0
                """
            )
            parameters.append(search)
        where_clause = f"WHERE {' AND '.join(clauses)}" if clauses else ""

        connection = _connect()
        try:
            total = connection.execute(
                f"""
                SELECT COUNT(*) AS count
                FROM users AS u
                LEFT JOIN user_profiles AS p ON p.user_id = u.id
                {where_clause}
                """,
                parameters,
            ).fetchone()["count"]
            rows = connection.execute(
                f"""
                SELECT u.id, p.display_name AS name, u.email, u.created_at, u.status,
                       (SELECT COUNT(*) FROM analyses a WHERE a.user_id = u.id) AS analysis_count,
                       (SELECT COUNT(*) FROM scam_reports r WHERE r.user_id = u.id) AS report_count
                FROM users AS u
                LEFT JOIN user_profiles AS p ON p.user_id = u.id
                {where_clause}
                ORDER BY u.created_at DESC, u.id DESC
                LIMIT ? OFFSET ?
                """,
                [*parameters, limit, offset],
            ).fetchall()
        finally:
            connection.close()
        return success_response({
            "users": [dict(row) for row in rows],
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "pages": (total + limit - 1) // limit,
            },
        })
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except AuthorizationError as exc:
        return error_response(str(exc), 403)
    except ValueError as exc:
        return error_response("Invalid user filters", 400, str(exc))


@platform_bp.route("/api/admin/users/<int:user_id>", methods=["GET"])
def admin_user_details(user_id):
    try:
        _require_admin()
        connection = _connect()
        try:
            user = connection.execute(
                """
                SELECT u.id, p.display_name AS name, u.email, u.created_at, u.status,
                       (SELECT COUNT(*) FROM analyses a WHERE a.user_id = u.id) AS analysis_count,
                       (SELECT COUNT(*) FROM scam_reports r WHERE r.user_id = u.id) AS report_count
                FROM users AS u
                LEFT JOIN user_profiles AS p ON p.user_id = u.id
                WHERE u.id = ?
                """,
                (user_id,),
            ).fetchone()
            if user is None:
                return error_response("User not found", 404)
            quiz_scores = connection.execute(
                """
                SELECT id, category, score, total, created_at
                FROM quiz_results
                WHERE user_id = ?
                ORDER BY created_at DESC, id DESC
                LIMIT 50
                """,
                (user_id,),
            ).fetchall()
        finally:
            connection.close()
        return success_response({
            "user": dict(user),
            "quiz_scores": [dict(row) for row in quiz_scores],
        })
    except AuthenticationError as exc:
        return error_response(str(exc), 401)
    except AuthorizationError as exc:
        return error_response(str(exc), 403)
