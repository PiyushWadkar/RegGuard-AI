import { getAllClauses } from "./regulationService.js";
import { embedText } from "./llmService.js";

function tokenize(text) {
  return new Set(
    String(text)
      .toLowerCase()
      .match(/[a-z0-9_-]{3,}/g) || []
  );
}

function keywordScore(query, clause) {
  const q = tokenize(query);

  const corpus = tokenize(
    `${clause.title} ${clause.text} ${(clause.keywords || []).join(" ")}`
  );

  if (!q.size) return 0;

  let overlap = 0;

  for (const token of q) {
    if (corpus.has(token)) {
      overlap++;
    }
  }

  return overlap / Math.sqrt(q.size * Math.max(corpus.size, 1));
}

function cosine(a, b) {
  if (!a || !b || a.length !== b.length || !a.length) {
    return 0;
  }

  let dot = 0;
  let na = 0;
  let nb = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }

  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

export async function retrieveClauses(query, topK = 3) {
  const clauses = await getAllClauses();

  // Generate embedding for the compliance finding.
  const queryEmbedding = await embedText(query);

  const scored = [];

  for (const clause of clauses) {
    const keyword = keywordScore(query, clause);

    let semantic = 0;

    if (queryEmbedding && clause.embedding?.length) {
      semantic = cosine(queryEmbedding, clause.embedding);
    }

    /*
     * Combine both approaches.
     *
     * Semantic similarity gets higher weight because
     * it understands related meaning.
     *
     * Keyword matching is kept as a fallback/supporting signal.
     */
    const score =
      semantic > 0
        ? semantic * 0.7 + keyword * 0.3
        : keyword;

    scored.push({
      clause,
      keyword_score: keyword,
      semantic_score: semantic,
      score
    });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .filter((item) => item.score > 0)
    .map(
      ({
        clause,
        score,
        keyword_score,
        semantic_score
      }) => ({
        ...clause,
        _id: undefined,
        __v: undefined,
        relevance_score: Number(score.toFixed(3)),
        keyword_score: Number(keyword_score.toFixed(3)),
        semantic_score: Number(semantic_score.toFixed(3))
      })
    );
}