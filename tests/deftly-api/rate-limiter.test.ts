// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { RateLimiter } from '../../packages/deftly-api/security/rate-limiter.ts';

test('RateLimiter enforces burst limit and refills over time', () => {
  const rl = new RateLimiter(2, 1);
  assert.equal(rl.allow('client-1', 0), true);
  assert.equal(rl.allow('client-1', 0), true);
  assert.equal(rl.allow('client-1', 0), false);
  assert.equal(rl.allow('client-1', 1500), true);
});
