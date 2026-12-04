/**
 * Atlassian Forge Rovo Agent actions & Jira/Confluence panel handlers.
 */

import { analyzeContractText, formatJiraTriageMarkdown, getRedlineForRule, SAMPLE_CONTRACTS } from './analyzer.mjs';

export function scanContractAction({ contractText }) {
  return analyzeContractText(contractText);
}

export function draftRedlineAction({ ruleId }) {
  return getRedlineForRule(ruleId);
}

export function buildJiraTriageComment({ issueKey = 'LEGAL-104', contractText }) {
  const analysis = analyzeContractText(contractText);
  return {
    issueKey,
    riskScore: analysis.riskScore,
    verdict: analysis.verdict,
    commentMarkdown: formatJiraTriageMarkdown({ issueKey, analysis })
  };
}

export function jiraPanelResolver({ context } = {}) {
  const issueKey = context?.extension?.issue?.key || 'LEGAL-104';
  const defaultSample = SAMPLE_CONTRACTS.msa.text;
  const analysis = analyzeContractText(defaultSample);
  return {
    issueKey,
    analysis,
    markdown: formatJiraTriageMarkdown({ issueKey, analysis })
  };
}

export function confluenceActionResolver({ context } = {}) {
  const contentId = context?.extension?.content?.id || 'CONFLUENCE-PAGE-1';
  const analysis = analyzeContractText(SAMPLE_CONTRACTS.dpa.text);
  return {
    contentId,
    analysis,
    markdown: formatJiraTriageMarkdown({ issueKey: `PAGE-${contentId}`, analysis })
  };
}
