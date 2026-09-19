export type Severity = "critical" | "high" | "medium" | "low";
export type RiskBand = "Critical" | "High" | "Medium" | "Low";

export interface RegulatoryReference {
  clause_id: string;
  title: string;
  source_document: string;
  text: string;
  keywords: string[];
  relevance_score: number;
}

export interface Finding {
  finding_id: string;
  category: string;
  severity: Severity;
  file_name: string;
  line_number: number;
  snippet: string;
  description: string;
  query_for_rag: string;
  tags: string[];
  code_unit?: string;
  node_type?: string;
  regulatory_references: RegulatoryReference[];
  recommendation: string;
  recommendation_source: "llm" | "template" | "template_fallback";
}

export interface PipelineFileSummary {
  file_name: string;
  language: string | null;
  ast_parsed: boolean;
  chunk_count: number;
}

export interface PipelineSummary {
  stages: string[];
  embedding_model: string;
  llm_model: string;
  regulation_clauses_indexed: number;
  files: PipelineFileSummary[];
}

export interface RiskSummary {
  risk_score: number;
  risk_band: RiskBand;
  severity_breakdown: Partial<Record<Severity, number>>;
  category_breakdown: Record<string, number>;
  total_findings: number;
}

export interface ComplianceReport {
  report_id: string;
  project_name: string;
  generated_at: string;
  disclaimer: string;
  pipeline?: PipelineSummary;
  risk_summary: RiskSummary;
  findings: Finding[];
}

export interface RegulationDocSummary {
  total_clauses: number;
  documents: Record<string, { clause_id: string; title: string }[]>;
}
