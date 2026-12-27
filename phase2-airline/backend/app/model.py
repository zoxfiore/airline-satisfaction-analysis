import os
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import shap

from .schemas import FIELD_TO_COLUMN, RATING_FIELDS, PartialPassenger, Passenger

MODEL_PATH = Path(os.getenv("MODEL_PATH", Path(__file__).resolve().parents[2] / "ml" / "models" / "model.joblib"))

THEMES = {
    "Comfort": ["Cleanliness", "Food and drink", "Seat comfort", "Inflight entertainment"],
    "Convenience": ["Ease of Online booking", "Gate location", "Departure/Arrival time convenient", "Inflight wifi service"],
    "Staff": ["Inflight service", "Baggage handling", "On-board service", "Leg room service"],
    "Boarding": ["Online boarding", "Checkin service"],
}

pipeline = joblib.load(MODEL_PATH)
prep = pipeline.named_steps["prep"]
explainer = shap.TreeExplainer(pipeline.named_steps["model"])


def _original_columns():
    columns = []
    for name, _, cols in prep.transformers_:
        if name == "remainder":
            continue
        if name == "cat":
            encoder = prep.named_transformers_["cat"]
            for col, cats, drop in zip(cols, encoder.categories_, encoder.drop_idx_):
                columns += [col] * (len(cats) - (drop is not None))
        else:
            columns += list(cols)
    return columns


TRANSFORMED_TO_ORIGINAL = _original_columns()


def to_frame(passenger: Passenger) -> pd.DataFrame:
    row = {FIELD_TO_COLUMN[k]: v for k, v in passenger.model_dump().items()}
    return pd.DataFrame([row])[list(prep.feature_names_in_)]


def theme_scores(row: pd.Series) -> dict:
    result = {}
    for name, cols in THEMES.items():
        score = round(float(row[cols].mean()), 2)
        level = "low" if score <= 2.33 else "medium" if score <= 3.67 else "high"
        result[name] = {"score": score, "level": level}
    return result


def _impact(X: pd.DataFrame) -> pd.Series:
    """SHAP values of one passenger, summed per original feature, strongest first."""
    values = explainer(prep.transform(X)).values[0]
    impact = pd.Series(values).groupby(TRANSFORMED_TO_ORIGINAL).sum()
    return impact.reindex(impact.abs().sort_values(ascending=False).index)


def predict(passenger: Passenger) -> dict:
    X = to_frame(passenger)
    proba = float(pipeline.predict_proba(X)[0, 1])
    impact = _impact(X)

    contributions = [
        {
            "feature": col,
            "value": X.iloc[0][col].item() if isinstance(X.iloc[0][col], np.generic) else X.iloc[0][col],
            "impact": round(float(v), 3),
            "effect": "increases" if v > 0 else "decreases",
        }
        for col, v in impact.items()
    ]

    return {
        "probability_satisfied": round(proba, 4),
        "prediction": "satisfied" if proba >= 0.5 else "neutral or dissatisfied",
        "themes": theme_scores(X.iloc[0]),
        "top_reasons": contributions[:5],
        "contributions": contributions,
    }


# Training medians, used for ratings that are not known yet.
TYPICAL_RATINGS = {
    "inflight_wifi_service": 3,
    "departure_arrival_time_convenient": 3,
    "ease_of_online_booking": 3,
    "gate_location": 3,
    "food_and_drink": 3,
    "online_boarding": 4,
    "seat_comfort": 4,
    "inflight_entertainment": 4,
    "on_board_service": 4,
    "leg_room_service": 4,
    "baggage_handling": 4,
    "checkin_service": 3,
    "inflight_service": 4,
    "cleanliness": 3,
}

COST_ORDER = {"low": 0, "medium": 1, "high": 2}

# Each offer is simulated as a change to the passenger: "set" raises a field to a value
# (never lowers it), "add" raises a rating by some points (capped at 5).
OFFERS = [
    {"id": "wifi", "name": "Free Wi-Fi pass", "cost": "low", "set": {"inflight_wifi_service": 5}},
    {"id": "priority", "name": "Priority boarding", "cost": "low", "set": {"online_boarding": 5, "checkin_service": 5}},
    {"id": "meal", "name": "Meal or drink voucher", "cost": "low", "set": {"food_and_drink": 5}},
    {"id": "legroom", "name": "Extra-legroom seat", "cost": "medium", "set": {"leg_room_service": 5}, "add": {"seat_comfort": 1}},
    {"id": "lounge", "name": "Lounge access", "cost": "medium", "add": {"food_and_drink": 1, "gate_location": 1}},
    {"id": "upgrade", "name": "Upgrade to Business", "cost": "high", "set": {"travel_class": "Business"}},
]

