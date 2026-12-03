# AI-assisted test creation

Tooling: **Claude Code** (Anthropic) with the **Playwright MCP** server (configured in `.mcp.json`).

This log is written as the work happens. The "Correction" column records where a first assumption
or generated output had to change.

| Date       | Task                           | How AI was used                                                                                                                                                      | Correction / decision                                                                                          |
| ---------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 2026-12-03 | Requirements analysis and plan | Claude read the brief, inspected public pages and API, proposed 8 test cases                                                                                         | Owner chose English deliverables, a public repository with CI, no presentation for now                         |
| 2026-12-03 | Dependency setup               | Claude selected current package versions                                                                                                                             | Latest TypeScript (7.x) is outside the `typescript-eslint` supported range; pinned to 6.0                      |
| 2026-12-03 | Application exploration        | Claude drove the Playwright MCP server with `browser_run_code_unsafe` scripts, through a temporary local bridge because the server was not yet loaded in the session | The static review had not covered registration, checkout or payment; exploring them revealed BUG-01 and BUG-02 |

## Review rules for generated code

1. Every locator is verified against the running application.
2. Every test must be seen failing for the right reason before it is trusted.
3. No `waitForTimeout`, no `force: true` without a written justification.
4. Type check, lint and format must pass.
   | 2026-12-03 | Page objects, fixtures, API client | Claude generated them from the exploration notes and verified them with a temporary end-to-end spec in three browsers (not committed) | Firefox exposed lost clicks; see the next rows |
   | 2026-12-03 | Firefox failure analysis | Claude read the trace and wrote an isolated reproduction | The first reproduction script lacked the `data-qa` test id setting and produced 12 false errors; fixed and rerun. The suspected cause (the ad blocker) was disproved |
   | 2026-12-03 | Synchronization fix | Claude first waited for `load` | Rejected after one run in 16 timed out on `load`; replaced by `domcontentloaded` after measuring 0 lost clicks in 30 |
