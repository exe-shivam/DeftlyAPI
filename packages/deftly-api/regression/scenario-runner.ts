// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import { evaluateAssertions, type ApiResponseSnapshot, type AssertionResult, type AssertionRule } from './engine.ts';

export interface ScenarioStep {
  name: string;
  method: string;
  url: string;
  assertions: AssertionRule[];
  extract?: Record<string, string>;
}

export type StepExecutor = (step: ScenarioStep, vars: Record<string, string>) => Promise<ApiResponseSnapshot>;

export interface ScenarioResult {
  passed: boolean;
  steps: Array<{ name: string; assertions: AssertionResult[] }>;
}

function interpolate(text: string, vars: Record<string, string>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? `{{${k}}}`);
}

export async function runScenario(steps: ScenarioStep[], executor: StepExecutor, initialVars: Record<string, string> = {}): Promise<ScenarioResult> {
  const vars = { ...initialVars };
  const results: ScenarioResult['steps'] = [];
  let passed = true;

  for (const step of steps) {
    const rendered = { ...step, url: interpolate(step.url, vars) };
    const snap = await executor(rendered, vars);
    const assertions = evaluateAssertions(snap, step.assertions);
    if (assertions.some((a) => !a.passed)) passed = false;
    results.push({ name: step.name, assertions });

    if (step.extract && snap.body && typeof snap.body === 'object') {
      for (const [varName, prop] of Object.entries(step.extract)) {
        const val = (snap.body as Record<string, unknown>)[prop];
        if (val !== undefined) vars[varName] = String(val);
      }
    }
  }
  return { passed, steps: results };
}
