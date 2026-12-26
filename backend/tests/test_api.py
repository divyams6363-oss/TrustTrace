from app import create_app


def test_missing_text_field(client):
    response = client.post("/api/analyze/text", json={})
    assert response.status_code == 400
    assert response.get_json()["success"] is False


def test_invalid_json_format(client):
    response = client.post(
        "/api/analyze/url",
        data="not-json",
        content_type="text/plain",
    )
    assert response.status_code == 400


def test_app_missing_fields_is_valid_heuristic_request(client):
    response = client.post("/api/analyze/app", json={"permissions": []})
    assert response.status_code == 200
    assert "risk_score" in response.get_json()["data"]


def test_text_analysis_api_returns_weighted_phishing_score(client):
    response = client.post(
        "/api/analyze/text",
        json={
            "message": (
                "URGENT! Your bank account will be blocked today. Your KYC has expired. "
                "Verify your account immediately using the link below. Share your OTP to "
                "prevent account suspension."
            )
        },
    )

    assert response.status_code == 200
    result = response.get_json()["data"]
    assert result["risk_score"] == 90
    assert result["risk_level"] == "HIGH"
    assert result["risk_breakdown"]["combination_bonus"] == 9


def test_malformed_url_is_returned_as_an_analysis(client):
    response = client.post("/api/analyze/url", json={"url": "https://example.com:invalid"})
    assert response.status_code == 200
    assert "invalid_format" in {
        signal["id"] for signal in response.get_json()["data"]["detected_signals"]
    }


def test_registered_account_and_session_survive_app_restart(tmp_path):
    class DatabaseConfig:
        ENVIRONMENT = "testing"
        LOG_LEVEL = "INFO"
        CORS_ALLOWED_ORIGINS = "*"
        MAX_CONTENT_LENGTH_BYTES = 100000
        SQLITE_DATABASE_PATH = str(tmp_path / "trusttrace.db")

    app = create_app(DatabaseConfig)
    response = app.test_client().post(
        "/api/auth/register",
        json={
            "name": "Test Member",
            "email": "member@example.test",
            "password": "a strong example password",
        },
    )
    assert response.status_code == 201
    token = response.get_json()["data"]["token"]

    client = app.test_client()
    detection = client.post(
        "/api/analyze/url",
        json={"url": "https://example.test"},
    ).get_json()["data"]
    authorization = {"Authorization": f"Bearer {token}"}
    saved_analysis = client.post(
        "/api/analyses",
        headers=authorization,
        json={
            "analysis_type": "url",
            "submitted_content": "https://example.test",
            "risk_score": detection["risk_score"],
            "risk_level": detection["risk_level"],
            "result": detection,
        },
    )
    assert saved_analysis.status_code == 201
    saved_scan = client.post(
        "/api/history/scans",
        headers=authorization,
        json={
            "submitted_content": "https://example.test",
            "result": detection,
            "verdict": detection["risk_level"],
            "confidence": detection["risk_score"] / 100,
        },
    )
    assert saved_scan.status_code == 201

    restarted_app = create_app(DatabaseConfig)
    restarted_client = restarted_app.test_client()
    restored = restarted_client.get(
        "/api/auth/me",
        headers=authorization,
    )
    assert restored.status_code == 200
    assert restored.get_json()["data"]["user"]["email"] == "member@example.test"

    analyses = restarted_client.get("/api/analyses", headers=authorization)
    assert analyses.get_json()["data"]["analyses"][0]["submitted_content"] == "https://example.test"
    history = restarted_client.get("/api/history/scans", headers=authorization)
    assert history.get_json()["data"]["history"][0]["submitted_content"] == "https://example.test"
