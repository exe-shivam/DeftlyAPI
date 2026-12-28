// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { DiscoveredEndpoint } from '../openapi/importer.ts';
import { validateAgainstSchema, type ValidationIssue } from './validator.ts';

export function validateRequestContract(
  endpoint: DiscoveredEndpoint,
  contentType: string | undefined,
  body: unknown
): ValidationIssue[] {
  if (!endpoint.requestSchema) return [];
  if (contentType && !contentType.toLowerCase().includes('application/json')) {
    return [
      {
        path: '$.headers.content-type',
        kind: 'type-mismatch',
        message: `expected application/json request content-type, got "${contentType}"`,
      },
    ];
  }
  return validateAgainstSchema(body, endpoint.requestSchema, '$.requestBody');
}
