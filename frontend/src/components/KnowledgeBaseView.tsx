import { useEffect, useState } from "react";
import { fetchRegulations } from "../lib/api";
import type { RegulationDocSummary } from "../types";

export function KnowledgeBaseView() {
  const [data, setData] = useState<RegulationDocSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRegulations().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) {
    return <p className="text-center text-sm" style={{ color: "var(--color-risk-critical)" }}>{error}</p>;
  }
  if (!data) {
    return <p className="text-center text-sm" style={{ color: "var(--color-text-muted)" }}>Loading knowledge base…</p>;
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase mb-1" style={{ color: "var(--color-text-faint)" }}>
        Regulatory Knowledge Base
      </p>
      <h2 className="font-[family-name:var(--font-display)] text-2xl mb-8" style={{ color: "var(--color-text-primary)" }}>
        {data.total_clauses} clauses indexed for retrieval
      </h2>

      <div className="space-y-8">
        {Object.entries(data.documents).map(([doc, clauses]) => (
          <div key={doc}>
            <h3
              className="font-[family-name:var(--font-display)] text-base mb-3 pb-2 border-b"
              style={{ color: "var(--color-brass-bright)", borderColor: "var(--color-hairline)" }}
            >
              {doc}
            </h3>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {clauses.map((c) => (
                <li key={c.clause_id} className="text-sm flex gap-2">
                  <span className="font-[family-name:var(--font-mono)] text-xs shrink-0" style={{ color: "var(--color-text-faint)" }}>
                    {c.clause_id}
                  </span>
                  <span style={{ color: "var(--color-text-muted)" }}>{c.title}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
