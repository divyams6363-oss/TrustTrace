def test_home(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.get_json()["project"] == "TrustTrace"


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.get_json()["data"]
    assert data["status"] == "healthy"
    assert data["database_configured"] is False
