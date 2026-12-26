import sqlite3

from app import create_app
from member3.db import initialize_database


def test_user_report_is_stored_and_only_admin_can_manage_it(tmp_path):
    database_path = tmp_path / "trusttrace.db"

    class TestConfig:
        ENVIRONMENT = "testing"
        LOG_LEVEL = "INFO"
        CORS_ALLOWED_ORIGINS = "*"
        MAX_CONTENT_LENGTH_BYTES = 100000
        SQLITE_DATABASE_PATH = str(database_path)

    app = create_app(TestConfig)
    client = app.test_client()

    def register(email, name):
        response = client.post(
            "/api/auth/register",
            json={
                "name": name,
                "email": email,
                "password": "a strong example password",
            },
        )
        assert response.status_code == 201
        account = response.get_json()["data"]
        return account["token"], account["user"]["role"]

    user_token, user_role = register("member@example.test", "Member")
    admin_token, admin_role = register("divyams2937@gmail.com", "Administrator")
    assert user_role == "user"
    assert admin_role == "admin"

    connection = sqlite3.connect(str(database_path))
    try:
        connection.execute(
            "UPDATE users SET role = 'admin' WHERE email = 'member@example.test'"
        )
        connection.commit()
    finally:
        connection.close()

    user_headers = {"Authorization": f"Bearer {user_token}"}
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    submission = client.post(
        "/api/reports",
        headers=user_headers,
        data={
            "category": "Payment or UPI scam",
            "description": "A caller requested a payment to release a fake refund.",
            "suspiciousContact": "https://refund-check.example.test",
            "incidentDate": "2026-10-03",
            "financialLoss": "125.50",
        },
    )
    assert submission.status_code == 201
    report_id = submission.get_json()["data"]["reports"][0]["id"]

    denied_list = client.get("/api/admin/reports", headers=user_headers)
    denied_update = client.patch(
        f"/api/admin/reports/{report_id}",
        headers=user_headers,
        json={"status": "resolved"},
    )
    denied_details = client.get(
        f"/api/admin/reports/{report_id}", headers=user_headers
    )
    denied_stats = client.get("/api/admin/reports/stats", headers=user_headers)
    denied_users = client.get("/api/admin/users", headers=user_headers)
    assert denied_list.status_code == 403
    assert denied_update.status_code == 403
    assert denied_details.status_code == 403
    assert denied_stats.status_code == 403
    assert denied_users.status_code == 403
    assert client.get("/api/admin/reports").status_code == 401

    reports_response = client.get("/api/admin/reports", headers=admin_headers)
    reports = reports_response.get_json()["data"]["reports"]
    assert reports_response.status_code == 200
    assert len(reports) == 1
    report = reports[0]
    assert report["id"] == report_id
    assert report["category"] == "Payment or UPI scam"
    assert report["description"] == "A caller requested a payment to release a fake refund."
    assert report["suspicious_url"] == "https://refund-check.example.test"
    assert report["incident_date"] == "2026-10-03"
    assert report["financial_loss"] == 125.5
    assert report["status"] == "pending"
    assert report["user_id"] == submission.get_json()["data"]["reports"][0]["user_id"]
    assert "email" not in report
    assert reports_response.get_json()["data"]["pagination"]["total"] == 1

    details = client.get(f"/api/admin/reports/{report_id}", headers=admin_headers)
    assert details.status_code == 200
    assert details.get_json()["data"]["report"] == report

    filtered = client.get(
        "/api/admin/reports?status=pending&category=Payment+or+UPI+scam&search=refund",
        headers=admin_headers,
    )
    assert [item["id"] for item in filtered.get_json()["data"]["reports"]] == [report_id]

    rejected = client.patch(
        f"/api/admin/reports/{report_id}",
        headers=admin_headers,
        json={"status": "rejected"},
    )
    assert rejected.status_code == 200
    under_review = client.patch(
        f"/api/admin/reports/{report_id}",
        headers=admin_headers,
        json={"status": "under_review"},
    )
    assert under_review.status_code == 200

    by_status = client.get(
        "/api/admin/reports?status=under_review",
        headers=admin_headers,
    )
    assert by_status.get_json()["data"]["reports"][0]["status"] == "under_review"
    assert client.get(
        f"/api/admin/reports/{report_id}", headers=admin_headers
    ).get_json()["data"]["report"]["status"] == "under_review"
    summary = client.get("/api/admin/summary", headers=admin_headers)
    summary_data = summary.get_json()["data"]["summary"]
    assert summary_data["users"] == 2
    assert summary_data["analyses"] == 0
    assert summary_data["reports"] == 1
    assert summary_data["report_status_counts"] == {
        "pending": 0,
        "under_review": 1,
        "resolved": 0,
        "rejected": 0,
    }
    report_stats = client.get("/api/admin/reports/stats", headers=admin_headers)
    assert report_stats.get_json()["data"]["stats"] == {
        "total": 1,
        "by_status": summary_data["report_status_counts"],
    }


