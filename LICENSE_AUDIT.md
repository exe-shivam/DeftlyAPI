# License Audit — DeftlyAPI

- **Upstream License:** MIT License (`license.md`), copyright **2022 Anoop M D, Anusree P S and Contributors**.
- **DeftlyAPI New Modules (`packages/deftly-api/`, `tests/deftly-api/`):** Licensed under **MIT** (`// SPDX-License-Identifier: MIT`, `// Copyright 2026 Deftly Solutions`).
- **Modified Upstream Files:** `readme.md` (DeftlyAPI header prepended; original Bruno README preserved verbatim below) and `security.md` (extended with DeftlyAPI SSRF/redaction/CI security controls). Zero `packages/bruno-*` source files were modified.
- **Dependency License Note:** DeftlyAPI's new modules under `packages/deftly-api/` use **zero external npm dependencies** (Node.js built-ins only). Upstream Bruno workspace dependencies are declared in `package.json` / `package-lock.json` (MIT, Apache-2.0, BSD, ISC).
