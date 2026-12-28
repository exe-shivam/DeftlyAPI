# Contribution Ledger — DeftlyAPI

**Product:** DeftlyAPI (by Deftly Solutions)  
**Maintainer:** Shivam Jaiswal (`shivamkumarx100@gmail.com`)  
**Upstream Base:** `https://github.com/usebruno/bruno` (`dc0823e5605a63cbb2541212e39810ba4180e7df`, MIT License)  
**Meaningful Commits Ahead of Base Import:** 17 (+ this ledger commit)

> Note: Stopped honestly at 18 cohesive, independently justified commits rather than padding history or artificially splitting changes to reach 50.

| # | Commit SHA | Message | Validation Evidence |
|---|---|---|---|
| 1 | `bbea86c` | `docs: add provenance, attribution, MIT license audit, security, and architecture docs` | Verified against upstream repo & license.md |
| 2 | `d2e9d26` | `feat(security): add SSRF, private IP, metadata, and URL guard` | `security.test.ts` PASS |
| 3 | `35a0756` | `feat(security): add DNS rebinding protection guard` | `security.test.ts` PASS |
| 4 | `b63bbba` | `feat(security): add credential and token secret redactor` | `security.test.ts` PASS |
| 5 | `e7f3fdf` | `feat(security): add import file validation guard` | `security.test.ts` PASS |
| 6 | `e7fdce9` | `feat(openapi): add OpenAPI 3.0 and 3.1 importer` | `contract-and-e2e.test.ts` PASS |
| 7 | `07fb070` | `feat(contract): add JSON Schema contract validator` | `contract-and-e2e.test.ts` PASS |
| 8 | `ebd7203` | `feat(diff): add breaking-change detector and severity classifier` | `contract-and-e2e.test.ts` PASS |
| 9 | `2d7850f` | `feat(regression): add assertion and regression engine with redaction` | `contract-and-e2e.test.ts` PASS |
| 10 | `0e79995` | `feat(reporting): add XSS-safe HTML contract and regression report generator` | `contract-and-e2e.test.ts` PASS |
| 11 | `a69e77e` | `feat(reporting): add configurable CI quality gate evaluator` | `contract-and-e2e.test.ts` PASS |
| 12 | `24d7c97` | `feat(cli): add contract diff CLI runner with exit codes` | `contract-and-e2e.test.ts` PASS |
| 13 | `074f00c` | `feat(web): add accessible local-first DeftlyAPI dashboard shell` | `contract-and-e2e.test.ts` PASS |
| 14 | `33d0f65` | `test(security): add SSRF, DNS rebinding, redaction, and import tests` | 4/4 PASS |
| 15 | `03ff9ae` | `test(contract): add OpenAPI, schema, diff, regression, CLI, and report tests` | 3/3 PASS |
| 16 | `5081c58` | `ci: add DeftlyAPI GitHub Actions CI workflow` | Valid GitHub Actions YAML |
| 17 | `ced1e04` | `docs: prepend DeftlyAPI banner to readme preserving Bruno MIT attribution` | MIT attribution & readme preserved |
