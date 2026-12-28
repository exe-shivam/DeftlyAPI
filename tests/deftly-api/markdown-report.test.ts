// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdownReport } from '../../packages/deftly-api/reporting/markdown-report.ts';

test('renderMarkdownReport escapes pipes and redacts secrets', () => {
  const md = renderMarkdownReport('Auth | API', [
    { severity: 'breaking', code: 'auth.changed', endpoint: 'POST /login', path: 'security', explanation: 'Bearer tok123' },
  ]);
  assert.ok(md.includes('Auth \\| API'));
  assert.ok(md.includes('Bearer [REDACTED]'));
  assert.ok(md.includes('BREAKING CHANGES DETECTED'));
});
