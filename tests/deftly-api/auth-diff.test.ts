// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { compareAuthSchemes } from '../../packages/deftly-api/diff/auth-diff.ts';

test('compareAuthSchemes classifies added/removed auth schemes accurately', () => {
  const c1 = compareAuthSchemes('GET /items', ['apiKey', 'oauth2'], ['oauth2', 'bearer']);
  assert.ok(c1.some((c) => c.code === 'auth.scheme-removed' && c.severity === 'breaking'));
  assert.ok(c1.some((c) => c.code === 'auth.scheme-added' && c.severity === 'non-breaking'));
  const c2 = compareAuthSchemes('GET /public', [], ['bearer']);
  assert.equal(c2[0].code, 'auth.added-requirement');
});
