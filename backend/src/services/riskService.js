const weights = { critical: 28, high: 16, medium: 7, low: 2 };
const diminishing = (count, weight) => Array.from({ length: count }, (_, i) => weight * (0.7 ** i)).reduce((a,b)=>a+b,0);
export function computeRiskScore(findings) {
  const severity_breakdown = {}; const category_breakdown = {};
  for (const f of findings) {
    severity_breakdown[f.severity] = (severity_breakdown[f.severity] || 0) + 1;
    category_breakdown[f.category] = (category_breakdown[f.category] || 0) + 1;
  }
  const score = Math.min(100, Math.round(Object.entries(severity_breakdown).reduce((sum,[s,c]) => sum + diminishing(c, weights[s] || 1), 0)));
  const risk_band = score >= 70 ? "Critical" : score >= 40 ? "High" : score >= 15 ? "Medium" : "Low";
  return { risk_score: score, risk_band, severity_breakdown, category_breakdown, total_findings: findings.length };
}
