const baseUrl = () => process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
export const LLM_MODEL = process.env.OLLAMA_MODEL || "llama3.2";
export const EMBED_MODEL = process.env.OLLAMA_EMBED_MODEL || "nomic-embed-text";

export async function embedText(text) {
  try {
    const res = await fetch(`${baseUrl()}/api/embed`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: EMBED_MODEL, input: text })
    });
    if (!res.ok) throw new Error(`Ollama embed ${res.status}`);
    const json = await res.json();
    return json.embeddings?.[0] || null;
  } catch { return null; }
}

function templateRecommendation(finding, clauses) {
  const refs = clauses.slice(0,2).map(c => `${c.clause_id} (${c.source_document})`).join(", ");
  const base = {
    hardcoded_secret: "Move the credential to environment variables or a managed secret store, rotate the exposed value, and restrict access.",
    sensitive_value_literal: "Remove real sensitive values from source code and test data. Use masked or synthetic data instead.",
    sensitive_field_logged: "Do not log sensitive personal/payment data. Mask or redact values before logging.",
    sensitive_field_no_encryption: "Protect this sensitive field using appropriate encryption/tokenization and enforce least-privilege access.",
    sensitive_field_reference: "Confirm a lawful purpose, data minimization, access control, retention, and protection for this field."
  }[finding.category] || "Review this code path and apply the relevant security and regulatory safeguards.";
  return `${base}${refs ? ` Review relevant clauses: ${refs}.` : ""}`;
}

export async function generateRecommendation(finding, clauses) {
  const fallback = templateRecommendation(finding, clauses);
  const context = clauses.map(c => `[${c.clause_id}] ${c.title}\n${c.text}`).join("\n\n");
  const prompt = `You are RegGuard AI, a software compliance copilot. Give one concise, engineering-focused remediation recommendation. Do not claim legal certification.\n\nFinding: ${finding.description}\nCode: ${finding.snippet}\n\nRegulatory context:\n${context}\n\nRecommendation:`;
  try {
    const res = await fetch(`${baseUrl()}/api/generate`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: LLM_MODEL, prompt, stream: false })
    });
    if (!res.ok) throw new Error(`Ollama generate ${res.status}`);
    const json = await res.json();
    const text = json.response?.trim();
    return text ? { text, source: "llm" } : { text: fallback, source: "template_fallback" };
  } catch { return { text: fallback, source: "template" }; }
}
