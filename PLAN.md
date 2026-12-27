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
| Backend (FastAPI) | ✅ Done, 11 tests pass |
| Frontend (React + Vite) | ✅ Done, tested locally |
| "Best offer" endpoint + Try page reframe | ✅ Done (section 7.0), tested in the browser |
| Deployment (Render + Vercel) | ✅ Done: app https://airline-satisfaction-analysis.vercel.app · API https://airsense-api-1c5n.onrender.com |
| Short report for the professor | ✅ Done: `report/Rapport_RAMI_Zohair_AirSense.pdf` (3 pages, French, Pr. Sarah AOUHASSI) |
| README.md | ✅ Done |
| Small cleanups (7.4) | ✅ Done: `shap` in requirements, both notebooks re-run in order (model unchanged) |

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

- `app/main.py`: `GET /health`, `POST /predict`, `POST /recommend`, `GET /insights`. CORS origins from env var `ALLOWED_ORIGINS` (default `*`).
- `app/model.py`: loads `../ml/models/model.joblib` (override with env var `MODEL_PATH`), prediction, SHAP grouped by original feature, theme scores.
- `app/schemas.py`: input validation (ratings 1–5, choices as Literals), snake_case fields mapped to dataset columns. `PartialPassenger` = same with the 14 ratings optional (for `/recommend`).
- `/recommend` (in `model.py`): missing ratings filled with the training medians (`TYPICAL_RATINGS`, listed in `assumed`), 6 offers in `OFFERS` simulated in one batch, sorted by gain (tie → cheaper), best flagged `recommended` only if gain ≥ 0.5 pts, `reason` from SHAP.
- `app/insights.json`: precomputed metrics, top factors, profiles, class × comfort.
- `requirements.txt`: pinned versions (scikit-learn 1.10.0 must match the model).
- Run: `cd phase2-airline/backend && .venv/bin/uvicorn app.main:app --reload` → http://localhost:8000/docs
- Tests: `.venv/bin/python -m pytest -q` (11 pass).

## 6. Frontend (`phase2-airline/frontend`)

- React 18 + Vite 5, no UI library. White background, blue accent (`#0071ec`), sharp 4 px corners, system font, light mode only (user's choice). Original blue wing logo (`src/components/Logo.jsx`, `public/favicon.svg`).
- **Landing** (`src/pages/Landing.jsx`): full-screen photo hero (Unsplash, hotlinked, credited in footer), then the story: 4 themes, how it works, findings (SHAP, class × comfort), 4 profiles, opportunity callout.
- **Try** (`src/pages/Try.jsx`): "Simulate a passenger." intro, questionnaire one question at a time (19 steps, keys 1–5, auto-advance), ratings in trip order (booking, flight times, gate, check-in, boarding, Wi-Fi first). After those 6, an **Early warning** box in the side panel jumps to the result with the rest assumed. Unanswered ratings use the same medians as the backend (`TYPICAL_RATINGS` in `data.js`). Result page: **Best offer** card (recommended offer highlighted, others ranked with gain and cost, Apply, assumed list, honesty note), reasons, "Biggest wins", theme scores.
- API URL from `VITE_API_URL` (see `.env.example`); insights fall back to the bundled `src/insights.json` if the API is down.
- Run: `cd phase2-airline/frontend && npm install && npm run dev` → http://localhost:5173

---

## 7. What is left

### 7.0 New feature: "best offer" recommendation ✅ done

**Finding while building it: the model is not monotonic.** On 2,000 test passengers × 6 offers, about 13% of simulated offers give a negative gain, and about 2% lower satisfaction by more than 5 points (worst −88). Lounge (gate +1) and the Business upgrade cause most of the big drops. This is a quirk of the trees, not of the code. The endpoint reports these gains as they are and never recommends an offer with no gain. Possible fix: retrain with `monotonic_cst` (+1 on the 14 ratings) in `HistGradientBoostingClassifier`, check the test metrics barely move, re-save `model.joblib`. Mention this limit in the report either way.

Original spec, kept for reference:

**Why:** predicting satisfaction for a flight that already happened is weak on its own (the passenger could just be asked). The real value is for the **airline**: understand what drives satisfaction, simulate changes, and **choose the best action for a given passenger**, ideally **before they land** using only what is already known (booking, check-in, boarding, wifi…).

**Backend: `POST /recommend`**
- **Input:** the same passenger as `/predict`, but the 14 ratings are **optional** (early in the trip only some are known). Missing ratings are filled with a typical value (e.g., the training median) and the response says which ones were assumed.
- **A fixed catalogue of offers**, each simulated as a change to the passenger's features, with a cost tier (low / medium / high). Suggested catalogue:

  | Offer | Simulated change | Cost |
  |---|---|---|
  | Free Wi-Fi pass | Inflight wifi → 5 | low |
  | Priority boarding / fast track | Online boarding → 5, Checkin → 5 | low |
  | Meal or drink voucher | Food and drink → 5 | low |
  | Extra-legroom seat | Leg room → 5, Seat comfort +1 | medium |
  | Lounge access | Food and drink +1, Gate location +1 | medium |
  | Upgrade to Business | Class → Business | high |

  Never lower a rating; cap at 5. An offer whose ratings are already at 5 gives no gain.
- **Output:** current probability, then each offer with its new probability, **gain in points**, cost tier, and a `recommended` flag on the best one (highest gain; break ties with the lower cost; optionally rank by gain per cost tier). Also return a short `reason` built from SHAP (e.g., "Wi-Fi rated 2/5 is the main negative factor").
- Add tests: offers never decrease satisfaction for an improved rating, the best offer is flagged, and partial input works.
- Be honest in the UI and the report: offers are **simulated as rating improvements** (an assumption), not measured effects.

**Frontend**
- **Reframe the Try page** as an airline tool: title "Simulate a passenger." and subtitle along the lines of "Describe a flight the way a passenger would rate it, see what drives their satisfaction, and find the best offer to win them back." Update the landing copy to match.
- On the result page, add a **"Best offer"** card: the recommended offer highlighted, then the other offers ranked with gain and cost tier. Each can be applied to see the new prediction (reuse the existing "Apply" pattern).
- Optional: an **"Early warning" mode** where the user can stop after the services known before landing (booking, check-in, boarding, wifi) and get the best offer with the rest assumed.

### 7.1 Deployment
1. **Backend on Render** (free web service): root directory `phase2-airline/backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, Python 3.12 (set `PYTHON_VERSION=3.12.15`), health check `/health`. The model is loaded from `../ml/models/model.joblib`; check that Render keeps the parent folder when a root directory is set, otherwise set `MODEL_PATH` or copy the model. Free tier sleeps: the frontend already shows a "waking up" message.
2. **Frontend on Vercel:** root directory `phase2-airline/frontend`, framework Vite, env var `VITE_API_URL=<Render URL>`.
3. Set `ALLOWED_ORIGINS=<Vercel URL>` on Render.
4. Test the live site end to end.

### 7.2 Short report for the professor (in French, not too long)
- Part 1: the professor's project (Q1–Q29), short answers with the key numbers from section 3.
- Part 2: extension to the airline dataset: same method, results from section 4.
- Part 3: ML model, evaluation, SHAP, the "best offer" recommendation (prescriptive use), app architecture and link. Make the point that the model is mainly useful to understand and simulate, not only to predict.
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
