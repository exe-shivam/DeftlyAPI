// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

export class RateLimiter {
  private readonly buckets = new Map<string, { tokens: number; updatedAt: number }>();
  private readonly maxTokens: number;
  private readonly refillPerSec: number;

  constructor(maxTokens = 10, refillPerSec = 5) {
    this.maxTokens = maxTokens;
    this.refillPerSec = refillPerSec;
  }

  allow(key: string, nowMs = Date.now()): boolean {
    const b = this.buckets.get(key) ?? { tokens: this.maxTokens, updatedAt: nowMs };
    const elapsed = Math.max(0, (nowMs - b.updatedAt) / 1000);
    const tokens = Math.min(this.maxTokens, b.tokens + elapsed * this.refillPerSec);
    if (tokens < 1) {
      this.buckets.set(key, { tokens, updatedAt: nowMs });
      return false;
    }
    this.buckets.set(key, { tokens: tokens - 1, updatedAt: nowMs });
    return true;
  }
}
