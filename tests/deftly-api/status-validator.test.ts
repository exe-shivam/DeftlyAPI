// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { validateStatusCode } from '../../packages/deftly-api/contract/status-validator.ts';

test('validateStatusCode supports exact codes, wildcards, and default', () => {
  assert.equal(validateStatusCode(200, ['200', '404']).length, 0);
  assert.equal(validateStatusCode(201, ['2XX']).length, 0);
  assert.equal(validateStatusCode(418, ['default']).length, 0);
  assert.equal(validateStatusCode(500, ['200', '400']).length, 1);
});
