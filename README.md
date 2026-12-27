# AirSense: Airline Passenger Satisfaction

**Live app: https://airline-satisfaction-analysis.vercel.app**
API: https://airsense-api-1c5n.onrender.com ([docs](https://airsense-api-1c5n.onrender.com/docs)) · the free server sleeps, so the first answer can take about 30 seconds.

A data analysis project from ENSAM Casablanca (CI2 IAGI, 2026-2027), by Zohair Rami, in two phases:

1. **The assigned project:** factor analysis (ACP, AFC, ACM) on a 40-person questionnaire.
2. **The extension:** the same method on 95,704 real airline passengers, a machine learning model, and a web app that predicts satisfaction, explains it, and recommends the best offer.

## Phase 1: questionnaire analysis (DataSet3, 40 respondents, 6 Likert items)

- **Preprocessing:** one reversed item (RPM) detected from its negative correlations and recoded (6 − X); internal consistency checked with Cronbach's alpha.
- **ACP:** KMO = 0.59. 3 components kept (71.9% of the variance). After Varimax, 2 interpretable dimensions: Dim1 (RPM, CBA, SAR) and Dim2 (PDA, FAM).
- **Welch test:** a significant difference by sex on Dim1 (p = 0.04, d = 0.61).
- **AFC:** no significant link between Dim2 and sex or marital status.
- **ACM:** 3 respondent profiles.

## Phase 2: airline satisfaction (Kaggle, 95,704 train / 23,863 test)

- **Preprocessing:**
  - dropped the ID columns and Arrival Delay (redundant with Departure Delay, r ≈ 0.96);
  - removed ratings of 0 ("not applicable", 7.9% of passengers);
  - kept outliers, since they are real flights.
- **ACP:** KMO = 0.79. 14 services become 4 themes (68% of the information):
  - **Comfort:** cleanliness, food, seat, entertainment
  - **Convenience:** online booking, gate, flight times, wifi
  - **Staff:** cabin crew, baggage, on-board service, legroom
  - **Boarding:** online boarding, check-in
- **AFC:** business class rates comfort much higher (57% "high" vs 38% in Eco), and Eco Plus is almost the same as Eco. Gender has no link with convenience.
- **ACM:** 4 passenger profiles:
  - Delighted (29% of passengers, 85% satisfied)
  - Good service, weak convenience (32%, 39%)
  - Average, weak staff (21%, 21%)
  - Poor experience (18%, 7%)

## Machine learning

- 6 models compared with 5-fold cross-validation: Gradient Boosting, Random Forest, Logistic Regression, LDA, QDA, Naive Bayes.
- **Chosen model: Gradient Boosting.** On the test set: 96.4% accuracy, F1 0.958, ROC-AUC 0.995. It catches 98.3% of unsatisfied passengers.
- Explanations with SHAP. The main drivers are type of travel, online boarding, wifi, customer loyalty and class.

## The app

- **Backend (FastAPI, on Render):**
  - `POST /predict`: probability + top reasons + theme scores
  - `POST /recommend`: simulates offers (Wi-Fi pass, priority boarding, upgrade…) and flags the best one; works with partial ratings
  - `GET /insights`: the analysis results
  - `GET /health`
- **Frontend (React + Vite, on Vercel):**
  - a landing page that tells the whole story;
  - a step-by-step questionnaire with a live prediction, and an "early warning" mode that stops after the services known before landing;
  - a result page with the reasons, the best offer and the four themes.

## Structure

```
phase1-prof/      the assigned project (notebooks in French)
phase2-airline/   notebooks, ml/models, backend, frontend
report/           the report (French)
```

## Run it

**Notebooks.** Download the [Kaggle data](https://www.kaggle.com/datasets/teejmahal20/airline-passenger-satisfaction) (`train.csv`, `test.csv`) into `phase2-airline/data/raw/`, then:

```bash
python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

Run the Phase 2 notebooks in order: preprocessing → ACP → AFC → ACM → ML.

**Backend** (http://localhost:8000/docs):

```bash
cd phase2-airline/backend
python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload
.venv/bin/python -m pytest -q
```

**Frontend** (http://localhost:5173). It calls `http://localhost:8000` by default; set `VITE_API_URL` to use another API (see `.env.example`).

```bash
cd phase2-airline/frontend
npm install && npm run dev
```

## Limits

- Phase 1 has only 40 respondents, so its results are exploratory.
- The offers are simulated as better ratings, which is an assumption, not a measured effect.
- The model is not monotonic everywhere: in rare cases, a better rating lowers the predicted satisfaction. The app shows these gains as they are and never recommends such an offer.
