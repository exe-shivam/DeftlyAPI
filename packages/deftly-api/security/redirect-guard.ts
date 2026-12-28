// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

import { validateApiUrl } from './url-guard.ts';

export function validateRedirectChain(
  urls: string[],
  options: { maxHops?: number; allowHttp?: boolean } = {}
): { allowed: boolean; reason?: string } {
  const maxHops = options.maxHops ?? 5;
  if (urls.length === 0) return { allowed: false, reason: 'empty redirect chain' };
  if (urls.length - 1 > maxHops) return { allowed: false, reason: `redirect count exceeded max hops (${maxHops})` };

  let sawHttps = false;
  for (const url of urls) {
    const check = validateApiUrl(url, { allowHttp: options.allowHttp });
    if (!check.allowed) return { allowed: false, reason: `redirect blocked at ${url}: ${check.reason}` };
    if (url.startsWith('https://')) sawHttps = true;
    else if (sawHttps && url.startsWith('http://')) {
      return { allowed: false, reason: `HTTPS-to-HTTP downgrade blocked at ${url}` };
    }
  }
  return { allowed: true };
}
