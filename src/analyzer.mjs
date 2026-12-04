/**
 * ClauseGuard for Jira & Confluence — Deterministic 14-Rule SaaS, AI & Commercial Contract Analyzer.
 * Pure ES module safe for Forge Node 20 runtime, local MCP server, CLI, and static web preview.
 */

export const RED_FLAG_RULES = [
  {
    id: 'UNCAPPED_LIABILITY',
    severity: 'CRITICAL',
    weight: 18,
    title: 'Uncapped or One-Sided Unlimited Liability',
    pattern: /\b(unlimited liability|without\s+(?:any\s+)?cap|no\s+(?:maximum\s+)?cap\s+on\s+(?:customer|vendor)?\s*liability|liable\s+for\s+all\s+direct\s+and\s+consequential\s+damages)\b/i,
    rationale: 'Exposes the signing organization beyond contract fees and breaks standard B2B procurement insurance limits.',
    redlineCounterClause:
      'Except for willful misconduct, each party’s aggregate liability arising out of this Agreement shall be mutually capped at the greater of $50,000 or total fees paid/payable in the 12 months preceding the claim, excluding indirect or consequential damages.'
  },
  {
    id: 'ONE_SIDED_INDEMNITY',
    severity: 'HIGH',
    weight: 12,
    title: 'Broad Uncapped Indemnification Obligation',
    pattern: /\b(indemnify,?\s+defend,?\s+and\s+hold\s+harmless[\s\S]{0,120}(?:any\s+and\s+all\s+claims|all\s+losses\s+whatsoever|without\s+limitation))\b/i,
    rationale: 'Forces one party to absorb open-ended third-party claims without notice, defense-control rights, or mutual carve-outs.',
    redlineCounterClause:
      'Indemnification obligations shall be mutual for third-party IP infringement and bodily injury claims only, conditioned on prompt written notice, sole control of defense, and subject to the Agreement’s aggregate liability cap.'
  },
  {
    id: 'AUTO_RENEWAL_LOCK',
    severity: 'HIGH',
    weight: 10,
    title: 'Silent Long-Notice Auto-Renewal Lock-In',
    pattern: /\b(automatically\s+renew(?:s|ed)?\s+for\s+(?:successive|additional)\s+(?:12[- ]?month|annual|multi[- ]?year)\s+terms?[\s\S]{0,100}(?:60|90|120)\s+days?\s+(?:prior\s+)?written\s+notice)\b/i,
    rationale: 'Requires 60–120 day advance cancellation notice, frequently trapping Finance & Procurement teams in unwanted annual spend.',
    redlineCounterClause:
      'This Agreement shall renew only upon mutual written agreement (or automatically renew month-to-month after the Initial Term), cancellable by either party upon 15 days’ written notice without penalty.'
  },
  {
    id: 'UNILATERAL_PRICE_HIKE',
    severity: 'MEDIUM',
    weight: 8,
    title: 'Unrestricted Unilateral Price Escalation',
    pattern: /\b(may\s+(?:increase|modify|adjust)\s+(?:fees|pricing|rates)\s+at\s+any\s+time\s+upon\s+(?:notice|its\s+sole\s+discretion)|sole\s+discretion\s+to\s+revise\s+pricing)\b/i,
    rationale: 'Allows mid-term or uncapped renewal fee spikes with zero budget protection.',
    redlineCounterClause:
      'Subscription fees are fixed for the Initial Term and any renewal increase shall not exceed the lesser of CPI or 5% per year upon at least 45 days’ advance notice prior to renewal.'
  },
  {
    id: 'AI_MODEL_TRAINING_RIGHTS',
    severity: 'CRITICAL',
    weight: 16,
    title: 'Unrestricted AI Training on Customer Data',
    pattern: /\b((?:grant(?:s)?|license)\s+(?:vendor\s+)?(?:a\s+)?(?:perpetual|irrevocable|worldwide|royalty[- ]free)[\s\S]{0,80}\b(?:train|fine[- ]?tune)\b[\s\S]{0,60}\bon\s+customer\s+data)\b/i,
    rationale: 'Permits SaaS/AI vendors to ingest confidential Jira tickets, Confluence docs, and customer PII into shared foundation models.',
    redlineCounterClause:
      'Vendor shall never use Customer Data, Prompts, or Outputs to train, fine-tune, or evaluate any generalized or third-party AI/ML models without Customer’s explicit prior written opt-in.'
  },
  {
    id: 'BACKGROUND_IP_OVERREACH',
    severity: 'CRITICAL',
    weight: 15,
    title: 'Broad IP Assignment Capturing Pre-Existing / Derivative IP',
    pattern: /\b(assign(?:s)?\s+all\s+right,?\s+title,?\s+and\s+interest\s+in\s+all\s+work\s+product[\s\S]{0,90}including\s+(?:pre[- ]existing|background|derivative|general)\s+tools?)\b/i,
    rationale: 'Over-broad work-for-hire or assignment language can transfer internal tooling and reusable libraries unintentionally.',
    redlineCounterClause:
      'Each party retains sole ownership of its Background IP. Client receives ownership solely in bespoke Deliverables created exclusively for Client upon full payment, plus a non-exclusive license to embedded vendor Background IP.'
  },
  {
    id: 'NO_DPA_SUBPROCESSOR_NOTICE',
    severity: 'HIGH',
    weight: 9,
    title: 'Subprocessor Onboarding Without Objection Rights',
    pattern: /\b(engage\s+(?:any\s+)?third[- ]party\s+subprocessors?\s+without\s+(?:prior\s+)?notice|no\s+obligation\s+to\s+notify\s+of\s+subprocessors?)\b/i,
    rationale: 'Violates GDPR Art. 28 and enterprise SOC 2 vendor governance by preventing objection to risky sub-vendors.',
    redlineCounterClause:
      'Vendor shall maintain an up-to-date subprocessor registry, provide at least 30 days’ advance email notice of new subprocessors, and allow termination with pro-rata refund if Customer objects on reasonable data-protection grounds.'
  },
  {
    id: 'UNILATERAL_TERMS_AMENDMENT',
    severity: 'MEDIUM',
    weight: 8,
    title: 'Silent Online Terms / SLA Amendment ("Clickwrap Override")',
    pattern: /\b(modify\s+(?:these\s+terms|this\s+agreement)\s+at\s+any\s+time\s+by\s+posting|continued\s+use\s+constitutes\s+acceptance\s+of\s+(?:any|modified)\s+terms)\b/i,
    rationale: 'Lets the counterparty rewrite negotiated legal terms by quietly updating a webpage.',
    redlineCounterClause:
      'No amendment or modification to this signed Order Form or MSA shall take effect unless executed in writing by authorized representatives of both parties; online URL terms apply solely to non-material technical documentation.'
  },
  {
    id: 'TERMINATION_FOR_CONVENIENCE_ASYMMETRY',
    severity: 'MEDIUM',
    weight: 7,
    title: 'Asymmetric Termination & No Pro-Rata Refund',
    pattern: /\b(vendor\s+may\s+terminate\s+for\s+convenience[\s\S]{0,100}fees\s+(?:are\s+)?strictly\s+non[- ]refundable|all\s+prepaid\s+fees\s+forfeited\s+upon\s+termination)\b/i,
    rationale: 'Allows vendor to cancel mid-year for convenience while keeping 100% of prepaid annual fees.',
    redlineCounterClause:
      'If Vendor terminates without cause or Customer terminates for uncured material breach, Vendor shall refund all prepaid, unused subscription fees on a pro-rata basis within 30 days.'
  },
  {
    id: 'WEAK_BREACH_NOTIFICATION_SLA',
    severity: 'HIGH',
    weight: 9,
    title: 'Delayed Security Breach Notification Window',
    pattern: /\b(notify\s+customer\s+within\s+(?:14|15|30)\s+(?:business\s+)?days\s+of\s+(?:any\s+)?(?:security\s+incident|data\s+breach)|commercially\s+reasonable\s+time\s+after\s+investigating)\b/i,
    rationale: 'Fails GDPR 72-hour regulatory breach reporting deadlines.',
    redlineCounterClause:
      'Vendor shall notify Customer in writing without undue delay and no later than 48 hours after confirming a Personal Data Breach affecting Customer Data, with ongoing remediation updates.'
  },
  {
    id: 'LONG_NON_SOLICIT_RESTRAINT',
    severity: 'MEDIUM',
    weight: 7,
    title: 'Punitive Liquidated-Damages Non-Solicitation',
    pattern: /\b(non[- ]solicitation\s+for\s+(?:24|36)\s+months[\s\S]{0,100}(?:liquidated\s+damages|200%\s+of\s+annual\s+salary))\b/i,
    rationale: 'Broad 24–36 month hiring freezes with punitive salary penalties trigger unexpected HR disputes even for inbound job applicants.',
    redlineCounterClause:
      'Mutual 12-month non-solicitation shall apply solely to personnel directly engaged under an active SOW and shall exclude general public job advertisements or employee-initiated applications.'
  },
  {
    id: 'ARBITRATION_CLASS_WAIVER_REMOTE_VENUE',
    severity: 'LOW',
    weight: 5,
    title: 'Mandatory Foreign Venue + Fee-Shifting Imbalance',
    pattern: /\b(exclusive\s+jurisdiction\s+of[\s\S]{0,60}(?:cayman|delaware\s+chancery|zurich|singapore)[\s\S]{0,80}prevailing\s+party\s+fees\s+solely\s+to\s+vendor)\b/i,
    rationale: 'Shifts litigation economics entirely against the buyer if a billing or SLA dispute arises.',
    redlineCounterClause:
      'Disputes shall be resolved in the mutually agreed neutral venue of [Customer Jurisdiction / Delaware] with each party bearing its own attorneys’ fees unless otherwise awarded mutually.'
  },
  {
    id: 'NO_DATA_EXPORT_DELETION',
    severity: 'HIGH',
    weight: 9,
    title: 'Missing Post-Termination Data Export & Certified Deletion',
    pattern: /\b(delete\s+customer\s+data\s+immediately\s+upon\s+expiration\s+without\s+export|no\s+obligation\s+to\s+provide\s+data\s+retrieval)\b/i,
    rationale: 'Creates operational lock-in by threatening instant data loss upon non-renewal.',
    redlineCounterClause:
      'For 30 days following termination or expiration, Vendor shall provide self-serve export of all Customer Data in standard JSON/CSV formats at no additional charge, followed by certified deletion within 30 days.'
  },
  {
    id: 'OPEN_SOURCE_CONTAMINATION_SILENCE',
    severity: 'MEDIUM',
    weight: 6,
    title: 'Unrestricted Copyleft / GPL Injection Warranty Gap',
    pattern: /\b(as[- ]is\s+with\s+no\s+open[- ]source\s+warranty|may\s+incorporate\s+copyleft\s+components?\s+without\s+disclosure)\b/i,
    rationale: 'Undisclosed AGPL/GPL dependencies in custom software deliverables can force proprietary codebase disclosure.',
    redlineCounterClause:
      'Vendor warrants that Deliverables shall not incorporate copyleft licenses (GPL/AGPL) requiring source disclosure of Customer proprietary code unless pre-approved in writing in an SOW.'
  }
];

