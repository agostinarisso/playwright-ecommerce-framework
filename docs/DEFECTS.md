# Defects found in the application under test

Observed on 2026-12-03. BUG-01 to BUG-04 are reproduced by automated checks in Chromium, Firefox and
WebKit. Those checks assert the correct behaviour and are marked with `test.fail()`, so the pipeline
stays green, the defect stays visible in the report, and Playwright flags the test once it is fixed.

| ID     | Severity | Defect                                                          | Steps                                                                                               | Expected                                                  |
| ------ | -------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| BUG-01 | Critical | An order can be placed with invalid card data and an empty cart | Log in, empty the cart, open `/payment`, enter number `abc`, CVC `zz`, month `99`, year `1900`, pay | Payment rejected; lands on `/payment_done/0` instead      |
| BUG-02 | Major    | Checkout is reachable with an empty cart                        | Log in, empty the cart, open `/checkout`                                                            | Redirect to the cart; "Place Order" is offered instead    |
| BUG-03 | Major    | Contact us reports success without sending a POST request       | Fill only the email, submit, accept the dialog                                                      | The message is sent to the server before success is shown |
| BUG-04 | Minor    | Contact us accepts an empty name, subject and message           | Same as BUG-03                                                                                      | Required-field validation                                 |

## Suspected from source code, to be confirmed by TC06

- `static/js/cart.js` has no error callback for `/add_to_cart` and `/delete_cart`, so a failed request
  would give the user no feedback. Seen once for real: `/delete_cart` answered HTTP 503 and the cart
  showed no message.
