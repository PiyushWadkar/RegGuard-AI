import { isDBConnected } from "../config/db.js";
import { getAllClauses } from "../services/regulationService.js";
import { LLM_MODEL, EMBED_MODEL } from "../services/llmService.js";

export async function health(req, res, next) {
  try {
    const clauses = await getAllClauses();
    res.json({ status: "ok", service: "RegGuard AI MERN backend", architecture: "MVC", mongodb: isDBConnected() ? "connected" : "not connected", llm_model: LLM_MODEL, embedding_model: EMBED_MODEL, regulation_clauses: clauses.length });
  } catch (error) { next(error); }
}
