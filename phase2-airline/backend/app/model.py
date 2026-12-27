import os
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import shap

from .schemas import FIELD_TO_COLUMN, Passenger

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


def predict(passenger: Passenger) -> dict:
    X = to_frame(passenger)
    proba = float(pipeline.predict_proba(X)[0, 1])

    values = explainer(prep.transform(X)).values[0]
    impact = pd.Series(values).groupby(TRANSFORMED_TO_ORIGINAL).sum()
    impact = impact.reindex(impact.abs().sort_values(ascending=False).index)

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
