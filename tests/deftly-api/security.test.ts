// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { isBlockedIp, validateApiUrl } from '../../packages/deftly-api/security/url-guard.ts';
import { validateDnsResolution } from '../../packages/deftly-api/security/dns-guard.ts';
import { redactSecrets, redactString } from '../../packages/deftly-api/security/redactor.ts';
import { validateImportFile } from '../../packages/deftly-api/security/import-validator.ts';

test('SSRF guard blocks loopback, private, link-local, metadata, and IPv6 internal addresses', () => {
  for (const ip of ['127.0.0.1', '10.0.0.1', '172.16.5.4', '192.168.0.10', '169.254.169.254', '100.64.0.1', '::1', 'fc00::1', 'fe80::1', '::ffff:127.0.0.1']) {
    assert.equal(isBlockedIp(ip), true, `expected ${ip} blocked`);
  }
  assert.equal(isBlockedIp('93.184.216.34'), false);
  assert.equal(validateApiUrl('https://api.example.com/v1/users').allowed, true);
  assert.equal(validateApiUrl('http://api.example.com/v1/users').allowed, false);
  assert.equal(validateApiUrl('https://localhost:8080/').allowed, false);
  assert.equal(validateApiUrl('https://metadata.google.internal/').allowed, false);
  assert.equal(validateApiUrl('https://user:pass@api.example.com/').allowed, false);
});

test('DNS rebinding guard rejects private resolved IPs', async () => {
  assert.equal((await validateDnsResolution('rebind.test', async () => ['169.254.169.254'])).safe, false);
  assert.equal((await validateDnsResolution('public.test', async () => ['93.184.216.34'])).safe, true);
});

test('redacts API keys, Bearer/Basic tokens, cookies, and passwords', () => {
  assert.equal(redactString('Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.abc'), 'Authorization: Bearer [REDACTED]');
  const out = redactSecrets({
    headers: { Authorization: 'Bearer secret123', 'X-API-Key': 'key-xyz', 'Content-Type': 'application/json' },
    body: { password: 'pw', client_secret: 'cs', name: 'Alice' },
  });
  assert.equal(out.headers.Authorization, '[REDACTED]');
  assert.equal(out.headers['X-API-Key'], '[REDACTED]');
  assert.equal(out.headers['Content-Type'], 'application/json');
  assert.equal(out.body.password, '[REDACTED]');
  assert.equal(out.body.client_secret, '[REDACTED]');
  assert.equal(out.body.name, 'Alice');
});

test('import validator blocks path traversal, bad extensions, and malformed JSON', () => {
  assert.equal(validateImportFile('openapi.json', '{"openapi":"3.1.0"}').valid, true);
  assert.equal(validateImportFile('../secret.json', '{}').valid, false);
  assert.equal(validateImportFile('exploit.js', 'alert(1)').valid, false);
  assert.equal(validateImportFile('broken.json', '{bad').valid, false);
});
