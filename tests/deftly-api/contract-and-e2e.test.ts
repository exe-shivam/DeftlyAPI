// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { importOpenApiSpec } from '../../packages/deftly-api/openapi/importer.ts';
import { validateAgainstSchema } from '../../packages/deftly-api/contract/validator.ts';
import { detectBreakingChanges } from '../../packages/deftly-api/diff/breaking-changes.ts';
import { evaluateAssertions } from '../../packages/deftly-api/regression/engine.ts';
import { renderContractHtmlReport } from '../../packages/deftly-api/reporting/html-report.ts';
import { evaluateCiGate } from '../../packages/deftly-api/reporting/ci-gate.ts';
import { runContractDiffCli } from '../../packages/deftly-api/cli/deftly-api-cli.ts';
import { renderDeftlyApiDashboard } from '../../packages/deftly-api/web/dashboard-html.ts';

const specV1 = {
  openapi: '3.1.0',
  info: { title: 'Users API', version: '1.0.0' },
  paths: {
    '/users': {
      get: {
        parameters: [{ name: 'limit', in: 'query', required: false, schema: { type: 'integer' } }],
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['id', 'email', 'role'],
                  additionalProperties: false,
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    email: { type: 'string', format: 'email' },
                    role: { type: 'string', enum: ['admin', 'member'] },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

const specV2 = {
  openapi: '3.1.0',
  info: { title: 'Users API', version: '2.0.0' },
  paths: {
    '/users': {
      get: {
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'limit', in: 'query', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['id'],
                  properties: {
                    id: { type: 'integer' },
                    displayName: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

test('imports OpenAPI 3.1, preserves rawSpec, and validates response schemas accurately', () => {
  const imported = importOpenApiSpec(specV1);
  assert.equal(imported.version, '3.1.0');
  assert.equal(imported.endpoints.length, 1);
  assert.equal(imported.rawSpec, specV1);

  const schema = imported.endpoints[0].responses['200'].schema;
  assert.equal(validateAgainstSchema({ id: '550e8400-e29b-41d4-a716-446655440000', email: 'a@b.com', role: 'admin' }, schema).length, 0);
  const bad = validateAgainstSchema({ id: 'not-uuid', email: 'bad', role: 'guest', extra: true }, schema);
  assert.ok(bad.some((i) => i.kind === 'format-mismatch'));
  assert.ok(bad.some((i) => i.kind === 'enum-mismatch'));
  assert.ok(bad.some((i) => i.kind === 'unexpected-property'));
});

test('detects breaking changes, runs regression assertions, gates CI, and generates XSS-safe HTML reports', () => {
  const base = importOpenApiSpec(specV1);
  const curr = importOpenApiSpec(specV2);
  const changes = detectBreakingChanges(base, curr);
  assert.ok(changes.some((c) => c.code === 'auth.newly-required' && c.severity === 'breaking'));
  assert.ok(changes.some((c) => c.code === 'parameter.newly-required' && c.severity === 'breaking'));
  assert.ok(changes.some((c) => c.code === 'schema.type-changed' && c.severity === 'breaking'));
  assert.ok(changes.some((c) => c.code === 'response.field-removed' && c.severity === 'breaking'));
  assert.ok(changes.some((c) => c.code === 'response.field-added' && c.severity === 'non-breaking'));

  const assertions = evaluateAssertions(
    { status: 200, headers: { 'content-type': 'application/json', authorization: 'Bearer topsecret' }, body: { data: { role: 'admin' } }, responseTimeMs: 120 },
    [
      { kind: 'status', expected: 200 },
      { kind: 'header', target: 'content-type', expected: 'application/json' },
      { kind: 'jsonpath', target: '$.data.role', expected: 'admin' },
      { kind: 'maxResponseTimeMs', expected: 500 },
    ]
  );
  assert.ok(assertions.every((a) => a.passed));

  const gate = evaluateCiGate({ changes, assertions });
  assert.equal(gate.exitCode, 1);
  assert.equal(gate.passed, false);

  const html = renderContractHtmlReport({ apiTitle: '<script>xss</script>', changes, assertions });
  assert.ok(!html.includes('<script>xss</script>'));
  assert.ok(html.includes('&lt;script&gt;xss&lt;/script&gt;'));
  assert.ok(renderDeftlyApiDashboard().includes('DeftlyAPI'));
});

test('CLI contract diff returns exit code 1 on breaking changes and 0 on identical specs', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deftlyapi-cli-'));
  const f1 = path.join(dir, 'v1.json');
  const f2 = path.join(dir, 'v2.json');
  fs.writeFileSync(f1, JSON.stringify(specV1));
  fs.writeFileSync(f2, JSON.stringify(specV2));

  try {
    assert.equal(runContractDiffCli(f1, f1).exitCode, 0);
    assert.equal(runContractDiffCli(f1, f2).exitCode, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
