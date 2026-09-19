import { Router } from "express";
import { listRegulations } from "../controllers/regulationController.js";
const router = Router();
router.get("/regulations", listRegulations);
export default router;
