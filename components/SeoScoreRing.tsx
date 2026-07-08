function signalColor(score: number) {
  if (score >= 80) return "var(--signal-good)";
  if (score >= 50) return "var(--signal-fair)";
  return "var(--signal-poor)";
}

export default function SeoScoreRing({
  score,
  size = 56,
  label = true,
}: {
  score: number;
  size?: number;
  label?: boolean;
}) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = signalColor(score);

  return (
    <div className="flex items-center gap-3" title={`SEO audit score: ${score}/100`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 shrink-0">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--hairline)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
        <text
          x={size / 2}
          y={size / 2}
          transform={`rotate(90 ${size / 2} ${size / 2})`}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-mono"
          fontSize={size * 0.28}
          fill="var(--ink)"
        >
          {score}
        </text>
      </svg>
      {label && (
        <div className="font-mono text-xs leading-tight">
          <div className="text-ink-soft uppercase tracking-wide">SEO audit</div>
          <div style={{ color }} className="font-semibold">
            {score >= 80 ? "Good" : score >= 50 ? "Needs work" : "Poor"}
          </div>
        </div>
      )}
    </div>
  );
}
