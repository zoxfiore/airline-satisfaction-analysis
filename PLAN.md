# Project Plan and Handoff

**Student:** RAMI Zohair, ENSAM Casablanca, CI2 IAGI 2026-2027
**Repo:** https://github.com/zoxfiore/airline-satisfaction-analysis
**App name:** AirSense

This file is the handoff for a new session: what is done, where everything is, the key numbers, and what is left.

---

## 1. Status

| Part | Status |
|---|---|
| Phase 1: professor's project (Q1–Q29 on DataSet3) | ✅ Done |
| Phase 2: airline analysis (preprocessing, ACP, AFC, ACM) | ✅ Done |
| Phase 2: ML model + SHAP | ✅ Done, model saved |
| Backend (FastAPI) | ✅ Done, 5 tests pass |
| Frontend (React + Vite) | ✅ Done, tested locally |
| Deployment (Render + Vercel) | ⬜ To do |
| Short report for the professor | ⬜ To do |
| README.md | ⬜ To do |

---

## 2. Structure

```
projet/
├── PLAN.md                     ← this file
├── requirements.txt            ← notebook packages (add `shap`)
├── .venv/                      ← notebook environment (Python 3.12, not in git)
├── phase1-prof/
│   ├── docs/RAMI Zohair.docx.pdf   ← the brief (29 questions, in French)
│   ├── data/raw/               ← DataSet3 (40 respondents, 6 Likert items)
│   ├── data/processed/         ← data_clean, dimensions, scores_acp, scores_categories
│   └── notebooks/01_preprocessing → 02_acp → 03_afc → 04_acm   (in French)
├── phase2-airline/
│   ├── data/raw/               ← Kaggle train.csv / test.csv (NOT in git)
│   ├── data/processed/         ← cleaned, scores, profiles CSVs (NOT in git)
│   ├── notebooks/preprocessing → ACP → AFC → ACM → ML   (in English)
│   ├── ml/models/model.joblib  ← trained pipeline (in git, 378 KB)
│   ├── backend/                ← FastAPI (own .venv, Python 3.12)
│   └── frontend/               ← React + Vite
└── report/                     ← empty, the report goes here
```

Data source: https://www.kaggle.com/datasets/teejmahal20/airline-passenger-satisfaction

---

## 3. Phase 1 results (professor's project, DataSet3, n = 40)

- **Preprocessing:** RPM detected as reversed (negative correlations with CBA −0.40 and SAR −0.45) and recoded 6 − X; alpha 0.39 → 0.49. Group RPM-CBA-SAR α = 0.68.
- **ACP:** KMO = 0.59 (médiocre), Bartlett p = 0.005. 3 components kept (71.9%, brief asks 65–75%). After Varimax: **Dim1 = RPM, CBA, SAR**; **Dim2 = PDA, FAM**; C3 = RSP alone (not interpreted).
- **Welch (sex):** significant on Dim1 (p = 0.04, d = 0.61), not on Dim2 (p = 0.16).
- **AFC:** Sexe × Dim2 not significant (p = 0.69); Stsoc × Dim2 not significant (p = 0.32), a trend driven by Stsoc = 3 (3 people). Chi² conditions violated (small sample), permutation p-values used.
- **ACM:** 3 profiles: moderate (50%), high (37.5%), low on Dim1 (12.5%).
- No codebook was provided: variables are treated by their codes.

## 4. Phase 2 results (airline, ~95,700 train / ~23,900 test)

- **Preprocessing:** dropped `id`, `Unnamed: 0`, `Arrival Delay` (r ≈ 0.96 with Departure Delay, which also removed all missing values). Ratings of 0 mean "not applicable": rows with a 0 dropped (7.9%; those passengers were slightly more satisfied, 52% vs 43%). Outliers in Flight Distance (2%) and Departure Delay (13.4%) kept: real values.
- **Alpha:** Comfort 0.874, Digital 0.807, Staff 0.801.
- **ACP:** KMO = 0.787. 4 components (68.1%). Themes after Varimax:
  - **Comfort:** Cleanliness, Food and drink, Seat comfort, Inflight entertainment
  - **Convenience:** Online booking, Gate location, Departure/Arrival time, Wifi
  - **Staff:** Inflight service, Baggage handling, On-board service, Leg room
  - **Boarding:** Online boarding, Checkin service
  - Cross-loadings: Wifi (C2/C4), Entertainment (C1/C3).
