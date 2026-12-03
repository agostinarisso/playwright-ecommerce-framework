# Execution report

Snapshot of [CI run 47200623425](https://github.com/agostinarisso/playwright-ecommerce-framework/actions/runs/47200623425),
2026-12-03, GitHub Actions, official Playwright container, commit `0b8286d`.

**Result: 112 executions, 0 failures, 0 skipped.** That is 109 test executions plus 3 preflight checks
(one per browser job). Accumulated test time: 291 seconds.

| Test case | Chromium | Firefox | WebKit |
| --------- | -------- | ------- | ------ |
| TC01      | 1        | 1       | 1      |
| TC02      | 5        | 5       | 5      |
| TC03      | 6        | 6       | 6      |
| TC04      | 3        | 3       | 3      |
| TC05      | 8        | 8       | 8      |
| TC06      | 7        | 7       | 7      |
| TC07      | 4        | -       | -      |
| TC08      | 5        | 5       | 5      |
| **Total** | **39**   | **35**  | **35** |

15 of these executions are expected failures that document the open [defects](../DEFECTS.md) BUG-01 to
BUG-05 (5 per browser). They count as passed because the defect is still present.
TC07 runs in Chromium only.

## Files

- [`results.xml`](results.xml): JUnit report.
- [`html-report.zip`](html-report.zip): full HTML report. Unzip it and run
  `npx playwright show-report html`.

## History

| CI run                                                                                                  | Executions | Failures | Flaky                             |
| ------------------------------------------------------------------------------------------------------- | ---------- | -------- | --------------------------------- |
| [47195999081](https://github.com/agostinarisso/playwright-ecommerce-framework/actions/runs/47195999081) | 112        | 0        | 1 (HTTP 520 from the application) |
| [47197409846](https://github.com/agostinarisso/playwright-ecommerce-framework/actions/runs/47197409846) | 112        | 0        | 0                                 |
| [47199269009](https://github.com/agostinarisso/playwright-ecommerce-framework/actions/runs/47199269009) | 112        | 0        | 0                                 |
| [47200623425](https://github.com/agostinarisso/playwright-ecommerce-framework/actions/runs/47200623425) | 112        | 0        | 0                                 |

Four runs are a small sample. The application is a shared public site, and local runs during
development did hit several of its outages ([debugging log](../DEBUGGING.md)).
