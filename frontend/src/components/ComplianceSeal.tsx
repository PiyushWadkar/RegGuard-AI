import type { RiskBand } from "../types";

const BAND_COLOR: Record<RiskBand, string> = {
  Critical: "var(--color-risk-critical)",
  High: "var(--color-risk-high)",
  Medium: "var(--color-risk-medium)",
  Low: "var(--color-risk-low)",
};

const BAND_VERDICT: Record<RiskBand, string> = {
  Critical: "Immediate review required",
  High: "Review before release",
  Medium: "Address in current cycle",
  Low: "Minor items noted",
};

export function ComplianceSeal({ score, band }: { score: number; band: RiskBand }) {
  const color = BAND_COLOR[band];
  const circumference = 2 * Math.PI * 54;
  const dash = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="seal-ring relative w-40 h-40">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke="var(--color-hairline)"
            strokeWidth="2"
          />
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeDasharray={`${dash} ${circumference}`}
            strokeLinecap="round"
          />
          {/* inner dashed ring, stamp-like */}
          <circle
            cx="60" cy="60" r="44"
            fill="none"
            stroke={color}
            strokeOpacity="0.4"
            strokeWidth="1"
            strokeDasharray="2 4"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center rotate-[-6deg]">
          <span
            className="font-[family-name:var(--font-display)] text-4xl font-semibold tabular-nums"
            style={{ color }}
          >
            {score}
          </span>
          <span
            className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase mt-0.5"
            style={{ color: "var(--color-text-muted)" }}
          >
            Risk / 100
          </span>
        </div>
      </div>
      <div className="text-center">
        <div
          className="font-[family-name:var(--font-mono)] text-xs tracking-[0.25em] uppercase font-medium"
          style={{ color }}
        >
          {band} Risk
        </div>
        <div className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
          {BAND_VERDICT[band]}
        </div>
      </div>
    </div>
  );
}
