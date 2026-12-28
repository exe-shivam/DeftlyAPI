// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { ContractChange } from '../diff/breaking-changes.ts';
import type { AssertionResult } from '../regression/engine.ts';
import { redactSecrets } from '../security/redactor.ts';

export interface MachineJsonReport {
  schemaVersion: '1.0';
  product: 'DeftlyAPI';
  generatedAt: string;
  apiTitle: string;
  passed: boolean;
  summary: {
    breaking: number;
    potentiallyBreaking: number;
    nonBreaking: number;
    assertionsPassed: number;
    assertionsFailed: number;
  };
  changes: ContractChange[];
  assertions: AssertionResult[];
}

export function buildJsonReport(params: {
  apiTitle: string;
  changes: ContractChange[];
  assertions: AssertionResult[];
  generatedAt?: string;
}): MachineJsonReport {
  const safeChanges = redactSecrets(params.changes);
  const safeAssertions = redactSecrets(params.assertions);
  const breaking = safeChanges.filter((c) => c.severity === 'breaking').length;
  const potentiallyBreaking = safeChanges.filter((c) => c.severity === 'potentially-breaking').length;
  const nonBreaking = safeChanges.filter((c) => c.severity === 'non-breaking').length;
  const assertionsPassed = safeAssertions.filter((a) => a.passed).length;
  const assertionsFailed = safeAssertions.length - assertionsPassed;

  return {
    schemaVersion: '1.0',
    product: 'DeftlyAPI',
    generatedAt: params.generatedAt ?? new Date().toISOString(),
    apiTitle: params.apiTitle,
    passed: breaking === 0 && assertionsFailed === 0,
    summary: { breaking, potentiallyBreaking, nonBreaking, assertionsPassed, assertionsFailed },
    changes: safeChanges,
    assertions: safeAssertions,
  };
}
