import "dotenv/config";
import { connectDB } from "./src/config/db.js";
import { retrieveClauses } from "./src/services/ragService.js";

await connectDB();

const query = "Aadhaar number is stored without encryption";

const results = await retrieveClauses(query, 5);

console.log("\nQUERY:");
console.log(query);

console.log("\nRETRIEVED REGULATIONS:");

for (const result of results) {
  console.log("--------------------------------");
  console.log("Clause:", result.clause_id);
  console.log("Title:", result.title);
  console.log("Source:", result.source_document);
  console.log("Relevance:", result.relevance_score);
  console.log("Keyword:", result.keyword_score);
  console.log("Semantic:", result.semantic_score);
}