import ComplianceReport from "../models/ComplianceReport.js";
import { analyzeChunks, analyzeOpenApi, analyzeText } from "../services/analyzerService.js";
import { parseAndChunk } from "../services/parserService.js";
import { buildReport } from "../services/reportService.js";
import { isDBConnected } from "../config/db.js";

const TEXT_EXTENSIONS = [".py", ".java", ".sql", ".ddl", ".ts", ".tsx", ".js", ".jsx", ".yaml", ".yml", ".properties", ".xml", ".txt", ".md"];

export async function analyzeProject(req, res, next) {
  try {
    if (!req.files?.length) return res.status(400).json({ detail: "No files uploaded." });
    const projectName = req.body.project_name || "Untitled Project";
    const allFindings = []; const pipelineFiles = [];

    for (const upload of req.files) {
      const name = upload.originalname || "unnamed";
      const content = upload.buffer.toString("utf8");
      let findings = [];
      if (name.toLowerCase().endsWith(".json")) {
        findings = analyzeOpenApi(name, content);
        if (findings.length) pipelineFiles.push({ file_name: name, language: "openapi-json", ast_parsed: false, chunk_count: 1 });
        else {
          const parsed = parseAndChunk(name, content);
          findings = analyzeChunks(name, parsed.chunks);
          pipelineFiles.push({ file_name: name, language: parsed.language, ast_parsed: parsed.ast_parsed, chunk_count: parsed.chunks.length });
        }
      } else if (TEXT_EXTENSIONS.some(ext => name.toLowerCase().endsWith(ext))) {
        const parsed = parseAndChunk(name, content);
        findings = analyzeChunks(name, parsed.chunks);
        pipelineFiles.push({ file_name: name, language: parsed.language, ast_parsed: parsed.ast_parsed, chunk_count: parsed.chunks.length });
      } else {
        findings = analyzeText(name, content);
        pipelineFiles.push({ file_name: name, language: null, ast_parsed: false, chunk_count: 1 });
      }
      allFindings.push(...findings);
    }

    res.json(await buildReport(projectName, allFindings, pipelineFiles));
  } catch (error) { next(error); }
}

export async function listReports(req, res, next) {
  try {
    if (!isDBConnected()) return res.json({ reports: [], detail: "MongoDB is not connected." });
    const reports = await ComplianceReport.find({}).sort({ createdAt: -1 }).select("report_id project_name generated_at risk_summary").limit(50).lean();
    res.json({ reports });
  } catch (error) { next(error); }
}

export async function getReport(req, res, next) {
  try {
    if (!isDBConnected()) return res.status(503).json({ detail: "MongoDB is not connected." });
    const report = await ComplianceReport.findOne({ report_id: req.params.reportId }).lean();
    if (!report) return res.status(404).json({ detail: "Report not found." });
    delete report._id; delete report.__v;
    res.json(report);
  } catch (error) { next(error); }
}