- **AFC:** Class × Comfort: V = 0.16, Business 57% high comfort vs 38% Eco; Eco Plus ≈ Eco. Gender × Convenience: no link (p = 0.086, V = 0.007).
- **ACM:** 4 theme levels active; class, travel type, customer type, gender, satisfaction supplementary. 4 profiles (K-means): Delighted 29% (85% satisfied), Good service weak convenience 32% (39%), Average weak staff 21% (21%), Poor experience 18% (7%). Satisfaction is the supplementary variable most linked to axis 1 (v-test 195).
- **ML (5-fold CV ROC-AUC):** Gradient Boosting 0.9946, Random Forest 0.9937, Logistic Regression 0.9624, LDA 0.9586, QDA 0.9579 (reg_param=0.1), Naive Bayes 0.9398.
- **Chosen model:** HistGradientBoostingClassifier in a pipeline (StandardScaler, log1p on skewed columns, OneHotEncoder). **Test: accuracy 96.4%, F1 0.958, ROC-AUC 0.995.** Catches 98.3% of unsatisfied passengers.
- **SHAP top factors:** Type of travel, Online boarding, Wifi, Customer type, Class.

---

## 5. Backend (`phase2-airline/backend`)

- `app/main.py`: `GET /health`, `POST /predict`, `GET /insights`. CORS origins from env var `ALLOWED_ORIGINS` (default `*`).
- `app/model.py`: loads `../ml/models/model.joblib` (override with env var `MODEL_PATH`), prediction, SHAP grouped by original feature, theme scores.
- `app/schemas.py`: input validation (ratings 1–5, choices as Literals), snake_case fields mapped to dataset columns.
- `app/insights.json`: precomputed metrics, top factors, profiles, class × comfort.
- `requirements.txt`: pinned versions (scikit-learn 1.10.0 must match the model).
- Run: `cd phase2-airline/backend && .venv/bin/uvicorn app.main:app --reload` → http://localhost:8000/docs
- Tests: `.venv/bin/python -m pytest -q` (5 pass).

## 6. Frontend (`phase2-airline/frontend`)

- React 18 + Vite 5, no UI library. White background, blue accent (`#0071ec`), sharp 4 px corners, system font, light mode only (user's choice). Original blue wing logo (`src/components/Logo.jsx`, `public/favicon.svg`).
- **Landing** (`src/pages/Landing.jsx`): full-screen photo hero (Unsplash, hotlinked, credited in footer), then the story: 4 themes, how it works, findings (SHAP, class × comfort), 4 profiles, opportunity callout.
- **Try** (`src/pages/Try.jsx`): questionnaire one question at a time (19 steps, keys 1–5, auto-advance), live prediction on the side, result page with reasons, "Biggest wins" (what-if with Apply), theme scores.
- API URL from `VITE_API_URL` (see `.env.example`); insights fall back to the bundled `src/insights.json` if the API is down.
- Run: `cd phase2-airline/frontend && npm install && npm run dev` → http://localhost:5173

---

## 7. What is left

### 7.1 Deployment
1. **Backend on Render** (free web service): root directory `phase2-airline/backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, Python 3.12 (set `PYTHON_VERSION=3.12.15`), health check `/health`. The model is loaded from `../ml/models/model.joblib`; check that Render keeps the parent folder when a root directory is set, otherwise set `MODEL_PATH` or copy the model. Free tier sleeps: the frontend already shows a "waking up" message.
2. **Frontend on Vercel:** root directory `phase2-airline/frontend`, framework Vite, env var `VITE_API_URL=<Render URL>`.
3. Set `ALLOWED_ORIGINS=<Vercel URL>` on Render.
4. Test the live site end to end.

### 7.2 Short report for the professor (in French, not too long)
- Part 1: the professor's project (Q1–Q29), short answers with the key numbers from section 3.
- Part 2: extension to the airline dataset: same method, results from section 4.
- Part 3: ML model, evaluation, SHAP, app architecture and link.
- Limits and conclusion.
- Put it in `report/`.

### 7.3 README.md
What the project is, structure, how to get the data, how to run notebooks / backend / frontend, key results, live link.

### 7.4 Small cleanups
- Add `shap` to the root `requirements.txt`.
- Phase 2 `preprocessing.ipynb` and `ML.ipynb` were run out of order: Restart and Run All before delivering.

## 8. Working notes for the next session
- The user is a beginner in ACP/AFC/ACM: explain simply and briefly, with small examples.
- **VS Code overwrites files:** before editing a notebook, make sure it is saved and closed in VS Code (and Auto Save is on), otherwise unsaved VS Code buffers come back over the edited file.
- Don't commit or push without the user asking.
