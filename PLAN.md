# Project Plan — Analyse de Données (ACP · AFC · ACM) → ML App

**Student:** RAMI Zohair — ENSAM Casablanca, CI2 IAGI 2026-2027
**Brief:** `RAMI Zohair.docx.pdf`

The project has two phases:

1. **Phase 1: the professor's project.** Answer the 29 questions of the brief on `DataSet3` (40 respondents). This is the graded part, so it is finished first.
2. **Phase 2: the extension.** Apply the same methodology to a large real dataset (Airline Passenger Satisfaction, about 130k passengers), add an ML model that predicts satisfaction and explains why, and deploy it as a web app (FastAPI + React on Vercel).

The final deliverable is one report covering both phases, plus the link to the deployed app.

---

## Phase 1 — Professor's project (DataSet3)

### Dataset

`DataSet3.xlsx - Donnees_Originales.csv`: **n = 40**, 12 columns.

| Column | Type | Meaning |
|---|---|---|
| `N` | id | Respondent number |
| `SEX` | categorical (1, 2) | Sex |
| `Tr_Age` | ordinal (1–6) | Age bracket |
| `Stsoc` | categorical (1–3) | Marital status (situation matrimoniale) |
| `Cat_Nsco` | ordinal (1–3) | Education level |
| `Cat_fct` | categorical (1–3) | Job category |
| `PDA`, `RPM`, `RSP`, `CBA`, `SAR`, `FAM` | Likert 1–5 | Questionnaire items |

> **No codebook (part of the exercise):** the variables are treated by their codes, and the structure is derived from the data.
> - **Q1 (reversed items):** detected statistically. An item correlated negatively with most others is a candidate for `6 − X`, confirmed if Cronbach's alpha improves.
>   - First look: **RPM** correlates negatively with CBA (−0.40) and SAR (−0.45), so it's the main candidate.
> - **Q4 (item groups):** defined from correlations, then confirmed by the ACP.
> - **Dimension names:** neutral, e.g. "Dimension 1 (CBA, SAR, FAM)". State this choice in the report.
>
> Small categories to watch: Stsoc = 3 (3 people), Tr_Age 4–5 (2 each), Cat_Nsco = 1 (4).

### Notebook structure

There is one notebook per part. Each part saves its output, and the next part loads it.

| Notebook | Brief questions | Output |
|---|---|---|
| `preprocessing.ipynb` | Q1–Q4: recoding, distributions, correlations, internal consistency | `data_clean.csv` |
| `acp.ipynb` | Q5–Q17: standardization, KMO, eigenvalues, Varimax, loadings, cos², contributions, correlation circle, Welch t-test + Cohen's d by sex | `dimensions.csv` (items per dimension) |
| `afc.ipynb` | Q18–Q23: mean scores → faible / moyen / élevé, contingency tables, χ², profiles, residuals, AFC for **Sexe × Dim2** and **Stsoc × Dim2** | `scores_categories.csv` |
| `acm.ipynb` | Q24–Q29: disjunctive table, Burt table, ACM (Dim1 + Dim2 active, Sexe + Stsoc supplementary), maps, ≥ 3 profiles | figures |

### Key rules from the brief
- KMO: < 0.50 insufficient · 0.60–0.70 acceptable · 0.70–0.80 satisfactory · 0.80–0.90 very good · > 0.90 excellent. A low individual KMO is **discussed**, not automatically removed.
- Choose the number of components using the elbow, Kaiser, cumulative variance and interpretability.
- Keep enough components to explain **65–75%** of the variance for the AFC part.
- Group items with |loading| ≥ 0.40 on the rotated axes and flag cross-loadings.
- Do not confuse loadings, contributions and cos².
- Only name a component if several coherent items support it.
- The AFC uses **mean scores** `S_id = (1/p_d) Σ X_ij`, not ACP factor scores.
  - Categories: faible 1–2.33 · moyen 2.34–3.67 · élevé 3.68–5.
- With only two modalities (e.g. sex) there is just **one axis**, so use a 1-D representation.

### Expected difficulties (to discuss in the report, not hide)
- **Only 6 items.** The ACP structure will be thin, and the KMO may be mediocre.
- **n = 40.** Expected counts < 5 in the contingency tables, especially Stsoc 3×3, so the χ² conditions will likely fail. Remedies: merge modalities or use Fisher's exact test, and discuss.
- Some categories may be empty, e.g. no one in "faible" for a dimension.

### Tools
Python, pandas, numpy, matplotlib/seaborn, scipy, scikit-learn, `factor_analyzer` (KMO, Varimax), `prince` (CA/MCA) or a manual SVD implementation, `pingouin` (Cronbach, Welch).

