import json
import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import model
from .schemas import Passenger

app = FastAPI(
    title="Airline Satisfaction API",
    description="Predicts passenger satisfaction and explains the prediction.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

INSIGHTS = json.loads((Path(__file__).parent / "insights.json").read_text())


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict")
def predict(passenger: Passenger):
    return model.predict(passenger)


@app.get("/insights")
def insights():
    return INSIGHTS
