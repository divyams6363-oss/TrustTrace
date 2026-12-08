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
