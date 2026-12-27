import { useEffect, useState } from "react";
import Ring from "../components/Ring.jsx";
import { fallbackInsights, getInsights } from "../api.js";
import { COLUMN_TO_FIELD, FIELD_LABELS, PHOTO, RATING_LABELS, THEMES } from "../data.js";

function useScrollToSection() {
  useEffect(() => {
    const go = () => {
      const id = window.location.hash.split("#")[2];
      if (id) document.getElementById(id)?.scrollIntoView();
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
}

function TopFactors({ factors }) {
  const top = factors.slice(0, 7);
  const max = top[0]?.mean_abs_impact ?? 1;
  return (
    <ol className="factor-list">
      {top.map((f) => (
        <li key={f.feature} className="factor">
          <span className="factor-name">{FIELD_LABELS[COLUMN_TO_FIELD[f.feature]] ?? f.feature}</span>
          <span className="bar" aria-hidden="true">
            <span style={{ width: `${(f.mean_abs_impact / max) * 100}%` }} />
          </span>
          <span className="factor-value">{f.mean_abs_impact.toFixed(2)}</span>
        </li>
      ))}
    </ol>
  );
}

function ClassComfort({ data }) {
  return (
    <div className="stack-chart">
      {["Business", "Eco Plus", "Eco"].map((cls) => {
        const row = data[cls];
        return (
          <div key={cls} className="stack-row">
            <span className="stack-label">{cls}</span>
            <span
              className="stack-bar"
              role="img"
              aria-label={`${cls}: ${row.high}% rate comfort high, ${row.medium}% medium, ${row.low}% low`}
            >
              <span className="stack-high" style={{ width: `${row.high}%` }}>
                {Math.round(row.high)}% high
              </span>
              <span className="stack-medium" style={{ width: `${row.medium}%` }}>
                {Math.round(row.medium)}%
              </span>
              <span className="stack-low" style={{ width: `${row.low}%` }}>
                {Math.round(row.low)}%
              </span>
            </span>
          </div>
        );
      })}
      <p className="legend">
        <span><i className="swatch stack-high" /> High comfort</span>
        <span><i className="swatch stack-medium" /> Medium</span>
        <span><i className="swatch stack-low" /> Low</span>
      </p>
    </div>
  );
}

export default function Landing() {
  const [insights, setInsights] = useState(fallbackInsights);
  useScrollToSection();

  useEffect(() => {
    getInsights().then(setInsights);
  }, []);

  const m = insights.metrics;
  const largest = [...insights.profiles].sort((a, b) => b.share_pct - a.share_pct)[0];

  return (
    <>
      <section className="hero" style={{ "--photo": `url("${PHOTO.url}")` }}>
        <div className="hero-content">
          <p className="hero-eyebrow">Passenger satisfaction, for airlines</p>
          <h1>Know how they’ll feel before they land.</h1>
          <p className="hero-lead">
            AirSense learned from {m.n_train.toLocaleString("en-US")} real passengers. Describe one flight and it shows how
            likely that passenger is to be satisfied, what drives it, and which offer would win them back.
          </p>
          <div className="hero-actions">
            <a className="button button-prominent button-large" href="#/try">
              Simulate a Passenger
            </a>
            <a className="button button-ghost button-large" href="#/#how">
              How It Works
            </a>
          </div>
          <dl className="hero-stats">
            <div>
              <dt>Passengers studied</dt>
              <dd>{m.n_train.toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt>Services rated</dt>
              <dd>14</dd>
            </div>
            <div>
              <dt>Accuracy on new flights</dt>
              <dd>{(m.test_accuracy * 100).toFixed(1)}%</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="eyebrow">The idea</p>
          <h2>Fourteen questions. Four feelings.</h2>
          <p className="section-lead">
            Passengers rated 14 services, from Wi-Fi to legroom. A principal component analysis showed that their
            answers really describe four things.
          </p>
        </div>
        <div className="grid-4">
          {THEMES.map((theme) => (
            <article key={theme.key} className="card">
              <h3>{theme.title}</h3>
              <p className="muted small">{theme.blurb}</p>
              <ul className="plain-list">
                {theme.ratings.map((r) => (
                  <li key={r}>{RATING_LABELS[r]}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-gray" id="how">
        <div className="section-head">
          <p className="eyebrow">How it works</p>
          <h2>Three steps, under a minute.</h2>
        </div>
        <ol className="grid-3 steps">
          <li className="card">
            <span className="step-number">1</span>
            <h3>Describe the flight</h3>
            <p className="muted small">
              The trip, then each of the 14 services rated from 1 to 5, as the passenger would. Stop after boarding and
              Wi-Fi for an early warning.
            </p>
          </li>
          <li className="card">
            <span className="step-number">2</span>
            <h3>Watch the prediction</h3>
            <p className="muted small">
              A gradient boosting model, chosen after comparing six, updates the chance of satisfaction with every
              answer.
            </p>
          </li>
          <li className="card">
            <span className="step-number">3</span>
            <h3>Pick the best offer</h3>
            <p className="muted small">
              See what pushed the result up or down, and which offer, from a Wi-Fi pass to an upgrade, would raise
              satisfaction the most.
            </p>
          </li>
        </ol>
      </section>

      <section className="section" id="findings">
        <div className="section-head">
          <p className="eyebrow">What the data says</p>
          <h2>Why you fly matters more than what you eat.</h2>
        </div>
        <div className="grid-2">
          <article className="card">
            <h3>What moves satisfaction the most</h3>
            <p className="muted small">Average influence on the model’s decision, over 2,000 test passengers.</p>
            <TopFactors factors={insights.top_factors} />
            <p className="card-note">
              Business travelers are far happier than tourists. Online boarding and Wi-Fi outweigh seats, food, and
              cleanliness.
            </p>
          </article>
          <article className="card">
            <h3>Business class buys comfort</h3>
            <p className="muted small">How passengers rate comfort, by class.</p>
            <ClassComfort data={insights.class_comfort_pct} />
            <p className="card-note">Eco Plus brings almost no comfort gain over Eco.</p>
          </article>
        </div>

        <div className="section-head section-head-spaced">
          <h2 className="h2-small">Four kinds of passengers</h2>
          <p className="section-lead">A multiple correspondence analysis grouped passengers by how they rated the four themes.</p>
        </div>
        <div className="grid-2">
          {insights.profiles.map((p) => (
            <article key={p.id} className="card profile">
              <Ring value={p.satisfied_pct / 100} size={88} />
              <div>
                <h3>{p.name}</h3>
                <p className="muted small">
                  {p.share_pct}% of passengers · {p.satisfied_pct}% satisfied
                </p>
                <p className="profile-themes">
                  {Object.entries(p.themes).map(([theme, score]) => (
                    <span key={theme}>
                      {theme} <strong>{score.toFixed(1)}</strong>
                    </span>
                  ))}
                </p>
              </div>
            </article>
          ))}
        </div>

        {largest && (
          <aside className="callout">
            <strong>The biggest opportunity.</strong> {largest.share_pct}% of passengers are in “{largest.name}”, and only{" "}
            {largest.satisfied_pct}% of them are satisfied. Better booking, schedules, gates, and Wi-Fi would reach the
            largest group.
          </aside>
        )}
      </section>

      <section className="final-cta">
        <h2>Simulate a passenger in under a minute.</h2>
        <p>Find the offer that wins them back, before they land.</p>
        <a className="button button-inverse button-large" href="#/try">
          Simulate a Passenger
        </a>
      </section>
    </>
  );
}
