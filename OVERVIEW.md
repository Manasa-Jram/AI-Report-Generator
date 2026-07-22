# AI Report Builder — Overview

> Turns a plain-English report request into a live, populated data dashboard using a three-agent AI pipeline built on IBM Consulting Advantage (ICA).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Server | `http` (stdlib) — lightweight proxy, no framework |
| Database | SQLite via `better-sqlite3` |
| Data seeding | `xlsx` npm package + inline JS fixtures |
| Frontend | Vanilla HTML / CSS / JS (single `index.html`) |
| AI Platform | IBM Consulting Advantage (ICA) — Agent-to-Agent (A2A) protocol |
| Auth | Bearer token (`clineApiKey`) shared across all three ICA agents |
| Config | Single `config.js` file — all credentials in one place |

---

## Application Flow

```
User (browser)
    │
    │  1. Types a plain-English report request
    ▼
┌──────────────────────────────────────────────────────┐
│                   index.html (SPA)                   │
│  • Renders the chat UI and report preview panels     │
│  • Drives the 3-step Human-in-the-Loop workflow      │
└────────────────────┬─────────────────────────────────┘
                     │  POST /api/agent   (Step 1)
                     ▼
┌──────────────────────────────────────────────────────┐
│                  server.js (proxy)                   │
│  • Parses config.js for endpoints + API key          │
│  • Wraps messages in JSON-RPC 2.0 (message/send)     │
│  • Forwards to ICA over HTTPS (5 min timeout)        │
│  • Exposes /api/db/tables and /api/db/query          │
└──────┬───────────────────────────┬───────────────────┘
       │                           │
       │ HTTPS (A2A)               │ SQLite read-only
       ▼                           ▼
  ICA Agents                  db/report.db
  (see below)                 (auto-seeded)
```

### Step-by-step pipeline

```
Step 1 — Report Blueprint (Mock)   (/api/agent → Agent 1)
──────────────────────────────────────────────────────────
User types:  "Show me monthly revenue by city for Q3"
             │
             ▼
  Agent 1 — Report Preview & Approval Agent
  ┌──────────────────────────────────────────────────────┐
  │  ROLE: Business Analyst / Report Designer            │
  │                                                      │
  │  • Interprets the plain-English report request       │
  │  • Designs a visual report blueprint — KPI tiles,    │
  │    chart types (bar, line, pie), table layouts,      │
  │    section headings, and suggested metrics           │
  │  • Returns structured mock content with placeholder  │
  │    values — NO database queries are run at this step │
  │  • Supports iterative refinement: the user can edit  │
  │    the blueprint and re-submit before approving      │
  └──────────────────────────────────────────────────────┘
             │
             ▼
  UI renders the blueprint for human review
  Human-in-the-Loop checkpoint:
    "Does this layout look right? Approve or Edit"
  → Only on explicit approval does the pipeline advance

──────────────────────────────────────────────────────────
Step 2 — SQL Generation & Data Contract  (/api/agent2 → Agent 2)
──────────────────────────────────────────────────────────
  Human approves the blueprint
             │
             ▼
  Agent 2 — Report Blueprint Generator Agent
  ┌──────────────────────────────────────────────────────┐
  │  ROLE: Data Engineer / SQL Specialist                │
  │                                                      │
  │  • Receives the approved blueprint + the live DB     │
  │    schema (table names, columns, row counts) from    │
  │    /api/db/tables                                    │
  │  • Generates optimized, schema-aware SQL SELECT      │
  │    queries — one per report section / chart          │
  │  • Produces a data contract: exact column names,     │
  │    aggregation functions, grouping keys, and filters │
  │    that Agent 3 must honour when rendering           │
  │  • Ensures queries are safe (SELECT-only) and        │
  │    aligned with the underlying data model            │
  └──────────────────────────────────────────────────────┘
             │
             ▼
  SQL queries + data contract returned to the proxy

──────────────────────────────────────────────────────────
Step 3 — Live Dashboard Generation  (/api/agent3 → Agent 3)
──────────────────────────────────────────────────────────

  ┌── 3a. BROWSER executes all SQL (before Agent 3 is called) ──┐
  │                                                              │
  │  The client (index.html) runs every SQL query from the      │
  │  Agent 2 data contract directly against /api/db/query        │
  │  (SELECT-only enforced; non-SELECT → HTTP 403).             │
  │                                                              │
  │  Results are classified into three buckets:                  │
  │   • KPI queries   — single-row aggregates                   │
  │   • Chart queries — multi-row, 1 label col + numeric cols   │
  │   • Table queries — everything else                         │
  │                                                              │
  │  Pre-built component objects (KPIs, charts, tables) are     │
  │  assembled from the live rows BEFORE calling Agent 3.        │
  └──────────────────────────────────────────────────────────────┘
             │  SQL results + layout contract + pre-built
             │  components sent as context in the prompt
             ▼
  Agent 3 — Live Report Generator Agent
  ┌──────────────────────────────────────────────────────┐
  │  ROLE: BI Developer / Report Assembler               │
  │                                                      │
  │  • Receives the pre-executed query results, the      │
  │    approved UI layout contract (from Agent 2), and   │
  │    the pre-built KPI / chart / table components      │
  │  • Acts as a DATA INJECTOR — binds real values into  │
  │    the exact layout contract slots; must NOT         │
  │    redesign, reorder, or add extra components        │
  │  • Produces the final JSON report payload:           │
  │    — KPI tiles with real numeric values              │
  │    — Charts (bar / line / pie) bound to live data    │
  │    — Data tables with actual rows                    │
  │    — Executive summary + key insights in plain text  │
  │  • If Agent 3 is unreachable (404 / 5xx), the UI     │
  │    falls back to the pre-built local SQL render so   │
  │    the report always appears — no blank screen       │
  └──────────────────────────────────────────────────────┘
             │
             ▼
  Agent 3 JSON parsed → renderAgent3Output() in browser
  Gaps filled from local SQL results (gap-fill merge)
  Final live report displayed in the browser
  Total elapsed time: < 5 minutes end-to-end
```

