// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

export interface RegressionRunRecord {
  runId: string;
  scenarioId: string;
  environment: string;
  passed: boolean;
  durationMs: number;
  recordedAt: string;
}

export class RegressionHistoryStore {
  private readonly records: RegressionRunRecord[] = [];

  record(entry: RegressionRunRecord): void {
    this.records.push({ ...entry });
  }

  forScenario(scenarioId: string, environment?: string): RegressionRunRecord[] {
    return this.records.filter((r) => r.scenarioId === scenarioId && (!environment || r.environment === environment));
  }

  passRate(scenarioId: string): number {
    const runs = this.forScenario(scenarioId);
    if (runs.length === 0) return 0;
    const passed = runs.filter((r) => r.passed).length;
    return Math.round((passed / runs.length) * 100);
  }
}
