export default function Ring({ value, size = 220, caption, busy = false }) {
  const stroke = size * 0.1;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const shown = value == null ? 0 : value;
  const percent = value == null ? "–" : `${Math.round(shown * 100)}%`;

  return (
    <div className={`ring${busy ? " ring-busy" : ""}`} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        <circle
          className="ring-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent-fill)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center">
        <span className="ring-number" style={{ fontSize: size * 0.24 }}>
          {percent}
        </span>
        {caption && <span className="ring-caption">{caption}</span>}
      </div>
    </div>
  );
}
