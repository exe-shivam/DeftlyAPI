// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { ValidationIssue } from './validator.ts';

export function validateStatusCode(actualStatus: number, documentedCodes: string[]): ValidationIssue[] {
  const exact = String(actualStatus);
  const wildcard = `${Math.floor(actualStatus / 100)}XX`;
  const ok =
    documentedCodes.includes(exact) ||
    documentedCodes.includes(wildcard) ||
    documentedCodes.includes(wildcard.toLowerCase()) ||
    documentedCodes.includes('default');

  if (ok) return [];
  return [
    {
      path: '$.status',
      kind: 'status-mismatch',
      message: `HTTP status ${actualStatus} is not documented in contract [${documentedCodes.join(', ')}]`,
    },
  ];
}
