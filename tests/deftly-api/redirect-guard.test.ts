// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRedirectChain } from '../../packages/deftly-api/security/redirect-guard.ts';

test('validateRedirectChain blocks HTTPS downgrades, SSRF hops, and excessive hops', () => {
  assert.equal(validateRedirectChain(['https://api.example.com/a', 'https://api.example.com/b']).allowed, true);
  assert.equal(validateRedirectChain(['https://api.example.com/a', 'http://api.example.com/b'], { allowHttp: true }).allowed, false);
  assert.equal(validateRedirectChain(['https://api.example.com/a', 'https://169.254.169.254/']).allowed, false);
  assert.equal(validateRedirectChain(['https://a.com/1', 'https://a.com/2', 'https://a.com/3', 'https://a.com/4'], { maxHops: 2 }).allowed, false);
});
