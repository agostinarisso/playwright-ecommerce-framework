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

## Documentation

- [Exploration notes](docs/EXPLORATION.md)
- [Defects found](docs/DEFECTS.md)
- [AI usage log](docs/AI_USAGE.md)
