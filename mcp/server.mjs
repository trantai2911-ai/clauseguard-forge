#!/usr/bin/env node
/**
 * ClauseGuard for Jira & Confluence — Zero-Dep stdio JSON-RPC 2.0 MCP Server.
 * Exposes 3 tools matching the Forge Rovo agent actions (supports newline & Content-Length framing).
 */

import { scanContractAction, draftRedlineAction, buildJiraTriageComment } from '../src/forge-handlers.mjs';

const SERVER_INFO = { name: 'clauseguard-mcp', version: '1.0.0' };
const PROTOCOL_VERSION = '2024-11-05';

const TOOLS = [
  {
    name: 'scan_contract_text',
    description: 'Scan commercial, SaaS MSA, or AI vendor DPA contract text for 14 red-flag rules and return risk score + counter-clauses.',
    inputSchema: {
      type: 'object',
      properties: { contractText: { type: 'string' } },
      required: ['contractText']
    }
  },
  {
    name: 'draft_redline_clause',
    description: 'Return balanced mutual/capped replacement clause language for a specific ClauseGuard ruleId.',
    inputSchema: {
      type: 'object',
      properties: { ruleId: { type: 'string' } },
      required: ['ruleId']
    }
  },
  {
    name: 'generate_jira_legal_triage',
    description: 'Generate a ready-to-post Jira Legal Triage Markdown comment for an issue key and contract body.',
    inputSchema: {
      type: 'object',
      properties: {
        issueKey: { type: 'string' },
        contractText: { type: 'string' }
      },
      required: ['contractText']
    }
  }
];

let useContentLength = false;

function writeMessage(msg) {
  const json = JSON.stringify(msg);
  if (useContentLength) {
    process.stdout.write(`Content-Length: ${Buffer.byteLength(json, 'utf8')}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

function handleJsonRpc(msg) {
  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;
  if (method === 'initialize') {
    return writeMessage({ jsonrpc: '2.0', id, result: { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO } });
  }
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') return;
  if (method === 'tools/list') {
    return writeMessage({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    const args = params?.arguments || {};
    let out;
    if (params?.name === 'scan_contract_text') out = scanContractAction(args);
    else if (params?.name === 'draft_redline_clause') out = draftRedlineAction(args);
    else if (params?.name === 'generate_jira_legal_triage') out = buildJiraTriageComment(args);
    else throw new Error(`Unknown tool: ${params?.name}`);
    return writeMessage({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], isError: false } });
  }
  if (!isNotification) {
    writeMessage({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

let buffer = Buffer.alloc(0);
process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  while (buffer.length > 0) {
    if (buffer.indexOf('Content-Length:') === 0) {
      useContentLength = true;
      const sep = buffer.indexOf('\r\n\r\n');
      if (sep === -1) return;
      const len = Number(/Content-Length:\s*(\d+)/i.exec(buffer.slice(0, sep).toString('utf8'))?.[1] || 0);
      if (buffer.length < sep + 4 + len) return;
      const body = buffer.slice(sep + 4, sep + 4 + len).toString('utf8');
      buffer = buffer.slice(sep + 4 + len);
      handleJsonRpc(JSON.parse(body));
      continue;
    }
    const nl = buffer.indexOf('\n');
    if (nl === -1) return;
    const line = buffer.slice(0, nl).toString('utf8').trim();
    buffer = buffer.slice(nl + 1);
    if (line) handleJsonRpc(JSON.parse(line));
  }
});
process.stdin.resume();
