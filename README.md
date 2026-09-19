# RegGuard AI — Compliance Copilot for Secure Software Development

An AI-powered compliance copilot that analyzes source code, database schemas,
and API specs for regulatory risk (RBI, DPDP Act, PCI-DSS, UIDAI) *during*
development — not months later at audit time.

This build implements the full proposed pipeline end-to-end, running entirely
on local/open infrastructure (no cloud AI API required):

```
Upload Project
      │
      ▼
 Tree-sitter            (parses each file into a concrete syntax tree)
      │
      ▼
 AST Generation          (per-language grammars: Python, Java, JS/TS/TSX, SQL, JSON)
      │
      ▼
 Code Chunking           (AST walked into semantic units — functions, methods,
      │                   classes, SQL statements — with a window-chunk fallback
      │                   for languages without a grammar, e.g. YAML/XML/Markdown)
      ▼
 Pattern Analysis         (regex/heuristic scan for secrets, sensitive identifiers,
      │                   missing encryption, sensitive logging — run per chunk,
      │                   so findings know which function/table they live in)
      ▼
 Embeddings              (local ONNX model, FastEmbed / BAAI/bge-small-en-v1.5)
      │
      ▼
 Vector Database         (ChromaDB — persisted regulation clause index, 25 clauses
      │                   across RBI, DPDP Act 2023, PCI-DSS v4.0, UIDAI Aadhaar)
      ▼
 LLM                     (local Llama model via Ollama — e.g. llama3.1 — generates
      │                   the final recommendation grounded in retrieved clauses)
      ▼
 Compliance Report        (risk-scored, citation-backed, rendered by the frontend)
```

## What's implemented

- **Tree-sitter → AST → Code Chunking** — `app/parsing/ast_parser.py` parses
  each uploaded file with the matching Tree-sitter grammar and walks the AST
  into semantic chunks (a function, a method, a `CREATE TABLE` statement),
  rather than scanning raw text or arbitrary line windows. Classes/interfaces
  are treated as containers (descended into, not chunked whole) so nested
  methods become their own analyzable/embeddable units. Files with no grammar
  available (YAML, XML, Markdown, `.properties`, plain text) fall back to a
  fixed-size sliding-window chunker so the rest of the pipeline still has
  well-formed units to work with.
- **Static pattern analyzer** (now chunk-aware) — detects hardcoded secrets,
  plaintext sensitive columns (Aadhaar/PAN/mobile/CVV), missing encryption,
  and sensitive data written to logs. Each finding is tagged with the AST
  node type and name of the function/class/table it was found in.
- **OpenAPI spec analyzer** — flags insecure (HTTP) transport and sensitive
  fields exposed in API schemas (schema-level, not code — doesn't go through
  the AST chunker).
