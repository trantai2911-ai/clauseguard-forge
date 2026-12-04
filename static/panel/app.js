import { analyzeContractText, formatJiraTriageMarkdown, SAMPLE_CONTRACTS } from './src/analyzer.mjs';

const els = {
  sampleSelect: document.getElementById('sampleSelect'),
  issueKeyInput: document.getElementById('issueKeyInput'),
  contractInput: document.getElementById('contractInput'),
  scanBtn: document.getElementById('scanBtn'),
  scoreVal: document.getElementById('scoreVal'),
  verdictVal: document.getElementById('verdictVal'),
  countVal: document.getElementById('countVal'),
  summaryText: document.getElementById('summaryText'),
  rovoTrace: document.getElementById('rovoTrace'),
  findingsList: document.getElementById('findingsList'),
  jiraPreview: document.getElementById('jiraPreview'),
  copyJiraBtn: document.getElementById('copyJiraBtn'),
  downloadJsonBtn: document.getElementById('downloadJsonBtn')
};

let latestAnalysis = null;
let latestMarkdown = '';

for (const s of Object.values(SAMPLE_CONTRACTS)) {
  const opt = document.createElement('option');
  opt.value = s.id;
  opt.textContent = s.label;
  els.sampleSelect.appendChild(opt);
}
els.contractInput.value = SAMPLE_CONTRACTS.msa.text;

function runScan() {
  const issueKey = els.issueKeyInput.value.trim() || 'LEGAL-104';
  const analysis = analyzeContractText(els.contractInput.value);
  const md = formatJiraTriageMarkdown({ issueKey, analysis });
  latestAnalysis = analysis;
  latestMarkdown = md;

  els.scoreVal.textContent = `${analysis.riskScore}/100`;
  els.verdictVal.textContent = analysis.verdict;
  els.verdictVal.className = `val v-${analysis.verdict}`;
  els.countVal.textContent = analysis.findingsCount;
  els.summaryText.textContent = analysis.summary;

  els.rovoTrace.innerHTML = [
    `1. Rovo invoked <code>scan-contract-clauses</code> on ${analysis.wordCount} words -> ${analysis.findingsCount} red flag(s)`,
    `2. Invoked <code>draft-redline-counterproposal</code> for each flagged ruleId`,
    `3. Invoked <code>generate-jira-legal-triage</code> for issue <code>${issueKey}</code>`
  ]
    .map((line) => `<div class="rovo-step">${line}</div>`)
    .join('');

  els.findingsList.innerHTML =
    analysis.findings.length === 0
      ? `<div class="f-card f-LOW"><strong>CLEAN:</strong> Zero red-flag traps matched across all 14 commercial/AI rules.</div>`
      : analysis.findings
          .map(
            (f) => `<div class="f-card f-${f.severity}">
              <div class="f-head"><span>[${f.severity}] ${f.title}</span><code>${f.ruleId} (+${f.weight})</code></div>
              <div>${f.rationale}</div>
              <div class="snippet">Matched: "${f.matchedSnippet}"</div>
              <div class="redline"><strong>Suggested Redline Counter-Clause:</strong> ${f.redlineCounterClause}</div>
            </div>`
          )
          .join('');

  els.jiraPreview.textContent = md;
}

els.sampleSelect.addEventListener('change', () => {
  const s = SAMPLE_CONTRACTS[els.sampleSelect.value];
  if (s) {
    els.contractInput.value = s.text;
    els.issueKeyInput.value = s.title.split(':')[0];
    runScan();
  }
});

els.scanBtn.addEventListener('click', runScan);
els.copyJiraBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(latestMarkdown);
  els.copyJiraBtn.textContent = 'Copied Jira Markdown!';
  setTimeout(() => {
    els.copyJiraBtn.textContent = 'Copy Jira Triage Comment';
  }, 1400);
});
els.downloadJsonBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ issueKey: els.issueKeyInput.value, analysis: latestAnalysis }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `clauseguard-${els.issueKeyInput.value.trim() || 'report'}.json`;
  a.click();
});

runScan();
