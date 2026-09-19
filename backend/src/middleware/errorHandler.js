import multer from "multer";

export function notFound(req, res) {
  res.status(404).json({ detail: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json({ detail: "A file exceeds the 2 MB demo limit." });
    return res.status(400).json({ detail: err.message });
  }
  console.error(err);
  res.status(err.status || 500).json({ detail: err.message || "Internal server error" });
}
