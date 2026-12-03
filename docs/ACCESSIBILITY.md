# Accessibility baseline

Tool: axe-core through `@axe-core/playwright`, rules tagged WCAG 2.0/2.1 A and AA.
Measured on 2026-12-03 in Chromium with third-party ads blocked.

| Page     | Rule             | Impact   | Elements | Description                        | Example                  |
| -------- | ---------------- | -------- | -------- | ---------------------------------- | ------------------------ |
| Home     | `button-name`    | critical | 1        | Buttons must have discernible text | `#subscribe`             |
| Home     | `color-contrast` | serious  | 38       | Insufficient color contrast        | header links             |
| Home     | `link-name`      | serious  | 4        | Links must have discernible text   | carousel controls        |
| Login    | `button-name`    | critical | 1        | Buttons must have discernible text | `#subscribe`             |
| Login    | `color-contrast` | serious  | 1        | Insufficient color contrast        | header link              |
| Products | `button-name`    | critical | 2        | Buttons must have discernible text | `#submit_search`         |
| Products | `color-contrast` | serious  | 35       | Insufficient color contrast        | header links             |
| Checkout | `button-name`    | critical | 1        | Buttons must have discernible text | `#subscribe`             |
| Checkout | `color-contrast` | serious  | 11       | Insufficient color contrast        | header links             |
| Checkout | `label`          | critical | 1        | Form elements must have labels     | order comment `textarea` |

## Policy

- The known rules above are listed per page in `testdata/a11y-baseline.json`. This accepts them as
  existing debt; it does not mean they are acceptable.
- TC07 fails when a serious or critical rule appears that is not in the baseline of that page.
- No rule is disabled globally. The full axe result is attached to every execution in the report.

## Limitations

- The baseline is per rule, so a **new element** breaking an already listed rule is not detected.
- Automated rules cover only part of WCAG. Keyboard, screen reader and focus order testing are
  manual work not included here.
