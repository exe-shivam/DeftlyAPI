// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { ContractChange } from './breaking-changes.ts';

export function compareAuthSchemes(
  endpoint: string,
  baseSchemes: string[],
  currSchemes: string[]
): ContractChange[] {
  const changes: ContractChange[] = [];
  const base = new Set(baseSchemes);
  const curr = new Set(currSchemes);

  if (base.size === 0 && curr.size > 0) {
    changes.push({
      severity: 'breaking',
      code: 'auth.added-requirement',
      endpoint,
      path: 'security',
      explanation: `Endpoint now requires authentication [${currSchemes.join(', ')}].`,
    });
    return changes;
  }

  for (const s of base) {
    if (!curr.has(s)) {
      changes.push({
        severity: 'breaking',
        code: 'auth.scheme-removed',
        endpoint,
        path: `security.${s}`,
        explanation: `Previously accepted authentication scheme "${s}" was removed.`,
      });
    }
  }
  for (const s of curr) {
    if (!base.has(s)) {
      changes.push({
        severity: 'non-breaking',
        code: 'auth.scheme-added',
        endpoint,
        path: `security.${s}`,
        explanation: `Additional authentication scheme "${s}" is now accepted.`,
      });
    }
  }
  return changes;
}