---

## Phase 2 — Extension: Airline Passenger Satisfaction

### Why this dataset
It has the same structure as the professor's data, at scale, **plus a real outcome to predict**:

| Professor's project | Airline dataset |
|---|---|
| Likert items 1–5 | 14 service ratings 0–5 (0 = not applicable) |
| Sociodemographics | Gender, Age, Customer Type, Type of Travel, Class |
| 40 respondents | ~130,000 passengers |
| No outcome | **`satisfaction`**: satisfied vs neutral/dissatisfied |

Source: Kaggle, "Airline Passenger Satisfaction" (train ≈ 104k + test ≈ 26k).
Also includes flight distance and departure/arrival delays.
Limitation: the original source isn't well documented, so mention it in the report.

> First step: download and inspect the dataset to confirm it's as clean as expected (missing values, the "0 = N/A" ratings, class balance).

### 2a. Same pipeline as Phase 1
- **Preprocessing:** treat `0` as missing (not applicable), then impute or exclude it. Handle the missing `Arrival Delay` values, check the distributions, correlations and Cronbach's alpha.
- **ACP:** expect interpretable dimensions such as *In-flight comfort*, *Digital / booking services* and *Ground / airport service*, using KMO, Varimax and loadings.
- **Welch t-test:** dimension scores by gender, and by type of travel.
- **AFC:** e.g. Gender × Dim2, Class × Dim2, Type of Travel × Dim2. With n = 130k the χ² test is always significant, so **interpret effect sizes** (Cramér's V) and residuals, not just p-values.
- **ACM:** passenger profiles, e.g. "demanding business traveler" or "price-focused leisure traveler".

### 2b. Machine learning

**Main model: predict satisfaction.**
- Target: `satisfaction` (binary).
- Inputs: the 14 service ratings, demographics, travel info, delays.
- Models: Logistic Regression (baseline, interpretable), then Random Forest / XGBoost or LightGBM.
- Evaluation: train/test split (the dataset's own split) and cross-validation. Metrics: accuracy, F1, ROC-AUC, confusion matrix.
- **Explainability:** SHAP values, to show which services push a given passenger toward satisfied or not satisfied.
- Compare: model on raw items vs model on ACP dimension scores, i.e. what the dimensionality reduction costs or gains.

**Secondary: profile assignment.**
Assign a new passenger to one of the ACM/clustering profiles.

> ⚠️ **No target leakage:** the target must be a real outcome (`satisfaction`), never a score computed from the inputs themselves.

### 2c. The app

**Backend: FastAPI (Python).**
- `POST /predict`: passenger info + ratings → satisfaction probability + top reasons (SHAP).
- `POST /simulate`: "what if service X improves by +1 star" → new satisfaction rate.
- `GET /analysis`: precomputed ACP / AFC / ACM results for the charts.
- `GET /profiles`: profile descriptions.
- The model is saved with `joblib`.
- Hosting: **Render or Hugging Face Spaces** (Vercel's Python functions struggle with the size of numpy + sklearn).
- Note: free tiers sleep, so the first request can take about 30 s.

**Frontend: React (Vite) on Vercel.**
1. **Predict:** fill in a passenger profile and ratings → probability of being satisfied plus the main reasons.
2. **What-if simulator:** improve a service and see the effect on overall satisfaction, which shows where to invest.
3. **Analysis:** the data-analysis work, i.e. scree plot, correlation circle, AFC maps, ACM profiles, and insights like "business travelers care about X, leisure travelers about Y".

**Target user:** an airline manager deciding which services to improve.

---

## Final report

1. **Part 1: Projet d'analyse de données.** Q1–Q29 on DataSet3, in French, following the brief's order.
2. **Part 2: Passage à l'échelle.** Why a larger dataset, the same methodology on airline data, and a comparison of the findings.
3. **Part 3: Modélisation et application.** ML models, evaluation, explainability, app architecture, link.
4. **Limits and conclusion.**

---

## Roadmap

- [x] Phase 1: `preprocessing.ipynb` (Q1–4)
- [x] Phase 1: `acp.ipynb` (Q5–17)
- [x] Phase 1: `afc.ipynb` (Q18–23)
- [x] Phase 1: `acm.ipynb` (Q24–29)
- [ ] Phase 1: write the report (part 1)
- [ ] Phase 2: download and inspect the Airline dataset
- [ ] Phase 2: preprocessing + ACP + AFC + ACM on the Airline data
- [ ] Phase 2: train, evaluate and explain the ML models
- [ ] Phase 2: FastAPI backend + deploy
- [ ] Phase 2: React frontend + deploy on Vercel
- [ ] Final report + send the link
