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


PROFILE = {k: EXAMPLE[k] for k in ["gender", "customer_type", "age", "type_of_travel", "travel_class", "flight_distance", "departure_delay"]}


def test_recommend_flags_one_best_offer():
    body = client.post("/recommend", json=EXAMPLE).json()
    assert body["assumed"] == []
    offers = body["offers"]
    assert len(offers) == 6
    best = [o for o in offers if o["recommended"]]
    assert len(best) == 1 and best[0] is offers[0]
    assert best[0]["gain"] == max(o["gain"] for o in offers) > 0


def test_offers_never_lower_a_rating_or_go_above_5():
    body = client.post("/recommend", json=EXAMPLE).json()
    for offer in body["offers"]:
        for field, value in offer["changes"].items():
            if field != "travel_class":
                assert EXAMPLE[field] < value <= 5


def test_improved_rating_does_not_decrease_satisfaction():
    # Holds for this passenger; the model is not monotonic everywhere (see PLAN.md).
    body = client.post("/recommend", json=EXAMPLE).json()
    for offer in body["offers"]:
        assert offer["gain"] >= 0


def test_offer_at_max_gives_no_gain():
    body = client.post("/recommend", json={**EXAMPLE, "inflight_wifi_service": 5}).json()
    wifi = next(o for o in body["offers"] if o["id"] == "wifi")
    assert wifi["changes"] == {} and wifi["gain"] == 0 and not wifi["recommended"]


def test_recommend_with_partial_ratings():
    body = client.post("/recommend", json={**PROFILE, "online_boarding": 2, "inflight_wifi_service": 1}).json()
    assert len(body["assumed"]) == 12
    assert "online_boarding" not in body["assumed"] and "cleanliness" in body["assumed"]
    assert any(o["recommended"] for o in body["offers"])


def test_recommend_rejects_invalid_rating():
    assert client.post("/recommend", json={**PROFILE, "seat_comfort": 0}).status_code == 422
