# RegGuard AI

RegGuard AI is a compliance analysis platform designed to help developers identify regulatory, security, and data-handling issues in software projects.

The system analyzes uploaded source code and project files against predefined compliance rules and provides findings with severity levels, explanations, and recommendations.

## Features

- Upload and analyze project files
- Detect potential compliance issues
- Severity-based findings
- Regulation-based analysis
- Detailed issue descriptions
- Recommended corrective actions
- Compliance dashboard
- Modular MERN architecture

## Supported Regulations

- Digital Personal Data Protection Act (DPDP)
- PCI DSS
- RBI Guidelines
- UIDAI Aadhaar Guidelines

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- REST API

### Analysis

- Pattern-based compliance detection
- Regular Expressions (Regex)
- Rule-based analysis

## Project Structure

```text
RegGuard-AI/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── assets/
│   │   └── lib/
│   └── package.json
│
└── README.md
```

## How It Works

1. User uploads a supported project file.
2. Backend receives and validates the file.
3. The analysis engine scans the source code.
4. Compliance rules are applied.
5. Potential compliance issues are detected.
6. Findings are assigned severity levels.
7. Recommendations are displayed to the user.

## Installation

Clone the repository:

```bash
git clone https://github.com/PiyushWadkar/RegGuard-AI.git
```

Install backend dependencies:

```bash
cd RegGuard-AI/backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

Start the backend:

```bash
cd ../backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

## Future Enhancements

- LLM-based compliance analysis
- Tree-sitter based source-code parsing
- Semantic embeddings
- RAG-based regulation retrieval
- Additional compliance regulations
- Automated compliance reports

## Project Status

RegGuard AI is currently under active development.

## Disclaimer

RegGuard AI is designed to assist with compliance analysis and should not be considered a substitute for professional legal or regulatory advice.