// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

function esc(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderDeftlyApiDashboard(projectTitle = 'Local API Workspace'): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DeftlyAPI — ${esc(projectTitle)}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; background: #0f172a; color: #f8fafc; line-height: 1.6; }
  main, header { max-width: 68rem; margin: 0 auto; padding: 1.5rem; }
  .card { background: #1e293b; border: 1px solid #334155; border-radius: 0.5rem; padding: 1.25rem; margin-bottom: 1rem; }
</style>
</head>
<body>
<header>
  <h1>DeftlyAPI</h1>
  <p>Local-first API development, contract testing &amp; regression validation by Deftly Solutions (built on MIT-licensed Bruno).</p>
</header>
<main>
  <section class="card" aria-labelledby="contract-h">
    <h2 id="contract-h">OpenAPI 3.0 / 3.1 Contract Validation</h2>
    <p>Import specs, inspect endpoints &amp; schemas, detect breaking changes, and enforce CI quality gates without mandatory cloud sync.</p>
  </section>
</main>
</body>
</html>`;
}
