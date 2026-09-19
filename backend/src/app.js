import express from "express";
import cors from "cors";
import complianceRoutes from "./routes/complianceRoutes.js";
import regulationRoutes from "./routes/regulationRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => res.json({ name: "RegGuard AI", stack: "MERN", architecture: "MVC" }));
app.use("/api", healthRoutes);
app.use("/api", regulationRoutes);
app.use("/api", complianceRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
