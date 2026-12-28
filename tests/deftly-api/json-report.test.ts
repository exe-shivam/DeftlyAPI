// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { buildJsonReport } from '../../packages/deftly-api/reporting/json-report.ts';

test('buildJsonReport summarizes severities and redacts Bearer tokens', () => {
  const report = buildJsonReport({
    apiTitle: 'Billing API',
    changes: [{ severity: 'breaking', code: 'endpoint.removed', endpoint: 'DELETE /v1/pay', path: '/v1/pay', explanation: 'Authorization: Bearer secret123' }],
    assertions: [{ passed: true, rule: { kind: 'status', expected: 200 }, message: 'status 200 matched' }],
  });
  assert.equal(report.passed, false);
  assert.equal(report.summary.breaking, 1);
  assert.equal(report.changes[0].explanation, 'Authorization: Bearer [REDACTED]');
});
