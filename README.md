# ClauseGuard for Jira & Confluence

**Atlassian Forge Legal Triage App, Rovo Agent (`clauseguard-rovo-agent`) & Zero-Dep `stdio` MCP Server** built for **Codegeist 2026** (*Apps for Business Teams + Best Agents + Best Atlassian MCP*).

- **Interactive Live Simulator:** https://trantai2911-ai.github.io/clauseguard-forge/
- **License:** MIT (`zero external runtime dependencies`, Node `>=18`)

## Features
1. **14-Rule Commercial / SaaS / AI Contract Engine (`src/analyzer.mjs`):** Flags uncapped liability, unlimited indemnity, silent 90-day auto-renewal locks, AI model training rights on customer Jira/Confluence data, background IP overreach, delayed 30-day breach notification, missing JSON/CSV export, and more.
2. **Atlassian Forge App (`manifest.yml` + `src/forge-handlers.mjs`):** Declares `jira:issuePanel`, `confluence:contentAction`, `rovo:agent`, and 3 reusable `action` modules.
3. **Zero-Dep MCP Server (`mcp/server.mjs`):** Exposes `scan_contract_text`, `draft_redline_clause`, and `generate_jira_legal_triage` over `stdio` JSON-RPC 2.0.

## Deploy to Atlassian Developer Site (Free)
```bash
npm install -g @forge/cli
forge login
forge register
forge deploy
forge install --product jira --site <your-dev-site>.atlassian.net
```

## Verify Locally
```bash
npm test
node cli/clauseguard.mjs --sample msa --format md
node cli/clauseguard.mjs --mcp-smoke
```
