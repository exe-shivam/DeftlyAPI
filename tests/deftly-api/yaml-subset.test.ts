// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSimpleYaml } from '../../packages/deftly-api/openapi/yaml-subset.ts';

test('parseSimpleYaml parses nested OpenAPI metadata and scalars', () => {
  const parsed = parseSimpleYaml(`
openapi: "3.1.0"
info:
  title: Orders API # inline comment
  version: 2.0
  deprecated: false
`);
  assert.equal(parsed.openapi, '3.1.0');
  const info = parsed.info as Record<string, unknown>;
  assert.equal(info.title, 'Orders API');
  assert.equal(info.version, 2);
  assert.equal(info.deprecated, false);
});
