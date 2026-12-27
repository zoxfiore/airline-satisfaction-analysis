import { useCallback, useEffect, useRef, useState } from "react";
import Ring from "../components/Ring.jsx";
import { predict } from "../api.js";
import {
  CHOICES,
  COLUMN_TO_FIELD,
  FIELD_LABELS,
  PRESETS,
  RATING_LABELS,
  RATING_QUESTIONS,
  RATING_SCALE,
  RATING_THEME,
  THEMES,
} from "../data.js";

const DEFAULTS = PRESETS[0].passenger;

const STEPS = [
  { kind: "choice", field: "type_of_travel", title: "Why are you flying?" },
  { kind: "choice", field: "travel_class", title: "Which class are you in?" },
  { kind: "choice", field: "customer_type", title: "Have you flown with this airline before?" },
  {
    kind: "form",
    title: "A little about you.",
    fields: [
      { field: "gender", type: "choice" },
      { field: "age", type: "range", min: 7, max: 85, step: 1, unit: "years" },
    ],
  },
  {
    kind: "form",
    title: "And about the flight.",
    fields: [
      { field: "flight_distance", type: "range", min: 50, max: 5000, step: 50, unit: "miles" },
      { field: "departure_delay", type: "range", min: 0, max: 300, step: 5, unit: "min late" },
    ],
  },
  ...THEMES.flatMap((t) => t.ratings).map((field) => ({ kind: "rating", field, title: RATING_QUESTIONS[field] })),
];

const RATING_COUNT = STEPS.filter((s) => s.kind === "rating").length;

function display(field, value) {
  if (field in RATING_LABELS) return `${value}/5`;
  if (field === "age") return `${value} years`;
  if (field === "flight_distance") return `${value} miles`;
  if (field === "departure_delay") return `${value} min`;
  return CHOICES[field]?.find((o) => o.value === value)?.label ?? value;
}

function useLivePrediction(passenger) {
  const [state, setState] = useState({ result: null, status: "loading", slow: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, status: "loading" }));
    const slowTimer = setTimeout(() => setState((s) => ({ ...s, slow: true })), 2500);
    const timer = setTimeout(() => {
      predict(passenger, controller.signal)
        .then((result) => setState({ result, status: "ready", slow: false }))
        .catch((e) => {
          if (e.name !== "AbortError") setState((s) => ({ ...s, status: "error", slow: false }));
        })
        .finally(() => clearTimeout(slowTimer));
    }, 200);
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(slowTimer);
    };
  }, [passenger, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

function useWins(passenger, result) {
  const [wins, setWins] = useState([]);
  useEffect(() => {
    if (!result) return undefined;
    const controller = new AbortController();
    const candidates = result.contributions
      .map((c) => ({ ...c, field: COLUMN_TO_FIELD[c.feature] }))
      .filter((c) => c.field in RATING_LABELS && c.value < 5 && c.impact < 0)
      .slice(0, 3);
    Promise.all(
      candidates.map((c) =>
        predict({ ...passenger, [c.field]: 5 }, controller.signal).then((r) => ({
          field: c.field,
          from: c.value,
          gain: r.probability_satisfied - result.probability_satisfied,
        }))
      )
    )
      .then((list) => setWins(list.filter((w) => w.gain > 0.005).sort((a, b) => b.gain - a.gain)))
      .catch(() => {});
    return () => controller.abort();
  }, [result]);
  return wins;
}

function Options({ field, options, value, onPick, big }) {
  return (
    <div className={`options${big ? " options-big" : ""}`} role="radiogroup" aria-label={FIELD_LABELS[field]}>
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`option${value === o.value ? " option-on" : ""}`}
          onClick={() => onPick(o.value)}
        >
          {o.number != null && <span className="option-number">{o.number}</span>}
          <span className="option-label">{o.label}</span>
          {big && <kbd className="option-key">{i + 1}</kbd>}
        </button>
      ))}
    </div>
  );
}

