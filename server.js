// ─────────────────────────────────────────────
//  AI Report Builder — Local Proxy Server
//  Run: node server.js  →  http://localhost:3000
// ─────────────────────────────────────────────

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const url = require("url");
const Database = require("better-sqlite3");
const { setup, DB_PATH } = require("./db/setup");

// ── Auto-setup DB if not present ──
if (!fs.existsSync(DB_PATH)) {
  console.log("First run — building database from XLSX/CSV files…");
  setup();
}
const db = new Database(DB_PATH, { readonly: true });
console.log("✔  Database connected:", DB_PATH);

// ── Load config ──
const config = (() => {
  const raw = fs.readFileSync(path.join(__dirname, "config.js"), "utf8");
  const match = raw.match(/const AGENT_CONFIG\s*=\s*(\{[\s\S]*?\});/);
  if (!match) throw new Error("Could not parse config.js");
  return Function('"use strict"; return ' + match[1])();
})();

// ✅ Confirmed working: A2A endpoint + Bearer cline key
const ENDPOINT = config.a2aEndpoint;
const ENDPOINT2 = config.agent2Endpoint;
const ENDPOINT3 = config.agent3Endpoint;
const AUTH = "Bearer " + config.clineApiKey;

console.log("\n✔  Config loaded");
console.log("   Agent 1 :", config.agent1Name || config.agentName);
console.log("   Agent 2 :", config.agent2Name || "(not configured)");
console.log("   Agent 3 :", config.agent3Name || "(not configured)");
console.log("   Endpoint:", ENDPOINT);

const MIME = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
};
const PORT = 3000;

// ── HTTPS POST (5 min timeout) ──
function httpsPost(endpoint, bodyStr) {
  return new Promise((resolve, reject) => {
    const target = new url.URL(endpoint);
    const req = https.request(
      {
        hostname: target.hostname,
        port: 443,
        path: target.pathname,
        method: "POST",
        timeout: 300000,
        headers: {
          "Content-Type": "application/json",
          Authorization: AUTH,
          Accept: "application/json",
          "Content-Length": Buffer.byteLength(bodyStr),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (c) => {
          data += c;
        });
        res.on("end", () => resolve({ status: res.statusCode, body: data }));
      },
    );
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Request timed out"));
    });
    req.on("error", reject);
    req.write(bodyStr);
    req.end();
  });
}