---

## IBM Consulting Advantage (ICA) Usage

ICA provides the hosted AI agents that power every step of the pipeline.

| What | How |
|---|---|
| **Protocol** | Agent-to-Agent (A2A) — JSON-RPC 2.0 over HTTPS (`method: "message/send"`) |
| **Auth** | Single Bearer token (`clineApiKey`) shared across all three agent endpoints |
| **Endpoints** | Three separate ICA endpoints in `config.js` (`a2aEndpoint`, `agent2Endpoint`, `agent3Endpoint`) |
| **Session tracking** | Each call carries a `sessionId` / `taskId` for ICA conversation continuity |
| **Timeout** | 5-minute HTTPS timeout per agent call (long-running AI inference) |

### Agent Roles in ICA

#### Agent 1 — Report Preview & Approval Agent
- **ICA endpoint:** `a2aEndpoint`
- **Persona:** Business analyst / report designer
- Receives the raw natural-language report request from the user
- Designs and returns a **visual mock blueprint** — KPI tile definitions, chart types (bar, line, pie, table), section layout, and placeholder metric labels
- Does **not** access the database or generate SQL — this is a design-only step
- Enables the human-in-the-loop checkpoint: the user reviews and approves (or iterates on) the blueprint before any data retrieval begins

#### Agent 2 — Report Blueprint Generator Agent
- **ICA endpoint:** `agent2Endpoint`
- **Persona:** Data engineer / SQL specialist
- Receives the **approved blueprint** plus the live database schema (fetched via `/api/db/tables`)
- Generates **optimized, schema-aware SQL SELECT queries** — one query per report section or visualisation
- Produces a **data contract**: maps each query's output columns to the corresponding chart, KPI, or table slot in the blueprint
- Queries are validated as SELECT-only before execution; schema awareness prevents column-not-found errors at runtime

