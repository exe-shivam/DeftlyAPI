// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { validateParameters } from '../../packages/deftly-api/contract/parameter-validator.ts';

test('validateParameters checks required query/path params and schema types', () => {
  const specs = [
    { name: 'id', in: 'path' as const, required: true, schema: { type: 'string' } },
    { name: 'limit', in: 'query' as const, required: false, schema: { type: 'integer' } },
  ];
  assert.equal(validateParameters(specs, { path: { id: '123' }, query: { limit: 10 } }).length, 0);
  const bad = validateParameters(specs, { query: { limit: 'ten' } });
  assert.equal(bad.length, 2);
});
