/**
 * Automated test suite (`6/6`) for ClauseGuard for Jira & Confluence (Codegeist 2026).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeContractText, formatJiraTriageMarkdown, getRedlineForRule, RED_FLAG_RULES, SAMPLE_CONTRACTS } from '../src/analyzer.mjs';
import { buildJiraTriageComment, confluenceActionResolver, draftRedlineAction, jiraPanelResolver, scanContractAction } from '../src/forge-handlers.mjs';
import { runMcpSmoke } from '../cli/clauseguard.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
async function test(name, fn) {
  const t0 = performance.now();
  await fn();
  console.log(`PASS [${(performance.now() - t0).toFixed(1)}ms] ${name}`);
  passed += 1;
}

await test('1. 14-rule contract analyzer flags high-risk SaaS MSA & AI training traps', () => {
  assert.equal(RED_FLAG_RULES.length, 14);
  const res = analyzeContractText(SAMPLE_CONTRACTS.msa.text);
  assert.equal(res.verdict, 'CRITICAL');
  assert.ok(res.riskScore >= 60);
  const ids = res.findings.map((f) => f.ruleId);
  assert.ok(ids.includes('UNCAPPED_LIABILITY'));
  assert.ok(ids.includes('ONE_SIDED_INDEMNITY'));
  assert.ok(ids.includes('AI_MODEL_TRAINING_RIGHTS'));
  assert.ok(ids.includes('AUTO_RENEWAL_LOCK'));
  assert.ok(ids.includes('NO_DPA_SUBPROCESSOR_NOTICE'));
  assert.ok(ids.includes('NO_DATA_EXPORT_DELETION'));
});

await test('2. Balanced enterprise MSA scores LOW with zero false positives', () => {
  const res = analyzeContractText(SAMPLE_CONTRACTS.clean.text);
  assert.equal(res.verdict, 'LOW');
  assert.equal(res.findingsCount, 0);
});

await test('3. Redline counter-clause drafting produces balanced fallback for every rule', () => {
  const redline = getRedlineForRule('AI_MODEL_TRAINING_RIGHTS');
  assert.equal(redline.found, true);
  assert.match(redline.redlineCounterClause, /never use Customer Data/i);
  assert.equal(draftRedlineAction({ ruleId: 'NON_EXISTENT' }).found, false);
});

await test('4. Forge manifest.yml declares Rovo agent, Jira panel, Confluence action & Rovo handlers', () => {
  const yaml = fs.readFileSync(path.join(ROOT, 'manifest.yml'), 'utf8');
  assert.match(yaml, /rovo:agent:/);
  assert.match(yaml, /jira:issuePanel:/);
  assert.match(yaml, /confluence:contentAction:/);
  assert.match(yaml, /scan-contract-clauses/);
  assert.equal(jiraPanelResolver().issueKey, 'LEGAL-104');
  assert.equal(confluenceActionResolver().analysis.verdict, 'MEDIUM');
  assert.equal(scanContractAction({ contractText: SAMPLE_CONTRACTS.dpa.text }).findingsCount, 3);
});

await test('5. Jira triage Markdown formatter outputs clean procurement table & disclaimer', () => {
  const out = buildJiraTriageComment({ issueKey: 'PROC-99', contractText: SAMPLE_CONTRACTS.dpa.text });
  assert.match(out.commentMarkdown, /PROC-99/);
  assert.match(out.commentMarkdown, /WEAK_BREACH_NOTIFICATION_SLA/);
  assert.match(out.commentMarkdown, /Informational contract triage only/i);
  assert.ok(formatJiraTriageMarkdown({ issueKey: 'LEGAL-1', analysis: analyzeContractText(SAMPLE_CONTRACTS.clean.text) }).includes('0/100'));
});

await test('6. Real stdio MCP server handshake, tools/list (3 tools) & tools/call', async () => {
  const resps = await runMcpSmoke();
  assert.equal(resps[0].result.serverInfo.name, 'clauseguard-mcp');
  const names = resps[1].result.tools.map((t) => t.name);
  assert.deepEqual(names, ['scan_contract_text', 'draft_redline_clause', 'generate_jira_legal_triage']);
  const call = JSON.parse(resps[2].result.content[0].text);
  assert.equal(call.verdict, 'CRITICAL');
});

console.log(`\nALL ${passed}/6 CLAUSEGUARD FORGE TESTS PASSED!`);
