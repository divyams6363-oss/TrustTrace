def test_create_report_without_database(client):
    response = client.post(
        "/api/reports",
        json={"report_type": "text", "data": {"risk_score": 80}},
        headers={"Authorization": "Bearer test-token"},
    )
    assert response.status_code in {401, 503}
    assert response.get_json()["success"] is False


def test_history_without_database(client):
    response = client.get("/api/history")
    assert response.status_code in {401, 503}
    assert response.get_json()["success"] is False
