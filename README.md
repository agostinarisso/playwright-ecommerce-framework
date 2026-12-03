# Playwright E-commerce Automation Framework

[![CI](https://github.com/agostinarisso/playwright-ecommerce-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/agostinarisso/playwright-ecommerce-framework/actions/workflows/ci.yml)

End-to-end test framework in Playwright and TypeScript for
[automationexercise.com](https://automationexercise.com/).

Eight test cases covering the critical customer journeys, run in Chromium, Firefox and WebKit, with
network mocking, accessibility and visual regression testing, and a CI pipeline with a combined
report.

**Start here:** [architecture and decisions](docs/ARCHITECTURE.md) ·
[execution report](docs/execution-report/README.md) · [defects found](docs/DEFECTS.md) ·
[AI usage](docs/AI_USAGE.md)

## Getting started

Requires Node.js 22 or later.

```bash
npm ci
npx playwright install --with-deps
npm test
```

| Command                 | Purpose                             |
| ----------------------- | ----------------------------------- |
| `npm test`              | Run on Chromium, Firefox and WebKit |
| `npm run test:chromium` | Run on Chromium only                |
| `npm run test:ui`       | Playwright UI mode                  |
| `npm run report`        | Open the HTML report                |
| `npm run check`         | Type check, lint and format check   |

Configuration is read from environment variables; see `.env.example`.

## Design

| Folder      | Content                                                                       |
| ----------- | ----------------------------------------------------------------------------- |
| `config/`   | Validated environment configuration                                           |
| `pages/`    | Page objects and shared components: locators and actions, no assertions       |
| `fixtures/` | Custom fixtures; test accounts are created through the API and always deleted |
| `utils/`    | Account API client, user factory, ad blocking, synchronization helper         |
| `testdata/` | Typed test data                                                               |
| `tests/`    | Test specifications                                                           |

- **Locators:** role, label or text first, then `data-qa`, scoped CSS only where there is no alternative.
- **Synchronization:** auto-waiting and web-first assertions; no fixed timeouts.
- **Isolation:** every test gets a unique synthetic user.

## Test cases

| ID   | Scenario                                               | Spec                                               |
| ---- | ------------------------------------------------------ | -------------------------------------------------- |
| TC01 | Register, log out, log in, delete the account          | `tests/auth/tc01-account-lifecycle.spec.ts`        |
| TC02 | Rejected authentication (data-driven)                  | `tests/auth/tc02-rejected-authentication.spec.ts`  |
| TC03 | Product search (data-driven), add and remove from cart | `tests/cart/tc03-search-and-cart.spec.ts`          |
| TC04 | Checkout, order placement and invoice                  | `tests/checkout/tc04-checkout-and-order.spec.ts`   |
| TC05 | Contact us form validation                             | `tests/contact/tc05-contact-us.spec.ts`            |
| TC06 | Cart under mocked failures and a slow server           | `tests/network/tc06-cart-network-failures.spec.ts` |
| TC07 | Accessibility, WCAG 2.1 A/AA (Chromium)                | `tests/a11y/tc07-accessibility.spec.ts`            |
| TC08 | Visual regression (Linux)                              | `tests/visual/tc08-visual-regression.spec.ts`      |

One test case can run several executions (data variants and browsers). Tags: `@smoke`, `@auth`,
`@cart`, `@checkout`, `@contact`, `@negative`, `@known-defect`, `@network`, `@a11y`, `@visual`.

```bash
npx playwright test --grep @smoke
npx playwright test --grep TC04 --project=chromium
```

Executions tagged `@known-defect` assert the correct behaviour of an open defect and are marked with
`test.fail()` after their preconditions; see [Defects found](docs/DEFECTS.md).

## Visual tests

Baselines exist only for Linux, so TC08 is skipped on macOS and Windows. With Docker running:

```bash
npm run test:visual          # compare against the baselines
npm run test:visual:update   # regenerate them; review every image before committing
```

The container is the official Playwright image matching the installed version, on `linux/amd64`.

## Continuous integration

[The workflow](.github/workflows/ci.yml) runs on every pull request, on pushes to `main` and on demand:

1. Type check, lint and format check.
2. Tests in Chromium, Firefox and WebKit, one browser at a time, inside the official Playwright image.
3. One combined HTML and JUnit report, published as the `execution-report` artifact (30 days).

To read a report, download the artifact from the run page, unzip it and run
`npx playwright show-report <folder>/html`. Traces of failed executions are included. They contain
the passwords of disposable synthetic accounts and nothing else sensitive.

## Documentation

- [Architecture and decisions](docs/ARCHITECTURE.md)
- [Execution report](docs/execution-report/README.md)
- [Exploration notes](docs/EXPLORATION.md)
- [Defects found](docs/DEFECTS.md)
- [Accessibility baseline](docs/ACCESSIBILITY.md)
- [Debugging log](docs/DEBUGGING.md)
- [AI usage log](docs/AI_USAGE.md)
