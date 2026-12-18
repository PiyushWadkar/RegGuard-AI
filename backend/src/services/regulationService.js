import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import RegulationClause from "../models/RegulationClause.js";
import { isDBConnected } from "../config/db.js";
import { embedText } from "./llmService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REG_DIR = path.join(__dirname, "../data/regulations");

let memoryClauses = null;

function getJsonFiles(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });

  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...getJsonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      files.push(fullPath);
    }
  }

  return files;
}

function parseJsonDocument(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const data = JSON.parse(content);

  if (!Array.isArray(data.records)) {
    return [];
  }

  return data.records.map((item) => ({
    clause_id: item.clause_id,
    title: item.title,
    source_document: data.source,
    version: data.version,
    text: item.requirement_text,

    keywords: Array.isArray(item.keywords)
      ? item.keywords.map((keyword) => keyword.toLowerCase())
      : typeof item.keywords === "string"
        ? item.keywords
            .split(",")
            .map((keyword) => keyword.trim().toLowerCase())
            .filter(Boolean)
        : [],

    applicable_domain: Array.isArray(item.applicable_domain)
      ? item.applicable_domain
      : typeof item.applicable_domain === "string"
        ? item.applicable_domain
            .split(",")
            .map((domain) => domain.trim())
            .filter(Boolean)
        : [],

    embedding: []
  }));
}

export function loadClausesFromFiles() {
  if (memoryClauses) {
    return memoryClauses;
  }

  const jsonFiles = getJsonFiles(REG_DIR);

  memoryClauses = jsonFiles
    .sort()
    .flatMap((filePath) => parseJsonDocument(filePath));

  console.log(
    `Loaded ${memoryClauses.length} regulation requirements from ${jsonFiles.length} JSON files.`
  );

  return memoryClauses;
}
async function generateClauseEmbeddings(clauses) {
  if (!isDBConnected()) {
    console.warn("MongoDB not connected. Skipping clause embeddings.");
    return;
  }

  console.log("Checking regulation embeddings...");

  let generated = 0;
  let skipped = 0;

  for (const clause of clauses) {
    const existing = await RegulationClause.findOne(
      { clause_id: clause.clause_id },
      { embedding: 1 }
    ).lean();

    if (existing?.embedding?.length > 0) {
      skipped++;
      continue;
    }

    const embeddingText = `
Title: ${clause.title}

Requirement:
${clause.text}

Keywords:
${clause.keywords.join(", ")}

Applicable Domain:
${clause.applicable_domain.join(", ")}
`.trim();

    const embedding = await embedText(embeddingText);

    if (!embedding || embedding.length === 0) {
      console.warn(
        `Embedding failed for clause: ${clause.clause_id}`
      );
      continue;
    }

    await RegulationClause.updateOne(
      { clause_id: clause.clause_id },
      {
        $set: {
          embedding
        }
      }
    );

    generated++;

    console.log(
      `Embedding generated: ${generated}/${clauses.length} - ${clause.clause_id}`
    );
  }

  console.log(
    `Embedding process complete. Generated: ${generated}, Skipped: ${skipped}`
  );
}

export async function seedRegulations() {
  const clauses = loadClausesFromFiles();

  if (!isDBConnected()) {
    console.warn("MongoDB not connected. Using regulation files directly.");
    return clauses;
  }

  for (const clause of clauses) {
    await RegulationClause.updateOne(
      { clause_id: clause.clause_id },
      {
        $set: {
          title: clause.title,
          source_document: clause.source_document,
          version: clause.version,
          text: clause.text,
          keywords: clause.keywords,
          applicable_domain: clause.applicable_domain
        }
      },
      { upsert: true }
    );
  }

  const clauseIds = clauses.map((clause) => clause.clause_id);

  await RegulationClause.deleteMany({
    clause_id: { $nin: clauseIds }
  });

  console.log(
  `MongoDB regulation knowledge base updated: ${clauses.length} clauses.`
);

await generateClauseEmbeddings(clauses);

return RegulationClause.find({}).lean();
}

export async function getAllClauses() {
  if (isDBConnected()) {
    const clauses = await RegulationClause.find({}).lean();

    if (clauses.length) {
      return clauses;
    }
  }

  return loadClausesFromFiles();
}