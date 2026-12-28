// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { maskEnvSecrets, parseEnvProfile } from '../../packages/deftly-api/cli/env-loader.ts';

test('env-loader parses profiles and masks secret keys', () => {
  const env = parseEnvProfile(`
# staging profile
BASE_URL=https://staging.example.com
API_KEY="super-secret"
`);
  assert.equal(env.BASE_URL, 'https://staging.example.com');
  assert.equal(env.API_KEY, 'super-secret');
  const masked = maskEnvSecrets(env);
  assert.equal(masked.API_KEY, '[REDACTED]');
  assert.equal(masked.BASE_URL, 'https://staging.example.com');
});
