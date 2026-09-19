import { getAllClauses } from "./regulationService.js";
import { embedText } from "./llmService.js";

function tokenize(text) {
  return new Set(String(text).toLowerCase().match(/[a-z0-9_-]{3,}/g) || []);
}
function keywordScore(query, clause) {
  const q = tokenize(query); const corpus = tokenize(`${clause.title} ${clause.text} ${(clause.keywords || []).join(" ")}`);
  if (!q.size) return 0;
  let overlap = 0; for (const t of q) if (corpus.has(t)) overlap++;
  return overlap / Math.sqrt(q.size * Math.max(corpus.size, 1));
}
function cosine(a,b) {
  if (!a || !b || a.length !== b.length || !a.length) return 0;
  let dot=0, na=0, nb=0; for (let i=0;i<a.length;i++){ dot+=a[i]*b[i]; na+=a[i]*a[i]; nb+=b[i]*b[i]; }
  return dot / (Math.sqrt(na)*Math.sqrt(nb) || 1);
}

export async function retrieveClauses(query, topK = 3) {
  const clauses = await getAllClauses();
  const queryEmbedding = await embedText(query);
  const scored = [];
  for (const clause of clauses) {
    let score = keywordScore(query, clause);
    if (queryEmbedding && clause.embedding?.length) score = Math.max(score, cosine(queryEmbedding, clause.embedding));
    scored.push({ clause, score });
  }
  return scored.sort((a,b)=>b.score-a.score).slice(0, topK)
    .filter(x => x.score > 0)
    .map(({clause,score}) => ({ ...clause, _id: undefined, __v: undefined, relevance_score: Number(score.toFixed(3)) }));
}
