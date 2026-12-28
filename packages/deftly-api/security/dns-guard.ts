// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import dns from 'node:dns/promises';
import { isBlockedIp } from './url-guard.ts';

export type DnsResolver = (hostname: string) => Promise<string[]>;

export async function defaultResolver(hostname: string): Promise<string[]> {
  const entries = await dns.lookup(hostname, { all: true, verbatim: true });
  return entries.map((e) => e.address);
}

export async function validateDnsResolution(hostname: string, resolver: DnsResolver = defaultResolver): Promise<{ safe: boolean; ips: string[]; reason?: string }> {
  let ips: string[];
  try {
    ips = await resolver(hostname);
  } catch (err) {
    return { safe: false, ips: [], reason: `DNS lookup failed: ${(err as Error).message}` };
  }
  if (ips.length === 0) return { safe: false, ips: [], reason: 'DNS returned no addresses' };
  for (const ip of ips) {
    if (isBlockedIp(ip)) return { safe: false, ips, reason: `resolved IP ${ip} is blocked (SSRF/rebinding defense)` };
  }
  return { safe: true, ips };
}
