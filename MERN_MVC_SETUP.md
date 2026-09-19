# RegGuard AI — MERN + MVC Conversion

This version keeps the original `frontend/` unchanged and replaces the Python/FastAPI backend with a JavaScript MERN backend.

## Stack
- MongoDB + Mongoose
- Express.js
- React (original frontend, unchanged)
- Node.js
- MVC backend architecture
- Ollama/Llama optional AI recommendation layer
- RAG-style regulation retrieval

## Backend MVC layout
- `src/models/` — MongoDB/Mongoose models
- `src/controllers/` — HTTP request handlers
- `src/routes/` — Express API routes
- `src/services/` — compliance analyzer, parser, RAG, LLM and report logic
- `src/config/` — database configuration
- `src/middleware/` — uploads and error handling

## Run backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

## Run frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```

The frontend uses `/api/analyze` and `/api/regulations`. Vite proxies `/api` to the backend.

## MongoDB
Set `MONGODB_URI` in `backend/.env`, for example:
`mongodb://127.0.0.1:27017/regguard_ai`

If MongoDB is unavailable, analysis can still run, but report persistence is disabled.
