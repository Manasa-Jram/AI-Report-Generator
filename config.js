// ─────────────────────────────────────────────
//  AI Report Builder — Agent Configuration
//  Edit ONLY this file to update credentials.
// ─────────────────────────────────────────────

const AGENT_CONFIG = {

  // ─── Agent 1: Report Preview and Approval Agent_b735 ───
  // Handles: mock blueprint generation + human-in-the-loop approval loop
  agent1Id:   "1a054c5c-1549-4cdc-95f0-1871e7e10fa0",
  agent1Name: "Report Preview and Approval Agent_b735",
  a2aEndpoint:
    "https://servicesessentials.ibm.com/apis/v3/ica/agent-registry/1a054c5c-1549-4cdc-95f0-1871e7e10fa0/a2a",

  // ─── Agent 2: Report Blueprint Generator Agent_9675 ───
  // Handles: final SQL + data contract generation from approved blueprint
  agent2Id:   "e7c97f1d-c1ef-4f2e-8143-bd21517e6a39",
  agent2Name: "Report Blueprint Generator Agent_9675",
  agent2Endpoint:
    "https://servicesessentials.ibm.com/apis/v3/ica/agent-registry/e7c97f1d-c1ef-4f2e-8143-bd21517e6a39/a2a",

  // ─── Agent 3: Report Executor (Live Report Generator) ───
  // Handles: execute SQL queries, retrieve live data, render final populated report
  agent3Id:   "b98d3f5d-3a56-4ad2-98d7-72b2f6e1735d",
  agent3Name: "Live Report Generator Agent",
  agent3Endpoint:
    "https://servicesessentials.ibm.com/apis/v3/ica/agent-registry/b98d3f5d-3a56-4ad2-98d7-72b2f6e1735d/a2a",

  // ─── Auth — same key works for all ICA agents ───
  clineApiKey:
    "7:xxx:96ca8495-9263-4979-8c45-959b782f687e:fc2c3091-feaa-457a-9f87-a2dba1c62773:56018549-6321-4e2e-b574-28c3287571ff",

  // ─── Legacy / unused ───
  registryId: "1a054c5c-1549-4cdc-95f0-1871e7e10fa0",
  agentName:  "Report Preview and Approval Agent_b735",  // kept for backwards compat
  mcpGatewayUrl:
    "https://ica-pr-us-south-global-83f075ec965da16d61cd1225fb6731fe-0007.us-south.containers.appdomain.cloud",
  mcpAccessToken:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbkBleGFtcGxlLmNvbSIsImp0aSI6IjZhMmNhNWE1LWI5OTYtNGI0Ny1iMWJmLTBmZjBlMDY4MjM4NCIsInRva2VuX3VzZSI6ImFwaSIsImlhdCI6MTc3OTgwMTM5OCwiaXNzIjoibWNwZ2F0ZXdheSIsImF1ZCI6Im1jcGdhdGV3YXktYXBpIiwidXNlciI6eyJlbWFpbCI6ImFkbWluQGV4YW1wbGUuY29tIiwiZnVsbF9uYW1lIjoiQVBJIFRva2VuIFVzZXIiLCJpc19hZG1pbiI6dHJ1ZSwiYXV0aF9wcm92aWRlciI6ImFwaV90b2tlbiJ9LCJ0ZWFtcyI6WyJmNjg1MzliOWY4M2E0NDdiOTg5NWU4NTYwOTM0MDc5OSJdLCJzY29wZXMiOnsic2VydmVyX2lkIjpudWxsLCJwZXJtaXNzaW9ucyI6WyJzZXJ2ZXJzLmNyZWF0ZSIsInNlcnZlcnMucmVhZCIsInNlcnZlcnMudXBkYXRlIiwic2VydmVycy5kZWxldGUiLCJnYXRld2F5cy5yZWFkIiwidG9vbHMucmVhZCIsInRvb2xzLmV4ZWN1dGUiLCJzZXJ2ZXJzLnVzZSJdLCJpcF9yZXN0cmljdGlvbnMiOltdLCJ0aW1lX3Jlc3RyaWN0aW9ucyI6e319LCJleHAiOjIwOTUxNjEzOTh9.Gsy_jnuZujrZvNmvi2-xuAP21cIVPpXGwT0zPAAT1Q8",
  mcpApiKey: "ak_OumBgPqR_i1mo8SpR7N5LuMHl0yS4BE23SKAnLofZTY",
};