function Range({ field, min, max, step, unit, value, onChange }) {
  return (
    <label className="range">
      <span className="range-head">
        <span>{FIELD_LABELS[field]}</span>
        <output>
          {value} {unit}
        </output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function LiveMeter({ live }) {
  const p = live.result?.probability_satisfied;
  return (
    <div className="live" aria-live="polite">
      <Ring value={p} size={64} busy={live.status === "loading"} />
      <div>
        <p className="live-label">Live prediction</p>
        <p className="live-value">{p == null ? "Waiting for the model…" : p >= 0.5 ? "Likely satisfied" : "Likely not satisfied"}</p>
      </div>
    </div>
  );
}

function Questionnaire({ passenger, answered, setField, step, setStep, live, onFinish, onExample }) {
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const advanceTimer = useRef(null);
  const ratingIndex = current.kind === "rating" ? STEPS.slice(0, step + 1).filter((s) => s.kind === "rating").length : null;

  const next = useCallback(() => (isLast ? onFinish() : setStep(step + 1)), [isLast, onFinish, setStep, step]);
  const back = useCallback(() => step > 0 && setStep(step - 1), [setStep, step]);

  const pick = useCallback(
    (field, value) => {
      setField(field, value);
      clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(next, 280);
    },
    [setField, next]
  );

  useEffect(() => () => clearTimeout(advanceTimer.current), [step]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" && e.key !== "Enter") return;
      if (e.key === "ArrowLeft") back();
      else if (e.key === "Enter" && current.kind === "form") next();
      else if (/^[1-5]$/.test(e.key)) {
        const n = Number(e.key);
        if (current.kind === "rating") pick(current.field, n);
        else if (current.kind === "choice" && CHOICES[current.field][n - 1]) pick(current.field, CHOICES[current.field][n - 1].value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, back, next, pick]);

  const progress = ((step + (answered.has(current.field) ? 1 : 0)) / STEPS.length) * 100;

  return (
    <div className="quiz">
      <div className="quiz-top">
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="Progress">
          <span style={{ width: `${Math.max(progress, 2)}%` }} />
        </div>
        <div className="quiz-meta">
          <button type="button" className="button button-plain" onClick={back} disabled={step === 0}>
            ← Back
          </button>
          <span className="muted small">
            Question {step + 1} of {STEPS.length}
          </span>
          <button type="button" className="button button-plain" onClick={onFinish}>
            See Result
          </button>
        </div>
      </div>

      <div className="quiz-body">
        <div className="question" key={step}>
          <p className="eyebrow">
            {current.kind === "rating" ? `${RATING_THEME[current.field]} · Service ${ratingIndex} of ${RATING_COUNT}` : "Your trip"}
          </p>
          <h1 className="question-title">{current.title}</h1>

          {current.kind === "choice" && (
            <Options
              field={current.field}
              options={CHOICES[current.field]}
              value={answered.has(current.field) ? passenger[current.field] : null}
              onPick={(v) => pick(current.field, v)}
              big
            />
          )}

          {current.kind === "rating" && (
            <Options
              field={current.field}
              options={RATING_SCALE.map((o) => ({ ...o, number: o.value }))}
              value={answered.has(current.field) ? passenger[current.field] : null}
              onPick={(v) => pick(current.field, v)}
              big
            />
          )}

          {current.kind === "form" && (
            <div className="form-stack">
              {current.fields.map((f) =>
                f.type === "choice" ? (
                  <div key={f.field}>
                    <p className="field-label">{FIELD_LABELS[f.field]}</p>
                    <Options field={f.field} options={CHOICES[f.field]} value={passenger[f.field]} onPick={(v) => setField(f.field, v)} />
                  </div>
                ) : (
                  <Range key={f.field} {...f} value={passenger[f.field]} onChange={(v) => setField(f.field, v)} />
                )
              )}
              <button type="button" className="button button-prominent button-large" onClick={next}>
                Continue
              </button>
            </div>
          )}

          {step === 0 && (
            <div className="examples">
              <span className="muted small">No time? Start from an example:</span>
              {PRESETS.map((p) => (
                <button key={p.name} type="button" className="button button-secondary button-small" onClick={() => onExample(p)}>
                  {p.name}
                </button>
              ))}
            </div>
          )}

          {(current.kind === "rating" || current.kind === "choice") && (
            <p className="hint muted small">Tip: press 1 to {current.kind === "rating" ? 5 : CHOICES[current.field].length} on your keyboard, ← to go back.</p>
          )}
        </div>

        <aside className="quiz-side">
          <LiveMeter live={live} />
          <p className="muted small">
            The model re-predicts after every answer. Questions you haven’t reached yet keep a typical answer.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Result({ passenger, setField, live, start, onEdit, onRestart }) {
  const { result, status, slow, retry } = live;
  const wins = useWins(passenger, result);
  const p = result?.probability_satisfied;
  const delta = p != null && start != null ? Math.round((p - start) * 100) : 0;
  const maxImpact = Math.max(...(result?.top_reasons ?? []).map((r) => Math.abs(r.impact)), 0.01);

  return (
    <div className="result-page">
      <section className="result-hero card" aria-live="polite">
        <Ring value={p} size={200} caption="chance of being satisfied" busy={status === "loading"} />
        <div className="result-summary">
          <p className="eyebrow">Your result</p>
          <h1 className="result-verdict">
            {p == null ? "Asking the model…" : p >= 0.5 ? "Likely satisfied." : "Likely not satisfied."}
          </h1>
          {delta !== 0 && (
            <p className={`delta ${delta > 0 ? "delta-up" : "delta-down"}`}>
              {delta > 0 ? "▲" : "▼"} {Math.abs(delta)} points since you finished the questions
            </p>
          )}
          {slow && status === "loading" && (
            <p className="note">Waking up the model. On the free server the first answer can take about 30 seconds.</p>
          )}
          {status === "error" && (
            <div className="note note-error">
              The model can’t be reached right now. Check your connection, then try again.
              <button type="button" className="button button-secondary button-small" onClick={retry}>
                Try Again
              </button>
            </div>
          )}
          <div className="result-actions">
            <button type="button" className="button button-secondary" onClick={onEdit}>
              Edit Answers
            </button>
            <button type="button" className="button button-plain" onClick={onRestart}>
              Start Over
            </button>
          </div>
        </div>
      </section>

      {result && (
        <div className="result-grid">
          <section className="card">
            <h2 className="card-title">Why the model thinks so</h2>
            <p className="muted small">The five answers that weighed the most on this prediction.</p>
            <ul className="reasons">
              {result.top_reasons.map((r) => {
                const field = COLUMN_TO_FIELD[r.feature];
                const up = r.impact > 0;
                return (
                  <li key={r.feature} className="reason">
                    <span className="reason-text">
                      <strong>{FIELD_LABELS[field] ?? r.feature}</strong>
                      <span className="muted"> · {display(field, r.value)}</span>
                    </span>
                    <span className={`reason-effect ${up ? "effect-up" : "effect-down"}`}>{up ? "Raises" : "Lowers"}</span>
                    <span className="diverging" aria-hidden="true">
                      <span className={up ? "div-up" : "div-down"} style={{ width: `${(Math.abs(r.impact) / maxImpact) * 50}%` }} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card">
            <h2 className="card-title">Biggest wins</h2>
            <p className="muted small">The single changes that would raise satisfaction the most. Apply one to see it live.</p>
            {wins.length === 0 ? (
              <p className="empty">Nothing left to improve: every weak service is already rated high.</p>
            ) : (
              <ul className="wins">
                {wins.map((w) => (
                  <li key={w.field} className="win">
                    <span>
                      <strong>{RATING_LABELS[w.field]}</strong> {w.from} → 5
                      <span className="win-gain"> +{Math.round(w.gain * 100)} pts</span>
                    </span>
                    <button type="button" className="button button-secondary button-small" onClick={() => setField(w.field, 5)}>
                      Apply
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <h2 className="card-title card-title-spaced">Your four themes</h2>
            <ul className="themes">
              {THEMES.map((t) => {
                const th = result.themes[t.key];
                return (
                  <li key={t.key} className="theme-row">
                    <span>{t.title}</span>
                    <span className="bar" aria-hidden="true">
                      <span style={{ width: `${((th.score - 1) / 4) * 100}%` }} />
                    </span>
                    <span className="theme-score">
                      {th.score.toFixed(1)} <span className="muted">{th.level}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}

export default function Try() {
  const [passenger, setPassenger] = useState(DEFAULTS);
  const [answered, setAnswered] = useState(() => new Set());
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const start = useRef(null);
  const live = useLivePrediction(passenger);

  const setField = useCallback((field, value) => {
    setPassenger((p) => ({ ...p, [field]: value }));
    setAnswered((a) => new Set(a).add(field));
  }, []);

  useEffect(() => {
    if (done && start.current == null && live.status === "ready") start.current = live.result.probability_satisfied;
  }, [done, live]);

  const finish = useCallback(() => {
    start.current = null;
    setDone(true);
    window.scrollTo(0, 0);
  }, []);

  if (done) {
    return (
      <Result
        passenger={passenger}
        setField={setField}
        live={live}
        start={start.current}
        onEdit={() => {
          setDone(false);
          setStep(0);
        }}
        onRestart={() => {
          setPassenger(DEFAULTS);
          setAnswered(new Set());
          setStep(0);
          setDone(false);
        }}
      />
    );
  }

  return (
    <Questionnaire
      passenger={passenger}
      answered={answered}
      setField={setField}
      step={step}
      setStep={setStep}
      live={live}
      onFinish={finish}
      onExample={(preset) => {
        setPassenger(preset.passenger);
        setAnswered(new Set(Object.keys(preset.passenger)));
        finish();
      }}
    />
  );
}
