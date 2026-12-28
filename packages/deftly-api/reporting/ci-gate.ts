// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { ChangeSeverity, ContractChange } from '../diff/breaking-changes.ts';
import type { AssertionResult } from '../regression/engine.ts';

export interface CiGateDecision {
  exitCode: 0 | 1;
  passed: boolean;
  blockingChanges: ContractChange[];
  failedAssertions: AssertionResult[];
}

export function evaluateCiGate(params: {
  changes: ContractChange[];
  assertions: AssertionResult[];
  failOnSeverities?: ChangeSeverity[];
}): CiGateDecision {
  const failOn = new Set(params.failOnSeverities ?? ['breaking']);
  const blockingChanges = params.changes.filter((c) => failOn.has(c.severity));
  const failedAssertions = params.assertions.filter((a) => !a.passed);
  const passed = blockingChanges.length === 0 && failedAssertions.length === 0;
  return {
    exitCode: passed ? 0 : 1,
    passed,
    blockingChanges,
    failedAssertions,
  };
}