LABELS = {
    "inflight_wifi_service": "Wi-Fi",
    "online_boarding": "Online boarding",
    "checkin_service": "Check-in",
    "food_and_drink": "Food and drink",
    "leg_room_service": "Legroom",
    "seat_comfort": "Seat comfort",
    "gate_location": "Gate location",
    "travel_class": "Class",
}


def fill(partial: PartialPassenger) -> tuple[Passenger, list[str]]:
    data = partial.model_dump()
    assumed = [name for name in RATING_FIELDS if data[name] is None]
    for name in assumed:
        data[name] = TYPICAL_RATINGS[name]
    return Passenger(**data), assumed


def apply_offer(passenger: dict, offer: dict) -> dict:
    """The fields the offer changes, with their new values (only real changes)."""
    changes = {}
    for field, value in offer.get("set", {}).items():
        if field == "travel_class":
            if passenger[field] != value:
                changes[field] = value
        elif value > passenger[field]:
            changes[field] = value
    for field, points in offer.get("add", {}).items():
        value = min(5, passenger[field] + points)
        if value > passenger[field]:
            changes[field] = value
    return changes


def _reason(offer: dict, passenger: dict, impact: pd.Series, gain: float) -> str:
    fields = [*offer.get("set", {}), *offer.get("add", {})]
    if not apply_offer(passenger, offer):
        return "Already at the best level, nothing to gain."
    if gain < 0.5:
        return "Little or no effect for this passenger."
    negatives = {f: impact[FIELD_TO_COLUMN[f]] for f in fields if impact[FIELD_TO_COLUMN[f]] < 0}
    if not negatives:
        return "Improves a service that is not hurting this passenger much."
    field = min(negatives, key=negatives.get)
    value = passenger[field]
    shown = f"{value}/5" if field in RATING_FIELDS else value
    worst = impact[[FIELD_TO_COLUMN[f] for f in RATING_FIELDS] + [FIELD_TO_COLUMN["travel_class"]]].idxmin()
    if FIELD_TO_COLUMN[field] == worst:
        return f"{LABELS[field]} rated {shown} is the main negative factor." if field in RATING_FIELDS else f"{shown} class is the main negative factor."
    return f"{LABELS[field]} rated {shown} lowers satisfaction." if field in RATING_FIELDS else f"{shown} class lowers satisfaction."


def recommend(partial: PartialPassenger) -> dict:
    passenger, assumed = fill(partial)
    base = passenger.model_dump()
    X = to_frame(passenger)
    impact = _impact(X)

    variants = [Passenger(**{**base, **apply_offer(base, o)}) for o in OFFERS]
    frame = pd.concat([X] + [to_frame(v) for v in variants], ignore_index=True)
    probas = pipeline.predict_proba(frame)[:, 1]
    current = float(probas[0])

    offers = []
    for offer, proba in zip(OFFERS, probas[1:]):
        changes = apply_offer(base, offer)
        gain = round((float(proba) - current) * 100, 1)
        offers.append({
            "id": offer["id"],
            "name": offer["name"],
            "cost": offer["cost"],
            "changes": changes,
            "probability_satisfied": round(float(proba), 4),
            "gain": gain,
            "reason": _reason(offer, base, impact, gain),
            "recommended": False,
        })

    # Best = highest gain in points; a tie (same rounded gain) goes to the cheaper offer.
    offers.sort(key=lambda o: (-round(o["gain"]), COST_ORDER[o["cost"]], -o["probability_satisfied"]))
    if offers[0]["gain"] >= 0.5:
        offers[0]["recommended"] = True

    return {
        "probability_satisfied": round(current, 4),
        "prediction": "satisfied" if current >= 0.5 else "neutral or dissatisfied",
        "assumed": assumed,
        "offers": offers,
    }
