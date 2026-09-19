import { useState } from "react";
import { Header } from "./components/Header";
import { UploadPanel } from "./components/UploadPanel";
import { ResultsDashboard } from "./components/ResultsDashboard";
import { KnowledgeBaseView } from "./components/KnowledgeBaseView";
import { analyzeProject } from "./lib/api";
import type { ComplianceReport } from "./types";

type View = "review" | "knowledge";

function App() {
  const [view, setView] = useState<View>("review");
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (projectName: string, files: File[]) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeProject(projectName, files);
      setReport(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Is the backend running?");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen ledger-texture" style={{ background: "var(--color-ink)" }}>
      <Header view={view} setView={setView} />

      <main className="px-6 py-12">
        {view === "review" ? (
          report ? (
            <ResultsDashboard report={report} onReset={() => setReport(null)} />
          ) : (
            <div className="pt-8">
              <div className="max-w-2xl mx-auto mb-10 text-center">
                <h1 className="font-[family-name:var(--font-display)] text-3xl mb-3" style={{ color: "var(--color-text-primary)" }}>
                  Submit your project for compliance review
                </h1>
                <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                  Upload database schemas, source code, or API specs. RegGuard AI checks them
                  against RBI, DPDP Act, PCI-DSS, and UIDAI requirements before they reach production.
                </p>
              </div>
              <UploadPanel onSubmit={handleSubmit} isAnalyzing={isAnalyzing} error={error} />
            </div>
          )
        ) : (
          <div className="pt-8">
            <KnowledgeBaseView />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