def test_admin_user_management_is_private_and_uses_real_user_related_records(tmp_path):
    database_path = tmp_path / "users.db"

    class TestConfig:
        ENVIRONMENT = "testing"
        LOG_LEVEL = "INFO"
        CORS_ALLOWED_ORIGINS = "*"
        MAX_CONTENT_LENGTH_BYTES = 100000
        SQLITE_DATABASE_PATH = str(database_path)

    app = create_app(TestConfig)
    client = app.test_client()

    def register(email, name):
        response = client.post(
            "/api/auth/register",
            json={"name": name, "email": email, "password": "a strong example password"},
        )
        assert response.status_code == 201
        account = response.get_json()["data"]
        return account["token"], account["user"]

    user_token, new_user = register("new.member@example.test", "New Member")
    admin_token, _ = register("divyams2937@gmail.com", "Administrator")
    user_headers = {"Authorization": f"Bearer {user_token}"}
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    assert client.get("/api/admin/users", headers=user_headers).status_code == 403
    assert client.get(
        f"/api/admin/users/{new_user['id']}", headers=user_headers
    ).status_code == 403

    analysis = client.post(
        "/api/analyses",
        headers=user_headers,
        json={
            "analysis_type": "text",
            "submitted_content": "A test message",
            "risk_score": 12,
            "risk_level": "LOW",
            "result": {"message": "Low risk"},
        },
    )
    assert analysis.status_code == 201
    quiz = client.post(
        "/api/quiz/results",
        headers=user_headers,
        json={"score": 4, "total": 5, "category": "Phishing", "answers": [0, 1, 1, 0, 1]},
    )
    assert quiz.status_code == 201
    report = client.post(
        "/api/reports",
        headers=user_headers,
        data={"category": "Fake job", "description": "A job listing requested a fee."},
    )
    assert report.status_code == 201

    users_response = client.get(
        "/api/admin/users?search=NEW+MEMBER&status=active&limit=1&page=1",
        headers=admin_headers,
    )
    assert users_response.status_code == 200
    users_data = users_response.get_json()["data"]
    assert users_data["pagination"]["total"] == 1
    assert users_data["users"][0] == {
        "id": new_user["id"],
        "name": "New Member",
        "email": "new.member@example.test",
        "created_at": new_user["created_at"],
        "status": "active",
        "analysis_count": 1,
        "report_count": 1,
    }
    sensitive_fields = {
        "password",
        "password_hash",
        "password_salt",
        "password_iterations",
        "token",
        "session_token",
    }
    assert sensitive_fields.isdisjoint(users_data["users"][0])

    details_response = client.get(
        f"/api/admin/users/{new_user['id']}", headers=admin_headers
    )
    assert details_response.status_code == 200
    details = details_response.get_json()["data"]
    assert details["user"]["id"] == new_user["id"]
    assert details["user"]["analysis_count"] == 1
    assert details["user"]["report_count"] == 1
    assert len(details["quiz_scores"]) == 1
    assert {
        key: details["quiz_scores"][0][key]
        for key in ("category", "score", "total")
    } == {"category": "Phishing", "score": 4, "total": 5}
    assert sensitive_fields.isdisjoint(details["user"])
    assert "answers_json" not in details["quiz_scores"][0]

    all_users = client.get("/api/admin/users?limit=1&page=1", headers=admin_headers)
    assert all_users.get_json()["data"]["pagination"] == {
        "page": 1,
        "limit": 1,
        "total": 2,
        "pages": 2,
    }
    summary = client.get("/api/admin/summary", headers=admin_headers)
    assert summary.get_json()["data"]["summary"]["users"] == 2
    assert summary.get_json()["data"]["summary"]["analyses"] == 1
    assert summary.get_json()["data"]["summary"]["reports"] == 1


def test_existing_reports_are_migrated_to_the_management_schema(tmp_path):
    database_path = tmp_path / "legacy.db"
    connection = sqlite3.connect(str(database_path))
    connection.executescript(
        """
        CREATE TABLE users (
            id INTEGER PRIMARY KEY,
            email TEXT NOT NULL UNIQUE,
            password_hash BLOB NOT NULL,
            password_salt BLOB NOT NULL,
            password_iterations INTEGER NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE scam_reports (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            details TEXT NOT NULL,
            source_url TEXT,
            created_at TEXT NOT NULL
        );
        """
    )
    connection.execute(
        """
        INSERT INTO users
            (id, email, password_hash, password_salt, password_iterations, created_at)
        VALUES (1, 'legacy@example.test', X'00', X'00', 600000, '2026-01-01T00:00:00+00:00')
        """
    )
    connection.execute(
        """
        INSERT INTO scam_reports (id, user_id, title, details, source_url, created_at)
        VALUES (
            1,
            1,
            'Payment scam',
            'A legacy report description that should remain available.',
            'https://legacy.example.test',
            '2026-01-01T00:00:00+00:00'
        )
        """
    )
    connection.commit()
    connection.close()

    initialize_database(database_path)

    connection = sqlite3.connect(str(database_path))
    try:
        user_columns = {row[1] for row in connection.execute("PRAGMA table_info(users)")}
        columns = {row[1] for row in connection.execute("PRAGMA table_info(scam_reports)")}
        assert "status" in user_columns
        assert {
            "id",
            "user_id",
            "category",
            "description",
            "suspicious_url",
            "created_at",
            "status",
        }.issubset(columns)
        row = connection.execute(
            """
            SELECT category, description, suspicious_url, status
            FROM scam_reports WHERE id = 1
            """
        ).fetchone()
        account_status = connection.execute(
            "SELECT status FROM users WHERE id = 1"
        ).fetchone()[0]
    finally:
        connection.close()

    assert row == (
        "Payment scam",
        "A legacy report description that should remain available.",
        "https://legacy.example.test",
        "pending",
    )
    assert account_status == "active"