- **Embeddings** — `app/embeddings/embedder.py`. Primary backend is
  [FastEmbed](https://github.com/qdrant/fastembed) running
  `BAAI/bge-small-en-v1.5` fully locally via ONNX Runtime (downloads model
  weights once, then no network calls). If that model can't be downloaded
  (e.g. an air-gapped environment), it falls back automatically to a
  deterministic, dependency-free hashed n-gram embedder so the vector
  pipeline still works — no hard failure, no silent stub.
- **Vector Database** — `app/vectorstore/chroma_store.py`. A persisted
  [ChromaDB](https://www.trychroma.com/) collection holds one embedding per
  regulation clause; findings are embedded with the same model and matched
  via cosine similarity. This is a real vector DB, not a keyword index.
- **LLM recommendations** — `app/llm/client.py` calls a **local Llama model
  through [Ollama](https://ollama.com)'s HTTP API** (`/api/chat`) to write
  the final, clause-grounded recommendation for each finding. If Ollama
  isn't running or the model isn't pulled yet, it falls back to
  deterministic, still-specific template recommendations, so the whole
  pipeline runs out of the box with zero configuration while Ollama is being
  set up.
- **Explainable risk scoring** — transparent, severity-weighted score (0–100)
  with diminishing returns per repeated finding, not a black-box ML score.
- **React/TypeScript/Tailwind frontend** — upload panel, results dashboard
  with a risk "seal," a pipeline-stage strip (showing which embedding/LLM
  model actually ran), expandable findings with cited regulation clauses and
  their enclosing code unit, and a knowledge base browser.

## Project structure

```
regguard-ai/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app + endpoints
│   │   ├── parsing/
│   │   │   └── ast_parser.py        # Tree-sitter -> AST -> Code Chunking
│   │   ├── analyzers/
│   │   │   ├── pattern_analyzer.py  # sensitive-data & secret detection (chunk-aware)
│   │   │   └── api_analyzer.py      # OpenAPI spec analysis
│   │   ├── embeddings/
│   │   │   └── embedder.py          # FastEmbed local model + offline fallback
│   │   ├── vectorstore/
│   │   │   └── chroma_store.py      # ChromaDB persistent vector index
│   │   ├── rag/
│   │   │   ├── regulations/*.md     # regulation knowledge base (source of truth)
│   │   │   ├── knowledge_base.py    # parses .md files into retrievable clauses
│   │   │   └── retriever.py         # embeddings + vector-DB retrieval (RAG)
│   │   ├── risk/scorer.py           # risk scoring engine
│   │   ├── llm/client.py            # local Llama (Ollama) + template fallback
│   │   └── report/generator.py      # assembles the final report
│   ├── tests/test_pipeline.py       # pytest suite (14 tests)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/              # UploadPanel, ResultsDashboard, FindingCard, etc.
    │   ├── lib/api.ts                # backend API client
    │   └── types.ts
    └── package.json
```

## Running it

### 1. Set up a local Llama model (Ollama)

```bash
# install Ollama: https://ollama.com/download
ollama pull llama3.1
ollama serve   # runs at http://localhost:11434 by default
```

The backend talks to it over HTTP — no API key, nothing leaves your machine.
If you skip this step, `/api/analyze` still works; recommendations just come
from the deterministic template fallback instead of the LLM.

Override the host/model if needed:

```bash
export OLLAMA_HOST=http://localhost:11434
export OLLAMA_MODEL=llama3.1     # or llama3.2, llama3.1:70b, etc. — any pulled model
```

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn app.main:app --reload --port 8000
```

Runs at `http://localhost:8000`. First startup will download the FastEmbed
embedding model (a few hundred MB, one-time, cached locally) and build the
Chroma index over the regulation knowledge base. Try it:

```bash
curl http://localhost:8000/api/health
curl http://localhost:8000/api/regulations

curl -X POST http://localhost:8000/api/analyze \
  -F "project_name=KYC Module" \
  -F "files=@tests/sample_project/kyc_schema.sql" \
  -F "files=@tests/sample_project/KycService.java"
```

Two sample files with intentional compliance issues are included at
`backend/tests/sample_project/` for a quick test drive.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173` and proxies `/api/*` requests to the backend
on port 8000 (see `vite.config.ts`) — so start the backend first.

### Tests

```bash
cd backend
python3 -m pytest tests/ -v
```

14 tests cover the pattern analyzer, the OpenAPI analyzer, Tree-sitter
chunking (Java methods, SQL `CREATE TABLE` statements, and the window-chunk
fallback for unsupported file types), the vector-DB retriever, the risk
scorer, and a full end-to-end `/api/analyze` call.

## How the pipeline works (per file, per finding)

1. **Tree-sitter** parses the uploaded file with the matching grammar
   (Python/Java/JavaScript/TypeScript/TSX/SQL/JSON) into a concrete syntax
   tree.
2. **AST Generation → Code Chunking**: the tree is walked into semantic
   chunks — a function body, a method, a class's own members, a
   `CREATE TABLE` statement — rather than raw line windows. Unsupported
   file types fall back to fixed-size window chunks so nothing downstream
   has to special-case "no AST available."
3. The pattern analyzer scans each chunk for sensitive identifiers and risky
   code patterns, producing a `Finding` with a natural-language
   `query_for_rag` (e.g. *"aadhaar number database column storage encryption
   at rest tokenization"*) and the enclosing chunk's name/AST node type.
4. That query is **embedded** with the same local model used to index the
   regulation knowledge base, then matched against the **Chroma vector
   database** via cosine similarity; the top-k most relevant clauses are
   attached.
5. The finding + retrieved clauses are passed to the **local Llama model**
   (via Ollama) — or the template fallback if Ollama isn't reachable — to
   produce a concrete, cited recommendation.
6. All findings feed into the risk scorer, producing an overall 0–100 score
   and severity/category breakdown.
7. Everything is assembled into a JSON **compliance report** — including a
   `pipeline` block naming which embedding model and LLM actually ran, and
   per-file AST/chunk stats — rendered by the frontend as a dashboard with
   expandable, citation-backed findings.

## Extending this project

- **More languages**: add an entry to `EXTENSION_TO_LANGUAGE` and
  `CHUNK_NODE_TYPES`/`CONTAINER_NODE_TYPES` in `app/parsing/ast_parser.py` —
  `tree-sitter-languages` already bundles grammars for most mainstream
  languages, so it's often a one-line addition.
- **More regulations**: drop a new `.md` file into `app/rag/regulations/`
  following the existing `## CLAUSE-ID: Title` + `Keywords:` format — it's
  picked up automatically and re-embedded/re-indexed on next startup.
- **A different local model**: swap `OLLAMA_MODEL` for any model you've
  pulled (`ollama pull mistral`, `ollama pull llama3.2`, ...) — the client
  code is model-agnostic as long as it's served by Ollama's `/api/chat`.
- **A hosted LLM instead**: `app/llm/client.py` is a single, self-contained
  module — swap `_call_ollama` for any other provider's SDK without touching
  the rest of the pipeline.
- **CI/CD & IDE integration**: the `/api/analyze` endpoint is already a
  clean integration point for a GitHub Action or pre-commit hook.

## Honest limitations

- Detection is regex/heuristic-based on top of AST chunk boundaries, not
  full semantic/dataflow analysis — it will miss obfuscated or indirect
  sensitive-data handling and can false-positive on coincidental matches
  (e.g. a variable named `panNumber` that isn't actually a PAN).
- The regulation knowledge base here is a representative sample (25 clauses),
  not exhaustive legal coverage, and is not a substitute for legal review —
  every generated report says so explicitly.
- Recommendation quality depends on which Llama model you run locally;
  smaller quantized models will be faster but less precise than larger ones.
- The offline hashing-embedder fallback (used only if the FastEmbed model
  can't be downloaded) is meaningfully weaker at semantic matching than the
  real embedding model — it's a safety net, not the intended default path.

## Demo Screesmshots
![alt text](image.png)

![alt text](image-1.png)

![alt text](image-2.png)

