from fastapi.testclient import TestClient

from app.main import app
from app.schemas import Passenger

client = TestClient(app)
EXAMPLE = Passenger.model_config["json_schema_extra"]["example"]


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_predict():
    body = client.post("/predict", json=EXAMPLE).json()
    assert 0 <= body["probability_satisfied"] <= 1
    assert len(body["top_reasons"]) == 5
    assert len(body["contributions"]) == 21
    assert set(body["themes"]) == {"Comfort", "Convenience", "Staff", "Boarding"}


def test_better_wifi_raises_satisfaction():
    low = client.post("/predict", json={**EXAMPLE, "inflight_wifi_service": 1}).json()
    high = client.post("/predict", json={**EXAMPLE, "inflight_wifi_service": 5}).json()
    assert high["probability_satisfied"] > low["probability_satisfied"]


def test_invalid_rating_rejected():
    assert client.post("/predict", json={**EXAMPLE, "seat_comfort": 7}).status_code == 422


def test_insights():
    body = client.get("/insights").json()
    assert body["metrics"]["test_accuracy"] > 0.9
    assert len(body["profiles"]) == 4
