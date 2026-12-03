# Exploration of the application under test

Date: 2026-12-03. Method: Playwright MCP (`@playwright/mcp` 0.0.86), Chromium, third-party ads blocked.
Synthetic accounts and a test card number only. Both exploration accounts were deleted afterwards.

## Locators

| Area           | `data-qa` values                                                                                                                                                                              |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login / signup | `login-email`, `login-password`, `login-button`, `signup-name`, `signup-email`, `signup-button`                                                                                               |
| Registration   | `name`, `email`, `password`, `days`, `months`, `years`, `first_name`, `last_name`, `company`, `address`, `address2`, `country`, `state`, `city`, `zipcode`, `mobile_number`, `create-account` |
| Account        | `account-created`, `account-deleted`, `continue-button`                                                                                                                                       |
| Payment        | `name-on-card`, `card-number`, `cvc`, `expiry-month`, `expiry-year`, `pay-button`, `order-placed`                                                                                             |
| Contact us     | `name`, `email`, `subject`, `message`, `submit-button`                                                                                                                                        |

The gender radio, product cards, cart table and checkout address blocks have no `data-qa`.

## Behaviour that affects test design

- The account API answers HTTP 200 for failures too; the real status is `responseCode` in the body.
  Observed: create 201, duplicate create 400, delete 200, delete of a missing account 404.
- Search is case-insensitive. A term with no match shows the "Searched Products" heading and no cards.
  An empty term shows "All Products".
- Adding the same product again increases its quantity (3 + 3 = 6, total recalculated).
- A cart built as a guest is still there after logging in.
- A guest who proceeds to checkout gets a "Register / Login" modal.
- A placed order redirects to `/payment_done/<n>`, empties the cart and offers `invoice.txt`
  containing the customer name and total amount.
- Contact us asks for confirmation with a native `confirm()`. After accepting, the success message
  appeared and no POST request was observed.
