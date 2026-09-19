import { getAllClauses } from "../services/regulationService.js";

export async function listRegulations(req, res, next) {
  try {
    const clauses = await getAllClauses();
    const documents = {};
    for (const c of clauses) {
      if (!documents[c.source_document]) documents[c.source_document] = [];
      documents[c.source_document].push({ clause_id: c.clause_id, title: c.title });
    }
    res.json({ total_clauses: clauses.length, documents });
  } catch (error) { next(error); }
}
