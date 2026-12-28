// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import net from 'node:net';

const BLOCKED_HOSTS = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata.goog',
  'instance-data',
]);

export function isBlockedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!cleaned) return true;
  const v4Mapped = cleaned.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (v4Mapped) return isBlockedIp(v4Mapped[1]);

  const family = net.isIP(cleaned);
  if (family === 4) {
    const parts = cleaned.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (family === 6) {
    if (cleaned === '::' || cleaned === '::1') return true;
    if (cleaned.startsWith('fc') || cleaned.startsWith('fd') || cleaned.startsWith('fe80') || cleaned.startsWith('ff')) return true;
    return false;
  }
  return false;
}

export function validateApiUrl(
  rawUrl: string,
  options: { allowHttp?: boolean; allowLocalhost?: boolean } = {}
): { allowed: boolean; normalizedUrl?: string; hostname?: string; reason?: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { allowed: false, reason: 'invalid URL syntax' };
  }
  const allowedProtocols = options.allowHttp ? new Set(['https:', 'http:']) : new Set(['https:']);
  if (!allowedProtocols.has(parsed.protocol)) {
    return { allowed: false, reason: `disallowed protocol: ${parsed.protocol}` };
  }
  if (parsed.username || parsed.password) {
    return { allowed: false, reason: 'embedded URL credentials are forbidden' };
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!options.allowLocalhost && (BLOCKED_HOSTS.has(host) || host.endsWith('.localhost') || host.endsWith('.local'))) {
    return { allowed: false, reason: `blocked internal hostname: ${host}` };
  }
  if (!options.allowLocalhost && net.isIP(host) !== 0 && isBlockedIp(host)) {
    return { allowed: false, reason: `blocked private/metadata IP: ${host}` };
  }
  return { allowed: true, normalizedUrl: parsed.toString(), hostname: host };
}
