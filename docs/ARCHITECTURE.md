# Framework architecture and decisions

## Layers

```text
tests/      what is verified (assertions live here)
   |
fixtures/   what each test needs: page objects, accounts, ad blocking, diagnostics
   |
pages/      how to interact with the application (locators and actions)
utils/      API client, data factory, network mocks, accessibility, synchronization
testdata/   what is typed in and expected
config/     where it runs
```

Dependencies point downwards. Page objects never import tests or fixtures.

## Page Object Model

- One class per page, plus `Header` and `CartModal` for pieces shared between pages.
- Page objects expose locators and user actions. They do not assert, so the same action serves a
  positive and a negative scenario.
- There is no base page class: the pages share almost no behaviour, and the little they share is a
  function (`clickWhenReady`).

## Locator strategy

1. Role, label, text or placeholder: what a user perceives.
2. `data-qa` through `getByTestId` (`testIdAttribute: 'data-qa'`).
3. Scoped CSS, only where the application offers nothing else: the icon-only search button
   (`#submit_search`), cart and checkout tables, product cards.

No XPath and no positional selectors for business elements.

## Synchronization

- Playwright auto-waiting and web-first assertions (`expect(locator).toHaveText`).
- No `waitForTimeout` anywhere; lint rejects it in tests.
- `clickWhenReady` waits for `DOMContentLoaded` before clicking, because Firefox lost clicks made
  while the document was being parsed ([details](DEBUGGING.md)).
- "Must not happen" checks use `appears` / `happened`: they give the application time to react, and
  only a timeout counts as "it did not happen".
- Slow servers are simulated by holding the request and releasing it from the test, with no timers.

## Fixtures

| Fixture                | Provides                                           | Teardown                          |
| ---------------------- | -------------------------------------------------- | --------------------------------- |
| `context` (overridden) | Ads blocked, server errors annotated               | Closed by Playwright              |
| page object fixtures   | One instance per page object, created only if used | None needed                       |
| `accountApi`           | Client for the account endpoints                   | None needed                       |
| `newUser`              | Unique data for an account that does not exist yet | Deletes it if the test created it |
| `registeredUser`       | An account created through the API                 | Through `newUser`                 |
| `loggedInUser`         | `registeredUser` with an open browser session      | Through `newUser`                 |

Accounts are created through the API because it is faster and less fragile than the UI. TC01
registers through the UI because registration is what it tests.

## Test data

- Static datasets in `testdata/*.json` drive the data-driven variants.
- Users are generated per test with a random identifier and an `example.com` address.
- No real personal or payment data.

## Test organization

- One file per test case, in a folder per business area, titles prefixed with the case ID.
- `test.step` splits long journeys so the report shows where they failed.
- Tags select subsets: `--grep @smoke`, `--grep-invert @known-defect`.
- Open defects are asserted as correct behaviour and marked with `test.fail()` **after** the
  preconditions, so an unrelated earlier failure is still reported as a failure.

## Configuration

| Setting             | Value             | Reason                                                            |
| ------------------- | ----------------- | ----------------------------------------------------------------- |
| `workers`           | 2                 | Shared third-party site                                           |
| `retries`           | 0 local, 2 CI     | Flakiness stays visible locally; short outages are absorbed in CI |
| `trace`, `video`    | retain on failure | Evidence without the cost of keeping everything                   |
| `screenshot`        | only on failure   | Same                                                              |
| `preflight` project | runs first        | An unreachable site fails once, with a clear reason               |

## Reporting and debugging

- Local: HTML report in `reports/html`, JUnit in `reports/junit`.
- CI: one blob report per browser, merged into HTML and JUnit.
- `aut-server-error` annotations separate outages of the application from test defects.

To debug a failure: read the error and the annotations, look at the screenshot, then open the trace
(`npx playwright show-trace <trace.zip>`) and compare the action log, DOM snapshots, network and
console around the failing step. `npm run test:ui` allows stepping through a test interactively.

## Network mocking, accessibility and visual testing

- **Mocking** (TC06) uses `page.route` to fulfil, abort or hold requests. Mocked responses carry a
  marker header so they are not reported as outages.
- **Accessibility** (TC07) runs axe-core for WCAG 2.1 A/AA and fails on new serious or critical
  rules against a [baseline](ACCESSIBILITY.md).
- **Visual** (TC08) compares element screenshots, not full pages, with at most 20 different pixels.
  Baselines come from the same Linux image that CI uses.
- **Cross-browser:** Chromium, Firefox and WebKit. TC07 runs in Chromium only, because axe inspects
  the DOM and repeating it would add load for little information.

## Requirements traceability

| Requirement                               | Where                                                        |
| ----------------------------------------- | ------------------------------------------------------------ |
| Registration, login, logout               | TC01, TC02                                                   |
| Product search, add and remove from cart  | TC03                                                         |
| Checkout flow, order placement validation | TC04                                                         |
| Contact us form validation                | TC05                                                         |
| Page Object Model, custom fixtures        | `pages/`, `fixtures/`                                        |
| Data-driven testing                       | TC02, TC03, TC05 with `testdata/`                            |
| Network interception and mocking          | TC06                                                         |
| Accessibility with axe-core               | TC07                                                         |
| Visual regression                         | TC08                                                         |
| Cross-browser execution                   | `playwright.config.ts`, CI matrix                            |
| Reporting, screenshots, traces            | [Execution report](execution-report/README.md), CI artifacts |
| AI-assisted test creation                 | [AI usage log](AI_USAGE.md)                                  |

## Known limitations and next steps

- The application is a shared public site that returns intermittent 5xx errors. A long outage turns
  the pipeline red.
- Order placement is validated through the confirmation page, the invoice and the emptied cart. No
  order history or order API was found.
- Contact us cannot be verified end to end (BUG-03).
- The accessibility baseline is per rule, so a new element breaking a listed rule is not detected.
- The utilities have no unit tests of their own.
- Not covered: performance, load and security testing; mobile viewports.
- With more time: a controlled test environment, scheduled runs with flakiness tracking, and
  per-element accessibility baselines.