export const SAMPLE_CONTRACTS = {
  msa: {
    id: 'msa',
    label: 'High-Risk SaaS MSA (Procurement Ticket)',
    title: 'LEGAL-104: Acme AI Analytics Master Subscription Agreement',
    text: `MASTER SUBSCRIPTION AGREEMENT — ACME ANALYTICS INC.
1. Pricing & Auto-Renewal: Fees automatically renew for successive 12-month terms unless Customer delivers 90 days prior written notice. Vendor may increase fees at any time upon its sole discretion to revise pricing.
2. AI Model Training: Customer grants Vendor a perpetual, irrevocable, worldwide, royalty-free right to use and train artificial intelligence and machine learning models on Customer Data and Jira tickets.
3. Indemnity & Liability: Customer shall indemnify, defend, and hold harmless Vendor from any and all claims and all losses whatsoever without limitation. Customer accepts unlimited liability without any cap on customer liability.
4. Subprocessors & Deletion: Vendor may engage third-party subprocessors without prior notice and will delete Customer Data immediately upon expiration without export.`
  },
  dpa: {
    id: 'dpa',
    label: 'AI Vendor DPA (Confluence Legal Review)',
    title: 'PROC-219: Vendor Data Processing Addendum',
    text: `DATA PROCESSING ADDENDUM
1. Security Incident Timing: Vendor shall notify Customer within 30 days of any data breach after investigating.
2. Unilateral Changes: Vendor may modify these terms at any time by posting updated URL terms, and continued use constitutes acceptance of modified terms.
3. Refund Policy: Vendor may terminate for convenience at any time while all fees are strictly non-refundable.`
  },
  clean: {
    id: 'clean',
    label: 'Balanced Mutual Enterprise MSA (Control)',
    title: 'LEGAL-088: Balanced Standard Enterprise MSA',
    text: `MUTUAL ENTERPRISE MASTER SERVICES AGREEMENT
1. Liability Cap: Aggregate liability of each party is mutually capped at 12 months of fees paid.
2. Privacy & Security: Vendor shall never train shared foundation AI models on Customer Data, notifies Customer within 48 hours of any confirmed breach, and provides 30 days export in JSON/CSV upon termination.
3. Renewal: Renews month-to-month after Year 1 upon 15 days notice, with price adjustments capped at 5% annually.`
  }
};

