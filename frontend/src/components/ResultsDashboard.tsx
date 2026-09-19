import type { ComplianceReport, Severity } from "../types";
import { ComplianceSeal } from "./ComplianceSeal";
import { FindingCard } from "./FindingCard";

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"];
const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "var(--color-risk-critical)",
  high: "var(--color-risk-high)",
  medium: "var(--color-risk-medium)",
  low: "var(--color-risk-low)",
};

export function ResultsDashboard({ report, onReset }: { report: ComplianceReport; onReset: () => void }) {
  const { risk_summary, findings, project_name, disclaimer, pipeline } = report;
  const maxCount = Math.max(1, ...SEVERITY_ORDER.map((s) => risk_summary.severity_breakdown[s] ?? 0));

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase" style={{ color: "var(--color-text-faint)" }}>
            Compliance Review
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-2xl mt-1" style={{ color: "var(--color-text-primary)" }}>
            {project_name}
          </h2>
        </div>
        <button
          onClick={onReset}
          className="font-[family-name:var(--font-mono)] text-xs tracking-[0.15em] uppercase px-4 py-2 border rounded-sm hover:opacity-80"
          style={{ borderColor: "var(--color-hairline-bright)", color: "var(--color-text-muted)" }}
        >
          New Review
        </button>
      </div>

      {pipeline && (
        <div
          className="flex items-center gap-2 flex-wrap mb-6 px-4 py-3 rounded-sm text-[10px] font-[family-name:var(--font-mono)] tracking-[0.1em] uppercase"
          style={{ background: "var(--color-panel)", border: "1px solid var(--color-hairline)", color: "var(--color-text-faint)" }}
        >
          {pipeline.stages.map((stage, i) => (
            <span key={stage} className="flex items-center gap-2">
              <span style={{ color: "var(--color-text-muted)" }}>{stage}</span>
              {i < pipeline.stages.length - 1 && <span style={{ color: "var(--color-hairline-bright)" }}>→</span>}
            </span>
          ))}
          <span className="ml-auto normal-case tracking-normal" style={{ color: "var(--color-text-muted)" }}>
            embeddings: {pipeline.embedding_model} · llm: {pipeline.llm_model} · {pipeline.regulation_clauses_indexed} clauses indexed
          </span>
        </div>
      )}

      <div
        className="grid md:grid-cols-[auto_1fr] gap-8 p-8 rounded-sm mb-8"
        style={{ background: "var(--color-panel)", border: "1px solid var(--color-hairline)" }}
      >
        <ComplianceSeal score={risk_summary.risk_score} band={risk_summary.risk_band} />

        <div>
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase mb-4" style={{ color: "var(--color-text-faint)" }}>
            {risk_summary.total_findings} finding{risk_summary.total_findings === 1 ? "" : "s"} across {new Set(findings.map(f => f.file_name)).size} file{new Set(findings.map(f => f.file_name)).size === 1 ? "" : "s"}
          </p>
          <div className="space-y-2.5">
            {SEVERITY_ORDER.map((sev) => {
              const count = risk_summary.severity_breakdown[sev] ?? 0;
              return (
                <div key={sev} className="flex items-center gap-3">
                  <span
                    className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.15em] uppercase w-16 shrink-0"
                    style={{ color: SEVERITY_COLOR[sev] }}
                  >
                    {sev}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--color-ink)" }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(count / maxCount) * 100}%`, background: SEVERITY_COLOR[sev] }}
                    />
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-xs w-6 text-right" style={{ color: "var(--color-text-muted)" }}>
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {findings.length === 0 ? (
        <div className="text-center py-16" style={{ color: "var(--color-text-muted)" }}>
          <p className="font-[family-name:var(--font-display)] text-lg">No compliance risks detected.</p>
          <p className="text-sm mt-2">The submitted files did not match any known risk pattern.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {findings.map((f, i) => (
            <FindingCard key={f.finding_id} finding={f} index={i} />
          ))}
        </div>
      )}

      <p
        className="text-xs mt-10 pt-6 border-t leading-relaxed"
        style={{ borderColor: "var(--color-hairline)", color: "var(--color-text-faint)" }}
      >
        {disclaimer}
      </p>
    </div>
  );
}
