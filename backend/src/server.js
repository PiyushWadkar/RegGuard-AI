import "dotenv/config";
import dns from "node:dns";

import app from "./app.js";
import { connectDB } from "./config/db.js";
import { seedRegulations } from "./services/regulationService.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const PORT = Number(process.env.PORT || 8000);

await connectDB();
await seedRegulations();

app.listen(PORT, () => {
  console.log(`RegGuard AI backend running on http://localhost:${PORT}`);
});