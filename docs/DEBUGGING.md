# Debugging log

## Firefox ignores clicks made while the page is loading

**Symptom.** In Firefox only, an end-to-end check failed intermittently and at different steps,
always right after a click that should navigate. Chromium and WebKit passed.

**Trace Viewer.** The action log showed the click as performed and "navigations have finished",
but the URL never changed and no request was made. The click happened about 300 ms after the
document response.

**First hypothesis: our ad blocker.** Reproduced in isolation on `/account_created` in Firefox,
clicking "Continue":

| Variant                                            | Lost clicks         |
| -------------------------------------------------- | ------------------- |
| Ads aborted, click immediately                     | 4 / 15              |
| Ads replaced by an empty script, click immediately | 1 / 15              |
| No interception at all, click immediately          | 2 / 15              |
| Ads aborted, wait for `load`                       | 0 / 15, then 0 / 30 |
| Ads aborted, wait for `domcontentloaded`           | 0 / 30              |

The blocker was not the cause: clicks were also lost without any interception. The underlying
browser mechanism was not determined.

**Fix.** `utils/click-when-ready.ts` waits for `domcontentloaded` before clicking. No fixed
timeouts and no extra retries.

**Rejected first fix.** Waiting for `load` also removed the lost clicks, but in one of 16 full runs
(Chromium) `load` did not fire within 30 seconds. It depends on resources the tests do not need.

## Commands

```bash
npx playwright test --project=firefox --repeat-each=10
npx playwright show-trace reports/artifacts/<test-folder>/trace.zip
```

## Outages of the shared site

**Symptom.** In a run of 22 executions (seven repetitions per browser), 5 failed with
"element not found" on different pages.

**Page snapshots.** Four showed a Cloudflare `Error 520` page and one showed
"This website is under heavy load (queue full)". The framework code was not at fault. Our own
repetitions may have added to the load.

**Decision.** Keep two workers, avoid large repetition runs against this site, rely on the two CI
retries for short outages, and annotate tests with `aut-server-error` when a navigation returns
HTTP 5xx. The annotation does not cover an error page served with a success status.
