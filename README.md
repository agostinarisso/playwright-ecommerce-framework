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

## Documentation

- [Exploration notes](docs/EXPLORATION.md)
- [Defects found](docs/DEFECTS.md)
- [Debugging log](docs/DEBUGGING.md)
- [AI usage log](docs/AI_USAGE.md)
