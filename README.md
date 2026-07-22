# AI Report Builder — IBM Consulting Advantage

A three-agent AI pipeline that turns a plain-English report request into a live data dashboard.

## How it works

| Step | Agent | What it does |
|------|-------|--------------|
| 1 | Mock Blueprint Agent | Generates a visual report mock with layout, KPIs, and chart types |
| 2 | SQL Generator Agent | Produces SQL queries and a data contract from the approved blueprint |
| 3 | Live Report Agent | Executes queries against the live database and renders the final dashboard |

## Prerequisites

- Node.js 18+
- IBM Consulting Advantage agent endpoints configured in `config.js`

## Setup

```bash
cd ai-report-builder
npm install
```

## Configuration

Edit `config.js` and set your agent IDs, endpoints, and API key:

```js
const AGENT_CONFIG = {
  agent1Id:       "...",
  a2aEndpoint:    "https://servicesessentials.ibm.com/...",
  agent2Id:       "...",
  agent2Endpoint: "https://servicesessentials.ibm.com/...",
  agent3Id:       "...",
  agent3Endpoint: "https://servicesessentials.ibm.com/...",
  clineApiKey:    "Bearer <your-key>",
};
```

> **Note:** `config.js` contains credentials — do not commit it to a public repository.

## Run

```bash
node server.js
```

Opens at **http://localhost:3000**

The database (`db/report.db`) is created automatically on first run. To rebuild it manually:

```bash
node db/setup.js
```

## Project structure

```
ai-report-builder/
├── index.html    # Single-page app — all UI and client logic
├── server.js     # Proxy server — forwards to ICA agents, serves DB queries
├── config.js     # Agent IDs, endpoints, API key
└── db/
    ├── setup.js  # Seeds report.db with sample data
    └── report.db # SQLite database (auto-generated, do not commit)
```

## Database

SQLite with sample data across three domains:

| Domain | Tables |
|--------|--------|
| Finance | `TRANSACTION`, `CUSTOMER` |
| Healthcare | `PATIENT`, `DOCTOR`, `APPOINTMENT`, `BILL`, `LAB_RESULT` |
| Insurance | `INSURANCE_CLAIMS` |

## API routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/agent` | POST | Proxy → Agent 1 |
| `/api/agent2` | POST | Proxy → Agent 2 |
| `/api/agent3` | POST | Proxy → Agent 3 |
| `/api/db/tables` | GET | Live schema with row counts |
| `/api/db/query` | POST | Execute a read-only SQL query |

## .gitignore recommendations

```
node_modules/
db/report.db
db/report.db-shm
db/report.db-wal
config.js
```
