// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import type { DiscoveredEndpoint, ImportedOpenApiSpec, JsonSchemaLike } from '../openapi/importer.ts';

export type ChangeSeverity = 'breaking' | 'potentially-breaking' | 'non-breaking' | 'informational';

export interface ContractChange {
  severity: ChangeSeverity;
  code: string;
  endpoint: string;
  path: string;
  explanation: string;
}

function diffSchemas(base: JsonSchemaLike | undefined, curr: JsonSchemaLike | undefined, endpoint: string, path: string, out: ContractChange[]): void {
  if (!base && curr) {
    out.push({ severity: 'non-breaking', code: 'schema.added', endpoint, path, explanation: 'New response/request schema defined where none existed before.' });
    return;
  }
  if (base && !curr) {
    out.push({ severity: 'potentially-breaking', code: 'schema.removed', endpoint, path, explanation: 'Previously defined schema was removed.' });
    return;
  }
  if (!base || !curr) return;

  if (base.type && curr.type && JSON.stringify(base.type) !== JSON.stringify(curr.type)) {
    out.push({ severity: 'breaking', code: 'schema.type-changed', endpoint, path, explanation: `Type changed from ${String(base.type)} to ${String(curr.type)}.` });
  }
  if (base.format && curr.format && base.format !== curr.format) {
    out.push({ severity: 'breaking', code: 'schema.format-changed', endpoint, path, explanation: `Format changed from "${base.format}" to "${curr.format}".` });
  }
  if (base.enum && curr.enum) {
    for (const val of base.enum) {
      if (!curr.enum.includes(val)) {
        out.push({ severity: 'breaking', code: 'schema.enum-removed', endpoint, path, explanation: `Enum value "${String(val)}" was removed.` });
      }
    }
  }
  const baseProps = base.properties ?? {};
  const currProps = curr.properties ?? {};
  for (const prop of Object.keys(baseProps)) {
    if (!(prop in currProps)) {
      out.push({ severity: 'breaking', code: 'response.field-removed', endpoint, path: `${path}.${prop}`, explanation: `Field "${prop}" was removed from the response schema.` });
    } else {
      diffSchemas(baseProps[prop], currProps[prop], endpoint, `${path}.${prop}`, out);
    }
  }
  for (const prop of Object.keys(currProps)) {
    if (!(prop in baseProps)) {
      out.push({ severity: 'non-breaking', code: 'response.field-added', endpoint, path: `${path}.${prop}`, explanation: `New field "${prop}" added (backward-compatible for tolerant consumers).` });
    }
  }
}

export function detectBreakingChanges(baseline: ImportedOpenApiSpec, current: ImportedOpenApiSpec): ContractChange[] {
  const changes: ContractChange[] = [];
  const keyOf = (e: DiscoveredEndpoint) => `${e.method} ${e.path}`;
  const baseMap = new Map(baseline.endpoints.map((e) => [keyOf(e), e]));
  const currMap = new Map(current.endpoints.map((e) => [keyOf(e), e]));

  for (const [key, baseEp] of baseMap.entries()) {
    const currEp = currMap.get(key);
    if (!currEp) {
      changes.push({ severity: 'breaking', code: 'endpoint.removed', endpoint: key, path: baseEp.path, explanation: 'Existing endpoint was removed.' });
      continue;
    }
    if (!baseEp.securityRequired && currEp.securityRequired) {
      changes.push({ severity: 'breaking', code: 'auth.newly-required', endpoint: key, path: 'security', explanation: 'Authentication is now required where endpoint was previously public.' });
    }
    const baseParams = new Map(baseEp.parameters.map((p) => [`${p.in}:${p.name}`, p]));
    for (const p of currEp.parameters) {
      const prev = baseParams.get(`${p.in}:${p.name}`);
      if ((!prev && p.required) || (prev && !prev.required && p.required)) {
        changes.push({ severity: 'breaking', code: 'parameter.newly-required', endpoint: key, path: `param.${p.in}.${p.name}`, explanation: `Parameter "${p.name}" is now required.` });
      }
    }
    const base200 = baseEp.responses['200']?.schema;
    const curr200 = currEp.responses['200']?.schema;
    diffSchemas(base200, curr200, key, 'response.200', changes);
  }

  for (const [key, currEp] of currMap.entries()) {
    if (!baseMap.has(key)) {
      changes.push({ severity: 'non-breaking', code: 'endpoint.added', endpoint: key, path: currEp.path, explanation: 'New endpoint added.' });
    }
  }

  return changes;
}
