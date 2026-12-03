# Playwright E-commerce Automation Framework

End-to-end test framework in Playwright and TypeScript for
[automationexercise.com](https://automationexercise.com/).

> Work in progress. Progress is tracked in the repository issues.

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

## Documentation

- [Exploration notes](docs/EXPLORATION.md)
- [Defects found](docs/DEFECTS.md)
- [Accessibility baseline](docs/ACCESSIBILITY.md)
- [Debugging log](docs/DEBUGGING.md)
- [AI usage log](docs/AI_USAGE.md)
