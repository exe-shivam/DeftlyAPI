// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

const SECRET_KEY_RE = /^(authorization|proxy-authorization|cookie|set-cookie|x-api-key|api[-_]?key|token|access[-_]?token|refresh[-_]?token|client[-_]?secret|password|secret)$/i;
const BEARER_VALUE_RE = /\b(Bearer|Basic)\s+[A-Za-z0-9\-._~+/]+=*/gi;

export function redactString(input: string): string {
  return input.replace(BEARER_VALUE_RE, '$1 [REDACTED]');
}

export function redactSecrets<T>(value: T): T {
  if (typeof value === 'string') return redactString(value) as T;
  if (Array.isArray(value)) return value.map((v) => redactSecrets(v)) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SECRET_KEY_RE.test(k) ? '[REDACTED]' : redactSecrets(v);
    }
    return out as T;
  }
  return value;
}
