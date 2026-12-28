// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { JsonSchemaLike } from '../openapi/importer.ts';

export interface ValidationIssue {
  path: string;
  kind: 'type-mismatch' | 'missing-required' | 'unexpected-property' | 'enum-mismatch' | 'format-mismatch' | 'status-mismatch';
  message: string;
}

const FORMAT_CHECKS: Record<string, RegExp> = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  'date-time': /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
  uri: /^https?:\/\/.+/,
};

function matchesType(value: unknown, expected: string): boolean {
  if (expected === 'null') return value === null;
  if (expected === 'array') return Array.isArray(value);
  if (expected === 'integer') return typeof value === 'number' && Number.isInteger(value);
  if (expected === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (expected === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
  return typeof value === expected;
}

export function validateAgainstSchema(value: unknown, schema: JsonSchemaLike | undefined, path = '$'): ValidationIssue[] {
  if (!schema) return [];
  const issues: ValidationIssue[] = [];

  if (schema.type) {
    const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!allowed.some((t) => matchesType(value, t))) {
      issues.push({ path, kind: 'type-mismatch', message: `expected type ${allowed.join('|')}, got ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}` });
      return issues;
    }
  }

  if (schema.enum && !schema.enum.some((e) => Object.is(e, value))) {
    issues.push({ path, kind: 'enum-mismatch', message: `value is not in allowed enum [${schema.enum.join(', ')}]` });
  }

  if (schema.format && typeof value === 'string' && FORMAT_CHECKS[schema.format] && !FORMAT_CHECKS[schema.format].test(value)) {
    issues.push({ path, kind: 'format-mismatch', message: `string does not match format "${schema.format}"` });
  }

  if (Array.isArray(value) && schema.items) {
    value.forEach((item, idx) => {
      issues.push(...validateAgainstSchema(item, schema.items, `${path}[${idx}]`));
    });
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    const req = new Set(schema.required ?? []);
    for (const r of req) {
      if (!(r in obj) || obj[r] === undefined) {
        issues.push({ path: `${path}.${r}`, kind: 'missing-required', message: `required property "${r}" is missing` });
      }
    }
    const props = schema.properties ?? {};
    for (const [k, v] of Object.entries(obj)) {
      if (k in props) {
        issues.push(...validateAgainstSchema(v, props[k], `${path}.${k}`));
      } else if (schema.additionalProperties === false) {
        issues.push({ path: `${path}.${k}`, kind: 'unexpected-property', message: `unexpected property "${k}" (additionalProperties: false)` });
      } else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
        issues.push(...validateAgainstSchema(v, schema.additionalProperties, `${path}.${k}`));
      }
    }
  }

  return issues;
}