export function analyzeContractText(rawText = '') {
  const text = String(rawText || '').trim();
  if (!text) {
    return {
      riskScore: 0,
      verdict: 'LOW',
      findingsCount: 0,
      findings: [],
      wordCount: 0,
      summary: 'No contract text provided.',
      disclaimer: 'Informational contract triage only — does not constitute legal advice.'
    };
  }

  const findings = [];
  let rawScore = 0;

  for (const rule of RED_FLAG_RULES) {
    const match = rule.pattern.exec(text);
    if (match) {
      rawScore += rule.weight;
      findings.push({
        ruleId: rule.id,
        severity: rule.severity,
        weight: rule.weight,
        title: rule.title,
        matchedSnippet: match[0].replace(/\s+/g, ' ').trim().slice(0, 180),
        rationale: rule.rationale,
        redlineCounterClause: rule.redlineCounterClause
      });
    }
  }

  const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  findings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const riskScore = Math.min(100, rawScore);
  const verdict =
    riskScore >= 60 ? 'CRITICAL' : riskScore >= 35 ? 'HIGH' : riskScore >= 15 ? 'MEDIUM' : 'LOW';

  const summary =
    findings.length === 0
      ? '0 red-flag patterns detected across 14 SaaS/AI/Commercial rules. Ready for standard review.'
      : `Detected ${findings.length} commercial/AI risk clause(s) (score ${riskScore}/100, verdict ${verdict}). Redline counter-proposals attached.`;

  return {
    riskScore,
    verdict,
    findingsCount: findings.length,
    findings,
    wordCount: text.split(/\s+/).filter(Boolean).length,
    summary,
    disclaimer: 'Informational contract triage only — review with qualified counsel before execution.'
  };
}

