import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import RegulationClause from "../models/RegulationClause.js";
import { isDBConnected } from "../config/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REG_DIR = path.join(__dirname, "../data/regulations");
let memoryClauses = null;

function parseDocument(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const source_document = (content.match(/^#\s+(.+)$/m)?.[1] || path.basename(filePath, ".md")).trim();
  const clauseRegex = /^##\s+([A-Z0-9-]+):\s+(.+?)\n([\s\S]*?)(?=\n##\s+|$)/gm;
  const clauses = [];
  for (const match of content.matchAll(clauseRegex)) {
    const [, clause_id, title, rawBody] = match;
    const kw = rawBody.match(/Keywords:\s*(.+)/i);
    const keywords = kw ? kw[1].split(",").map(v => v.trim().toLowerCase()).filter(Boolean) : [];
    const text = kw ? rawBody.slice(0, kw.index).trim() : rawBody.trim();
    clauses.push({ clause_id: clause_id.trim(), title: title.trim(), source_document, text, keywords, embedding: [] });
  }
  return clauses;
}

export function loadClausesFromFiles() {
  if (memoryClauses) return memoryClauses;
  memoryClauses = fs.readdirSync(REG_DIR).filter(f => f.endsWith(".md")).sort()
    .flatMap(f => parseDocument(path.join(REG_DIR, f)));
  return memoryClauses;
}

export async function seedRegulations() {
  const clauses = loadClausesFromFiles();
  if (!isDBConnected()) return clauses;
  const count = await RegulationClause.countDocuments();
  if (count === 0) await RegulationClause.insertMany(clauses);
  return RegulationClause.find({}).lean();
}

export async function getAllClauses() {
  if (isDBConnected()) {
    const clauses = await RegulationClause.find({}).lean();
    if (clauses.length) return clauses;
  }
  return loadClausesFromFiles();
}
