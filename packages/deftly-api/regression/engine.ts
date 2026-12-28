// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import { redactSecrets } from '../security/redactor.ts';

export interface AssertionRule {
  kind: 'status' | 'header' | 'jsonpath' | 'maxResponseTimeMs';
  target?: string;
  expected?: unknown;
}

export interface ApiResponseSnapshot {
  status: number;
  headers: Record<string, string>;
  body: unknown;
  responseTimeMs: number;
}

export interface AssertionResult {
  passed: boolean;
  rule: AssertionRule;
  message: string;
}

function resolveSimpleJsonPath(obj: unknown, path: string): unknown {
  const cleaned = path.replace(/^\$\.?/, '');
  if (!cleaned) return obj;
  let curr: unknown = obj;
  for (const part of cleaned.split('.')) {
    if (curr === null || typeof curr !== 'object') return undefined;
    curr = (curr as Record<string, unknown>)[part];
  }
  return curr;
}

export function evaluateAssertions(snapshot: ApiResponseSnapshot, rules: AssertionRule[]): AssertionResult[] {
  const safeSnapshot = {
    ...snapshot,
    headers: redactSecrets(snapshot.headers),
    body: redactSecrets(snapshot.body),
  };

  return rules.map((rule) => {
    if (rule.kind === 'status') {
      const ok = safeSnapshot.status === rule.expected;
      return { passed: ok, rule, message: ok ? `status ${safeSnapshot.status} matched` : `expected status ${String(rule.expected)}, got ${safeSnapshot.status}` };
    }
    if (rule.kind === 'maxResponseTimeMs') {
      const max = Number(rule.expected);
      const ok = safeSnapshot.responseTimeMs <= max;
      return { passed: ok, rule, message: ok ? `latency ${safeSnapshot.responseTimeMs}ms <= ${max}ms` : `latency ${safeSnapshot.responseTimeMs}ms exceeded ${max}ms` };
    }
    if (rule.kind === 'header') {
      const key = String(rule.target ?? '').toLowerCase();
      const foundKey = Object.keys(safeSnapshot.headers).find((k) => k.toLowerCase() === key);
      const actual = foundKey ? safeSnapshot.headers[foundKey] : undefined;
      const ok = actual !== undefined && (rule.expected === undefined || actual === rule.expected);
      return { passed: ok, rule, message: ok ? `header "${key}" matched` : `header "${key}" expected ${String(rule.expected)}, got ${String(actual)}` };
    }
    const actual = resolveSimpleJsonPath(safeSnapshot.body, String(rule.target ?? '$'));
    const ok = Object.is(actual, rule.expected);
    return { passed: ok, rule, message: ok ? `jsonpath "${rule.target}" matched` : `jsonpath "${rule.target}" expected ${String(rule.expected)}, got ${String(actual)}` };
  });
}