// ── HTTP Server ──
const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // POST /api/agent → ICA A2A
  if (req.method === "POST" && parsed.pathname === "/api/agent") {
    let body = "";
    req.on("data", (c) => {
      body += c;
    });
    req.on("end", async () => {
      let payload;
      try {
        payload = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }
      const userMessage = payload.message?.content || payload.message || "";
      const taskId = payload.sessionId || "task-" + Date.now();
      const bodyStr = JSON.stringify({
        jsonrpc: "2.0",
        id: taskId,
        method: "message/send",
        params: {
          id: taskId,
          message: {
            role: "user",
            messageId: taskId + "-msg",
            parts: [{ kind: "text", text: userMessage }],
          },
        },
      });

      console.log(
        `\n→ [${new Date().toISOString()}] "${userMessage.slice(0, 80)}"`,
      );
      try {
        const r = await httpsPost(ENDPOINT, bodyStr);
        console.log(`← Status: ${r.status}`);
        console.log(`← Full response:\n${r.body}\n`);
        res.writeHead(200, { "Content-Type": "application/json" });
        let parsed;
        try {
          parsed = JSON.parse(r.body);
        } catch (e) {
          parsed = r.body;
        }
        res.end(JSON.stringify({ upstreamStatus: r.status, output: parsed }));
      } catch (err) {
        console.error("  ERR:", err.message);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ upstreamStatus: 502, error: err.message }));
      }
    });
    return;
  }

  // POST /api/agent2 → ICA A2A call to Agent 2 (Report Blueprint Generator)
  if (req.method === "POST" && parsed.pathname === "/api/agent2") {
    let body = "";
    req.on("data", (c) => {
      body += c;
    });
    req.on("end", async () => {
      let payload;
      try {
        payload = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }
      const userMessage = payload.message?.content || payload.message || "";
      const taskId = payload.sessionId || "a2-task-" + Date.now();
      const bodyStr = JSON.stringify({
        jsonrpc: "2.0",
        id: taskId,
        method: "message/send",
        params: {
          id: taskId,
          message: {
            role: "user",
            messageId: taskId + "-msg",
            parts: [{ kind: "text", text: userMessage }],
          },
        },
      });

      console.log(
        `\n→ [Agent2][${new Date().toISOString()}] "${userMessage.slice(0, 120)}"`,
      );
      try {
        const r = await httpsPost(ENDPOINT2, bodyStr);
        console.log(`← [Agent2] Status: ${r.status}`);
        console.log(`← [Agent2] Response:\n${r.body}\n`);
        res.writeHead(200, { "Content-Type": "application/json" });
        let parsed;
        try {
          parsed = JSON.parse(r.body);
        } catch (e) {
          parsed = r.body;
        }
        res.end(JSON.stringify({ upstreamStatus: r.status, output: parsed }));
      } catch (err) {
        console.error("  [Agent2] ERR:", err.message);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ upstreamStatus: 502, error: err.message }));
      }
    });
    return;
  }

  // POST /api/agent3 → ICA A2A call to Agent 3 (Live Report Generator)
  if (req.method === "POST" && parsed.pathname === "/api/agent3") {
    let body = "";
    req.on("data", (c) => {
      body += c;
    });
    req.on("end", async () => {
      let payload;
      try {
        payload = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }
      const userMessage = payload.message?.content || payload.message || "";
      const taskId = payload.sessionId || "a3-task-" + Date.now();
      const bodyStr = JSON.stringify({
        jsonrpc: "2.0",
        id: taskId,
        method: "message/send",
        params: {
          id: taskId,
          message: {
            role: "user",
            messageId: taskId + "-msg",
            parts: [{ kind: "text", text: userMessage }],
          },
        },
      });

      console.log(
        `\n→ [Agent3][${new Date().toISOString()}] "${userMessage.slice(0, 120)}"`,
      );
      try {
        const r = await httpsPost(ENDPOINT3, bodyStr);
        console.log(`← [Agent3] Status: ${r.status}`);
        console.log(`← [Agent3] Response:\n${r.body}\n`);
        res.writeHead(200, { "Content-Type": "application/json" });
        let parsed;
        try {
          parsed = JSON.parse(r.body);
        } catch (e) {
          parsed = r.body;
        }
        res.end(JSON.stringify({ upstreamStatus: r.status, output: parsed }));
      } catch (err) {
        console.error("  [Agent3] ERR:", err.message);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ upstreamStatus: 502, error: err.message }));
      }
    });
    return;
  }

  // GET /api/db/tables → list all tables + columns + row counts
  if (req.method === "GET" && parsed.pathname === "/api/db/tables") {
    try {
      const tables = db
        .prepare(
          `SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`,
        )
        .all();
      const result = tables.map(({ name }) => {
        const cols = db
          .prepare(`PRAGMA table_info("${name}")`)
          .all()
          .map((c) => ({ name: c.name, type: c.type }));
        const count = db.prepare(`SELECT COUNT(*) as n FROM "${name}"`).get().n;
        const sample = db.prepare(`SELECT * FROM "${name}" LIMIT 3`).all();
        return { table: name, columns: cols, rowCount: count, sample };
      });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result, null, 2));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // POST /api/db/query → run a SQL SELECT query
  if (req.method === "POST" && parsed.pathname === "/api/db/query") {
    let body = "";
    req.on("data", (c) => {
      body += c;
    });
    req.on("end", () => {
      try {
        const { sql } = JSON.parse(body);
        if (!sql) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "Missing sql field" }));
          return;
        }
        // Safety: only allow SELECT
        if (!/^\s*SELECT/i.test(sql)) {
          res.writeHead(403);
          res.end(JSON.stringify({ error: "Only SELECT queries allowed" }));
          return;
        }
        const rows = db.prepare(sql).all();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ rows, count: rows.length }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Static files
  let filePath = parsed.pathname === "/" ? "/index.html" : parsed.pathname;
  filePath = path.join(__dirname, filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath)] || "text/plain",
    });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log("\n┌─────────────────────────────────────────┐");
  console.log("│  AI Report Builder — Proxy Server        │");
  console.log(`│  Open: http://localhost:${PORT}              │`);
  console.log("└─────────────────────────────────────────┘\n");
});
