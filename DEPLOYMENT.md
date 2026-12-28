# Deployment & Packaging Guide — DeftlyAPI

## Local Verification (DeftlyAPI Engine & CLI)

```bash
node --test tests/deftly-api/*.test.ts
```

## Upstream Bruno Workspaces & Desktop Builds

Upstream Bruno provides Electron/React/CLI build scripts in `package.json`:

- `npm run build:electron:mac` (macOS — Apple Silicon `arm64` host verified; code signing/notarization **not** performed)
- `npm run build:electron:win`
- `npm run build:electron:linux`

> **Important:** Full upstream `npm install` + Electron packaging was **not** executed in this environment. Do **not** redistribute proprietary Bruno release binaries, and do **not** claim binaries are signed/notarized unless signing actually succeeded.
