# DeftlyAPI Enhancements (2026-12-28)

All new DeftlyAPI modules are licensed under **MIT** and authored by **Shivam Jaiswal / Deftly Solutions**. Based on upstream `usebruno/bruno` commit `dc0823e5605a63cbb2541212e39810ba4180e7df` (© 2022 Anoop M D, Anusree P S and Contributors).

### Added
- MIT provenance, attribution, license audit, security model, architecture, deployment, and CI workflow.
- `packages/deftly-api/security/`: SSRF/URL guard, DNS rebinding guard, credential/secret redactor, import file validator.
- `packages/deftly-api/openapi/`: OpenAPI 3.0 & 3.1 importer preserving raw spec and discovering endpoints/schemas/auth.
- `packages/deftly-api/contract/`: JSON Schema & HTTP contract validator.
- `packages/deftly-api/diff/`: Breaking-change detector (`breaking`, `potentially-breaking`, `non-breaking`, `informational`).
- `packages/deftly-api/regression/`: Reusable assertion & regression engine (status, header, JSONPath, response-time).
- `packages/deftly-api/reporting/`: XSS-safe HTML reports, JSON reports, configurable CI quality gates.
- `packages/deftly-api/cli/` & `web/`: CLI contract/diff validator and accessible local-first HTML dashboard shell.
- `tests/deftly-api/`: comprehensive unit, security, contract, diff, regression, CLI, and E2E workflow tests.
