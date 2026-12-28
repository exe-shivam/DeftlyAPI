// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { runScenario } from '../../packages/deftly-api/regression/scenario-runner.ts';

test('runScenario chains extracted variables across steps', async () => {
  const seenUrls: string[] = [];
  const res = await runScenario(
    [
      { name: 'create', method: 'POST', url: 'https://api.example.com/items', assertions: [{ kind: 'status', expected: 201 }], extract: { itemId: 'id' } },
      { name: 'fetch', method: 'GET', url: 'https://api.example.com/items/{{itemId}}', assertions: [{ kind: 'status', expected: 200 }] },
    ],
    async (step) => {
      seenUrls.push(step.url);
      if (step.name === 'create') return { status: 201, headers: {}, body: { id: 'abc-42' }, responseTimeMs: 20 };
      return { status: 200, headers: {}, body: { id: 'abc-42' }, responseTimeMs: 15 };
    }
  );
  assert.equal(res.passed, true);
  assert.equal(seenUrls[1], 'https://api.example.com/items/abc-42');
});
