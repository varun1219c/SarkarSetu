// The signature visual: a match-percent ring driven by the deterministic
// eligibility engine (POST /api/eligibility/check on the FastAPI service).
// Used on the Dashboard summary and on each eligibility result card.
export default function MatchRing({ percent = 0, size = 88, stroke = 8, label }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  const color =
    percent >= 70 ? "#1fa86e" : percent >= 40 ? "#d78423" : "#b1b8c1";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#eceef0" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="font-display text-xl font-semibold text-ink-900">{percent}%</span>
        {label && <span className="text-[10px] font-medium uppercase tracking-wide text-ink-400">{label}</span>}
      </div>
    </div>
  );
}
