// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import fs from 'node:fs';
import { importOpenApiSpec } from '../openapi/importer.ts';
import { detectBreakingChanges } from '../diff/breaking-changes.ts';
import { evaluateCiGate } from '../reporting/ci-gate.ts';
import { validateImportFile } from '../security/import-validator.ts';

export function runContractDiffCli(basePath: string, currPath: string): { exitCode: 0 | 1; report: Record<string, unknown> } {
  const baseRaw = fs.readFileSync(basePath, 'utf8');
  const currRaw = fs.readFileSync(currPath, 'utf8');
  const v1 = validateImportFile(basePath.split('/').pop() ?? 'base.json', baseRaw);
  const v2 = validateImportFile(currPath.split('/').pop() ?? 'curr.json', currRaw);
  if (!v1.valid || !v2.valid) {
    return { exitCode: 1, report: { error: [...v1.errors, ...v2.errors].join('; ') } };
  }
  const baseSpec = importOpenApiSpec(JSON.parse(baseRaw));
  const currSpec = importOpenApiSpec(JSON.parse(currRaw));
  const changes = detectBreakingChanges(baseSpec, currSpec);
  const gate = evaluateCiGate({ changes, assertions: [] });
  return {
    exitCode: gate.exitCode,
    report: {
      title: currSpec.title,
      baselineVersion: baseSpec.apiVersion,
      currentVersion: currSpec.apiVersion,
      passed: gate.passed,
      changes,
    },
  };
}
