// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { ContractChange } from '../diff/breaking-changes.ts';
import { redactString } from '../security/redactor.ts';

function mdCell(text: string): string {
  return redactString(String(text)).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function renderMarkdownReport(apiTitle: string, changes: ContractChange[]): string {
  const breaking = changes.filter((c) => c.severity === 'breaking').length;
  const header = `## DeftlyAPI Contract Report: ${mdCell(apiTitle)}\n\nStatus: **${breaking === 0 ? 'PASS' : 'BREAKING CHANGES DETECTED'}** (${breaking} breaking / ${changes.length} total)\n`;
  if (changes.length === 0) return `${header}\nNo contract changes detected.\n`;
  const rows = changes.map((c) => `| ${mdCell(c.severity)} | \`${mdCell(c.endpoint)}\` | \`${mdCell(c.code)}\` | ${mdCell(c.explanation)} |`);
  return `${header}\n| Severity | Endpoint | Code | Explanation |\n|---|---|---|---|\n${rows.join('\n')}\n`;
}
