// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { RegressionHistoryStore } from '../../packages/deftly-api/regression/history-store.ts';

test('RegressionHistoryStore tracks scenario runs and calculates pass rate', () => {
  const store = new RegressionHistoryStore();
  store.record({ runId: 'r1', scenarioId: 'login', environment: 'staging', passed: true, durationMs: 110, recordedAt: 't1' });
  store.record({ runId: 'r2', scenarioId: 'login', environment: 'staging', passed: false, durationMs: 240, recordedAt: 't2' });
  assert.equal(store.forScenario('login', 'staging').length, 2);
  assert.equal(store.passRate('login'), 50);
  assert.equal(store.passRate('unknown'), 0);
});
