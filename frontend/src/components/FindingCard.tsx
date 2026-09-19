import { useState } from "react";
import type { Finding, Severity } from "../types";

const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "var(--color-risk-critical)",
  high: "var(--color-risk-high)",
  medium: "var(--color-risk-medium)",
  low: "var(--color-risk-low)",
};

function categoryLabel(category: string) {
  return category.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function FindingCard({ finding, index }: { finding: Finding; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const color = SEVERITY_COLOR[finding.severity];

  return (
    <div
      className="border-l-2 rounded-sm"
      style={{ borderColor: color, background: "var(--color-panel)" }}
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full text-left px-5 py-4 flex items-start gap-4"
      >
        <span
          className="font-[family-name:var(--font-mono)] text-xs mt-1 shrink-0"
          style={{ color: "var(--color-text-faint)" }}
        >
          {String(index + 1).padStart(3, "0")}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.15em] uppercase px-2 py-0.5 rounded-sm"
              style={{ color: "var(--color-ink)", background: color }}
            >
              {finding.severity}
            </span>
            <span className="font-[family-name:var(--font-display)] text-base" style={{ color: "var(--color-text-primary)" }}>
              {categoryLabel(finding.category)}
            </span>
          </div>
          <p
            className="font-[family-name:var(--font-mono)] text-xs mt-1.5 truncate"
            style={{ color: "var(--color-text-muted)" }}
          >
            {finding.file_name}{finding.line_number ? `:${finding.line_number}` : ""}
            {finding.code_unit ? ` · ${finding.node_type?.replace(/_/g, " ")} ${finding.code_unit}()` : ""}
          </p>
        </div>
        <span
          className="font-[family-name:var(--font-mono)] text-lg shrink-0 transition-transform"
          style={{
            color: "var(--color-text-faint)",
            transform: expanded ? "rotate(45deg)" : "rotate(0deg)",
          }}
        >
          +
        </span>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pl-[3.25rem]">
          <p className="text-sm mb-3" style={{ color: "var(--color-text-primary)" }}>
            {finding.description}
          </p>

          {finding.snippet && (
            <pre
              className="font-[family-name:var(--font-mono)] text-xs p-3 rounded-sm overflow-x-auto mb-4"
              style={{ background: "var(--color-ink)", color: "var(--color-text-muted)" }}
            >
              {finding.snippet}
            </pre>
          )}

          <div className="mb-4">
            <h4
              className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase mb-2"
              style={{ color: "var(--color-brass)" }}
            >
              Recommendation
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-primary)" }}>
              {finding.recommendation}
            </p>
          </div>

          {finding.regulatory_references.length > 0 && (
            <div>
              <h4
                className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase mb-2"
                style={{ color: "var(--color-brass)" }}
              >
                Regulatory References
              </h4>
              <ul className="space-y-2">
                {finding.regulatory_references.map((ref) => (
                  <li
                    key={ref.clause_id}
                    className="text-xs border-l pl-3 py-1"
                    style={{ borderColor: "var(--color-hairline-bright)" }}
                  >
                    <div className="flex items-baseline gap-2">
                      <span
                        className="font-[family-name:var(--font-mono)] font-medium"
                        style={{ color: "var(--color-brass-bright)" }}
                      >
                        {ref.clause_id}
                      </span>
                      <span style={{ color: "var(--color-text-primary)" }}>{ref.title}</span>
                    </div>
                    <p className="mt-1" style={{ color: "var(--color-text-muted)" }}>
                      {ref.text}
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-mono)]" style={{ color: "var(--color-text-faint)" }}>
                      {ref.source_document} · relevance {(ref.relevance_score * 100).toFixed(0)}%
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
