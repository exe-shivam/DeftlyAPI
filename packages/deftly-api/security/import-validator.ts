// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

const ALLOWED_EXT = ['.json', '.yaml', '.yml', '.bru'];

export function validateImportFile(filename: string, content: string, maxBytes = 10 * 1024 * 1024): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const name = filename.trim();
  if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) {
    errors.push('invalid filename (path traversal forbidden)');
  }
  const lower = name.toLowerCase();
  if (!ALLOWED_EXT.some((ext) => lower.endsWith(ext))) {
    errors.push(`unsupported extension; allowed: ${ALLOWED_EXT.join(', ')}`);
  }
  if (Buffer.byteLength(content, 'utf8') > maxBytes) {
    errors.push(`file exceeds max size of ${maxBytes} bytes`);
  }
  if (lower.endsWith('.json')) {
    try {
      const parsed = JSON.parse(content);
      if (!parsed || typeof parsed !== 'object') errors.push('JSON root must be an object');
    } catch {
      errors.push('malformed JSON file');
    }
  }
  return { valid: errors.length === 0, errors };
}