export function getRedlineForRule(ruleId) {
  const found = RED_FLAG_RULES.find((r) => r.id === String(ruleId || '').trim().toUpperCase());
  if (!found) {
    return { found: false, ruleId, error: `Unknown ruleId: ${ruleId}` };
  }
  return {
    found: true,
    ruleId: found.id,
    severity: found.severity,
    title: found.title,
    rationale: found.rationale,
    redlineCounterClause: found.redlineCounterClause
  };
}

export function formatJiraTriageMarkdown({ issueKey = 'LEGAL-104', analysis }) {
  const lines = [];
  lines.push(`### ClauseGuard Legal Triage — \`${issueKey}\``);
  lines.push(`- **Risk Score:** \`${analysis.riskScore}/100\` (**\`${analysis.verdict}\`**) · \`${analysis.findingsCount}\` red flag(s) detected`);
  lines.push(`- **Summary:** ${analysis.summary}`);
  if (analysis.findings.length > 0) {
    lines.push('');
    lines.push('| Severity | Rule | Matched Clause Excerpt | Recommended Redline Fallback |');
    lines.push('| :--- | :--- | :--- | :--- |');
    for (const f of analysis.findings) {
      lines.push(`| **${f.severity}** | \`${f.ruleId}\` | "${f.matchedSnippet}" | ${f.redlineCounterClause} |`);
    }
  }
  lines.push('');
  lines.push(`> _${analysis.disclaimer}_`);
  return lines.join('\n');
}
