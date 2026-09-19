import type { ComplianceReport, RegulationDocSummary } from "../types";

export async function analyzeProject(
  projectName: string,
  files: File[]
): Promise<ComplianceReport> {
  const formData = new FormData();
  formData.append("project_name", projectName);
  files.forEach((f) => formData.append("files", f));

  const res = await fetch("/api/analyze", { method: "POST", body: formData });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(detail.detail || `Analysis failed (${res.status})`);
  }
  return res.json();
}

export async function fetchRegulations(): Promise<RegulationDocSummary> {
  const res = await fetch("/api/regulations");
  if (!res.ok) throw new Error("Could not load regulation knowledge base.");
  return res.json();
}
