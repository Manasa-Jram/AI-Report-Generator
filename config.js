// ─────────────────────────────────────────────
//  AI Report Builder — Agent Configuration
//  Edit ONLY this file to update credentials.
// ─────────────────────────────────────────────

const AGENT_CONFIG = {
  // ─── Agent 1: Report Preview and Approval Agent ───
  // Handles: mock blueprint generation + human-in-the-loop approval loop
  agent1Id: "<AGENT_1_ID>",
  agent1Name: "<AGENT_1_NAME>",
  a2aEndpoint: "<AGENT_1_A2A_ENDPOINT>",

  // ─── Agent 2: Report Blueprint Generator Agent ───
  // Handles: final SQL + data contract generation from approved blueprint
  agent2Id: "<AGENT_2_ID>",
  agent2Name: "<AGENT_2_NAME>",
  agent2Endpoint: "<AGENT_2_ENDPOINT>",

  // ─── Agent 3: Report Executor (Live Report Generator) ───
  // Handles: execute SQL queries, retrieve live data, render final populated report
  agent3Id: "<AGENT_3_ID>",
  agent3Name: "<AGENT_3_NAME>",
  agent3Endpoint: "<AGENT_3_ENDPOINT>",

  // ─── Auth — same key works for all ICA agents ───
  clineApiKey: "<CLINE_API_KEY>",

  // ─── Legacy / unused ───
  registryId: "<REGISTRY_ID>",
  agentName: "<AGENT_NAME>", // kept for backwards compat
  mcpGatewayUrl: "<MCP_GATEWAY_URL>",
  mcpAccessToken: "<MCP_ACCESS_TOKEN>",
  mcpApiKey: "<MCP_API_KEY>",
};
