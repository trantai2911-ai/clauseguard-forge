#!/usr/bin/env node
/**
 * ClauseGuard CLI — Scan sample/stdin contracts or run stdio MCP server smoke check.
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeContractText, formatJiraTriageMarkdown, SAMPLE_CONTRACTS } from '../src/analyzer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = { sample: 'msa', issue: 'LEGAL-104', format: 'md', mcpSmoke: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--sample' && argv[i + 1]) opts.sample = argv[++i];
    else if (a === '--issue' && argv[i + 1]) opts.issue = argv[++i];
    else if (a === '--format' && argv[i + 1]) opts.format = argv[++i];
    else if (a === '--mcp-smoke') opts.mcpSmoke = true;
  }
  return opts;
}

export async function runMcpSmoke() {
  const serverPath = path.join(ROOT, 'mcp', 'server.mjs');
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'pipe'] });
    const responses = [];
    let outBuf = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('ClauseGuard MCP smoke timed out'));
    }, 8000);

    child.stdout.on('data', (chunk) => {
      outBuf += chunk.toString('utf8');
      const lines = outBuf.split('\n');
      outBuf = lines.pop() || '';
      for (const line of lines) {
        if (!line.trim()) continue;
        responses.push(JSON.parse(line));
        if (responses.length >= 3) {
          clearTimeout(timer);
          child.kill();
          resolve(responses);
        }
      }
    });

    const reqs = [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'smoke', version: '1.0' } } },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'scan_contract_text', arguments: { contractText: SAMPLE_CONTRACTS.msa.text } } }
    ];
    for (const r of reqs) child.stdin.write(`${JSON.stringify(r)}\n`);
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.mcpSmoke) {
    const resps = await runMcpSmoke();
    const tools = resps[1]?.result?.tools?.map((t) => t.name) || [];
    const scan = JSON.parse(resps[2]?.result?.content?.[0]?.text || '{}');
    console.log(JSON.stringify({ server: resps[0]?.result?.serverInfo, tools, sampleVerdict: scan.verdict, riskScore: scan.riskScore, findingsCount: scan.findingsCount }, null, 2));
    return;
  }
  const sample = SAMPLE_CONTRACTS[opts.sample] || SAMPLE_CONTRACTS.msa;
  const analysis = analyzeContractText(sample.text);
  if (opts.format === 'json') console.log(JSON.stringify({ issueKey: opts.issue, analysis }, null, 2));
  else console.log(formatJiraTriageMarkdown({ issueKey: opts.issue, analysis }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
