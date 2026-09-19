const sensitiveFieldPatterns = {
  aadhaar: /\b(aadhaar|adhaar|uidai)[_a-z]*\b/i,
  pan_number: /\bpan[_]?(no|number|card)?\b/i,
  mobile_number: /\b(mobile|phone)[_]?(no|number)?\b/i,
  date_of_birth: /\b(dob|date_?of_?birth)\b/i,
  card_number: /\b(card_?no|card_?number|credit_?card)\b/i,
  cvv: /\bcvv\d?\b/i,
  pin_block: /\bpin_?(block|code)?\b/i
};
const sensitiveValues = {
  aadhaar_value: /\b\d{4}\s?\d{4}\s?\d{4}\b/,
  pan_value: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/,
  mobile_value: /\b[6-9]\d{9}\b/
};
const hardcodedSecret = /(api[_-]?key|secret[_-]?key|password|passwd|access[_-]?token|private[_-]?key)\s*[:=]\s*['"][A-Za-z0-9\-_/+=]{6,}['"]/i;
const encryptionHint = /\b(encrypt|aes|rsa|hash|bcrypt|argon2|cipher|tokeniz)/i;
const loggingCall = /\b(log(ger)?\.(info|debug|warn|error)|print|console\.log|System\.out\.println)\s*\(/i;

const severity = (category) => ({
  hardcoded_secret: "critical", sensitive_value_literal: "critical",
  plaintext_sensitive_column: "high", sensitive_field_no_encryption: "high",
  sensitive_field_logged: "high", sensitive_field_reference: "medium"
}[category] || "low");

function makeFinding({ id, category, fileName, lineNumber, snippet, description, tags, codeUnit, nodeType, query }) {
  return { finding_id: id, category, severity: severity(category), file_name: fileName, line_number: lineNumber,
    snippet: snippet.trim().slice(0, 240), description, query_for_rag: query || description, tags,
    code_unit: codeUnit || "", node_type: nodeType || "" };
}

function scan(fileName, text, lineOffset = 0, idPrefix = fileName, codeUnit = "", nodeType = "") {
  const findings = []; let counter = 0;
  const nextId = () => `${idPrefix}::F${String(++counter).padStart(3, "0")}`;
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const lineNumber = lineOffset + index + 1;
    if (hardcodedSecret.test(line)) {
      findings.push(makeFinding({ id: nextId(), category: "hardcoded_secret", fileName, lineNumber, snippet: line,
        description: "A secret or credential appears to be hardcoded in source code.", tags: ["secret", "credential"], codeUnit, nodeType,
        query: "hardcoded credentials secrets secure storage access control" }));
    }
    Object.entries(sensitiveValues).forEach(([tag, regex]) => {
      if (regex.test(line)) findings.push(makeFinding({ id: nextId(), category: "sensitive_value_literal", fileName, lineNumber, snippet: line,
        description: `A literal value resembling ${tag.replace("_value", "")} was found in source code.`, tags: [tag, "personal_data"], codeUnit, nodeType,
        query: `${tag} personal data storage masking protection` }));
    });
    Object.entries(sensitiveFieldPatterns).forEach(([tag, regex]) => {
      if (!regex.test(line)) return;
      const isLogged = loggingCall.test(line);
      const protectedNearby = encryptionHint.test(lines.slice(Math.max(0,index-2), index+3).join(" "));
      let category = "sensitive_field_reference";
      let description = `Sensitive field related to ${tag} is referenced.`;
      if (isLogged) { category = "sensitive_field_logged"; description = `Sensitive ${tag} data may be written to logs.`; }
      else if (!protectedNearby) { category = "sensitive_field_no_encryption"; description = `Sensitive ${tag} data is used without an obvious nearby encryption/tokenization step.`; }
      findings.push(makeFinding({ id: nextId(), category, fileName, lineNumber, snippet: line, description,
        tags: [tag, "personal_data"], codeUnit, nodeType, query: `${tag} encryption storage privacy data protection compliance` }));
    });
  });
  return findings;
}

export function analyzeText(fileName, content) { return scan(fileName, content); }
export function analyzeChunks(fileName, chunks) {
  return chunks.flatMap(c => scan(fileName, c.text, c.start_line - 1, c.chunk_id, c.name, c.node_type));
}

export function analyzeOpenApi(fileName, content) {
  try {
    const spec = JSON.parse(content);
    if (!spec.openapi && !spec.swagger) return [];
    const findings = [];
    const serialized = JSON.stringify(spec, null, 2);
    return analyzeText(fileName, serialized).map(f => ({ ...f, tags: [...new Set([...f.tags, "openapi"])] }));
  } catch { return []; }
}
