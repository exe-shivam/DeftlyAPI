// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRequestContract } from '../../packages/deftly-api/contract/request-validator.ts';

test('validateRequestContract enforces content-type and JSON schema', () => {
  const ep = {
    method: 'POST',
    path: '/users',
    parameters: [],
    requestSchema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } },
    responses: {},
    securityRequired: false,
    securitySchemes: [],
  };
  assert.equal(validateRequestContract(ep, 'application/json', { email: 'a@b.com' }).length, 0);
  assert.equal(validateRequestContract(ep, 'text/plain', {}).length, 1);
  assert.equal(validateRequestContract(ep, 'application/json', {}).length, 1);
});