#### Agent 3 — Live Report Generator Agent
- **ICA endpoint:** `agent3Endpoint`
- **Persona:** BI developer / report assembler / data injector
- **SQL is NOT executed by Agent 3.** The browser (`index.html`) runs all SQL queries against `/api/db/query` *before* calling Agent 3, then classifies the rows into KPI, chart, and table buckets and assembles pre-built component objects
- Agent 3 receives: the pre-executed query results, the approved UI layout contract (built by Agent 2), and the pre-built components — all passed inline in the prompt
- Its sole job is **data injection**: bind real values into the exact layout contract slots without redesigning, reordering, or adding extra components
- Produces the final JSON report payload: KPI values, chart datasets, table rows, executive summary, and key insights
- If Agent 3 is unreachable (404 / 5xx), the UI automatically **falls back to a local SQL render** (`buildLocalReport`) so the dashboard always appears — Agent 3 failure never blocks the user
- Any gaps in Agent 3's output (missing KPIs or chart slots) are gap-filled from the local pre-built components before rendering

The proxy in `server.js` never calls ICA directly from the browser — all ICA traffic goes through the local Node server to keep the Bearer token out of the client.

---

## IBM Bob (AI-Assisted Development) Usage

IBM Bob was used throughout the development of this project as an AI pair-programmer:

| Area | How Bob was used |
|---|---|
| **Scaffolding** | Generated the initial `server.js` proxy structure with all three `/api/agentN` routes and the JSON-RPC envelope format |
| **DB layer** | Wrote `db/setup.js` — all three domain schemas (Finance, Healthcare, Insurance) and the seed data (200+ rows) |
| **Frontend** | Built the dark-theme SPA (`index.html`) — topbar, chat panel, step tracker, report preview panels, and the human-in-the-loop approval flow |
| **Config design** | Proposed the single `config.js` pattern so all credentials live in one file that is `.gitignore`-d |
| **Documentation** | Authored `README.md`, `OVERVIEW.md`, and the technical documentation HTML |
| **Pitch assets** | Produced the 3-page print-to-PDF pitch deck and the enhanced presentation deck HTML files |
| **Debugging** | Diagnosed JSON-RPC payload mismatches and CORS preflight issues in the proxy |

---

## Project Structure

```
ai-report-builder/
├── index.html          # SPA — all UI, step tracker, agent calls, report rendering
├── server.js           # Local proxy — ICA forwarding + SQLite query endpoints
├── config.js           # Credentials: agent IDs, A2A endpoints, Bearer key
├── package.json        # Dependencies: better-sqlite3, xlsx
├── db/
│   ├── setup.js        # Seeds report.db with Finance / Healthcare / Insurance data
│   └── report.db       # SQLite DB (auto-generated on first run, not committed)
├── Documents/
│   └── ai-report-builder-technical-documentation.html
├── ai-report-builder-3-page-pitch-print-to-pdf.html
├── ai-report-builder-enhanced-presentation-deck.html
└── MOCK data/          # Raw source files used to design the seed data
```

---

## Database

SQLite (`db/report.db`) — seeded automatically on first `node server.js` run.

| Domain | Tables | Key columns |
|---|---|---|
| **Healthcare** | `PATIENT`, `DOCTOR`, `APPOINTMENT`, `BILL`, `LAB_RESULT` | PatientID, DoctorID, AppointmentID, BillAmount, TestName |
| **Finance** | `TRANSACTION`, `CUSTOMER` | TransactionID, CustomerID, Amount, Category, Status |
| **Insurance** | `INSURANCE_CLAIMS` | ClaimID, PolicyNo, ClaimAmount, Status |

Only `SELECT` queries are permitted at runtime — the `/api/db/query` endpoint rejects anything else with HTTP 403.

---

## API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/agent` | POST | Proxy → ICA Agent 1 (mock blueprint) |
| `/api/agent2` | POST | Proxy → ICA Agent 2 (SQL + data contract) |
| `/api/agent3` | POST | Proxy → ICA Agent 3 (live report) |
| `/api/db/tables` | GET | Returns all tables, columns, row counts, and 3-row sample |
| `/api/db/query` | POST | Executes a read-only SQL SELECT against `report.db` |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your ICA credentials
#    Edit config.js — set agent IDs, endpoints, clineApiKey

# 3. Start the server (auto-seeds the DB on first run)
node server.js
# → http://localhost:3000
```
