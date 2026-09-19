import { Router } from "express";
import { analyzeProject, getReport, listReports } from "../controllers/complianceController.js";
import { upload } from "../middleware/upload.js";
const router = Router();
router.post("/analyze", upload.array("files", 20), analyzeProject);
router.get("/reports", listReports);
router.get("/reports/:reportId", getReport);
export default router;
