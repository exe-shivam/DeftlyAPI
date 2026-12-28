// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { DiscoveredParameter } from '../openapi/importer.ts';
import { validateAgainstSchema, type ValidationIssue } from './validator.ts';

export function validateParameters(
  specs: DiscoveredParameter[],
  provided: { query?: Record<string, unknown>; path?: Record<string, unknown>; header?: Record<string, unknown> }
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const spec of specs) {
    if (spec.in === 'cookie') continue;
    const bag = provided[spec.in] ?? {};
    const val = bag[spec.name];
    if (spec.required && (val === undefined || val === null || val === '')) {
      issues.push({
        path: `$.${spec.in}.${spec.name}`,
        kind: 'missing-required',
        message: `required ${spec.in} parameter "${spec.name}" is missing`,
      });
      continue;
    }
    if (val !== undefined && spec.schema) {
      issues.push(...validateAgainstSchema(val, spec.schema, `$.${spec.in}.${spec.name}`));
    }
  }
  return issues;
}
