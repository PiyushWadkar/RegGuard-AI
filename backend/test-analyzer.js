import { analyzeText } from "./src/services/analyzerService.js";
import { computeRiskScore } from "./src/services/riskService.js";
const sample = `const password = "secret123";\nconsole.log(aadhaar_number);`;
const findings = analyzeText("sample.js", sample);
console.log(JSON.stringify({ findings: findings.length, risk: computeRiskScore(findings) }, null, 2));
if (findings.length < 2) process.exit(1);
