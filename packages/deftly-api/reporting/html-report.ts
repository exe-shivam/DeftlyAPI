// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { ContractChange } from '../diff/breaking-changes.ts';
import type { AssertionResult } from '../regression/engine.ts';
import { redactString } from '../security/redactor.ts';

function esc(value: string): string {
  return redactString(String(value))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderContractHtmlReport(params: {
  apiTitle: string;
  changes: ContractChange[];
  assertions: AssertionResult[];
}): string {
  const changeRows = params.changes
    .map((c) => `<tr><td>${esc(c.severity)}</td><td><code>${esc(c.endpoint)}</code></td><td><code>${esc(c.code)}</code></td><td>${esc(c.explanation)}</td></tr>`)
    .join('');
  const assertionRows = params.assertions
    .map((a) => `<tr><td>${a.passed ? 'PASS' : 'FAIL'}</td><td>${esc(a.rule.kind)}</td><td>${esc(a.message)}</td></tr>`)
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>DeftlyAPI Report — ${esc(params.apiTitle)}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem; color: #0f172a; line-height: 1.5; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
  th, td { border: 1px solid #cbd5e1; padding: 0.5rem; text-align: left; }
</style>
</head>
<body>
<main>
  <h1>DeftlyAPI Contract &amp; Regression Report: ${esc(params.apiTitle)}</h1>
  <p>Contract changes: ${params.changes.length} | Assertions: ${params.assertions.filter((a) => a.passed).length}/${params.assertions.length} passed</p>
  <h2>Breaking-Change Analysis</h2>
  <table><thead><tr><th>Severity</th><th>Endpoint</th><th>Code</th><th>Explanation</th></tr></thead><tbody>${changeRows}</tbody></table>
  <h2>Regression Assertions</h2>
  <table><thead><tr><th>Status</th><th>Kind</th><th>Message</th></tr></thead><tbody>${assertionRows}</tbody></table>
</main>
</body>
</html>`;
}
