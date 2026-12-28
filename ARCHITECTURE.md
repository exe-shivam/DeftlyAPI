# Architecture — DeftlyAPI

DeftlyAPI preserves all 18 upstream **Bruno** workspaces (`packages/bruno-*`) unchanged and introduces a modular, local-first, zero-dependency TypeScript platform layer under `packages/deftly-api/`:

- **`openapi/`:** OpenAPI 3.0 & 3.1 importer preserving the original specification, discovering endpoints, parameters, request/response schemas, auth requirements, and flagging unsupported features.
- **`contract/`:** JSON Schema & HTTP contract validator (type checks, required properties, optional properties, `additionalProperties`, enums, formats, status codes, schema compatibility).
- **`diff/`:** Breaking-change detector comparing two OpenAPI/contract versions (`breaking`, `potentially-breaking`, `non-breaking`, `informational`) with clear explanations for each classification.
- **`regression/`:** Reusable API test scenario runner supporting status, header, JSONPath, and response-time threshold assertions, baseline comparisons, and regression history.
- **`security/`:** SSRF/IPv4/IPv6 URL guard, DNS rebinding guard, comprehensive secret redactor (API keys, Bearer, Basic, OAuth tokens), and import file validator.
- **`reporting/`:** XSS-safe HTML contract/regression report generator, machine-readable JSON report builder, and configurable CI quality gate with exit codes.
- **`cli/`:** CLI validator runner (`deftly-api-cli.ts`) supporting contract checks, spec diffs, severity thresholds, and JSON/HTML outputs.
- **`web/`:** Local-first accessible HTML contract & regression dashboard shell generator.
