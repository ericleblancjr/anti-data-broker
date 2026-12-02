# ADR 0001: How GPC is delivered and how it is verified

- **Status:** Accepted for delivery (gates 1–6). Gate 7 is open.
- **Dates:** 2026-12-01 to 2026-12-02
- **Applies to:** `rules/gpc.json`, `manifest.json`, `src/content.js`, `src/background.js`, `scripts/`

This record lists each decision gate in order: what was decided, why, and what evidence it rests on. A claim in the README may only be as strong as the gate behind it.

## Gate 1: Scope

The extension does three things: send the `Sec-GPC: 1` request header, set `navigator.globalPrivacyControl = true` for page scripts, and keep a minimal local record of visits to known data-broker domains (`domain`, `firstSeen`, `status`).

Considered and kept out:

| Proposal | Decision | Reason |
|---|---|---|
| Automatic cookie and cache cleanup | Rejected | Needs new `cookies` and `browsingData` permissions, can break sign-ins, and conflicts with the project's no-cookie stance |
| `DNT: 1` header | Deferred | No rationale given; current browser and site support not verified |
| Bloom-filter domain pre-check | Rejected | The list has 9 domains; a `Set` is enough |
| Latency circuit breaker and load shedding | Rejected | No heavy per-request work exists to shed |
| Self-hosted mail and logging backend | Deferred | Not needed for the core signal |
| Settings page, manual broker opt-out | Roadmap | Future features; nothing is sent automatically |

## Gate 2: Delivery mechanism

**Decision:** a static `declarativeNetRequest` ruleset (`rules/gpc.json`, declared in `manifest.json`) replaces the dynamic rule that was registered on install.

**Why:** a static ruleset applies whenever the extension is enabled. It does not depend on the service worker having run. `background.js` now only removes the old dynamic rule when upgrading from an earlier build.

## Gate 3: Coverage

**Decision:** the header rule lists every `declarativeNetRequest` resource type (15 types, up from 5). The content script runs in the `MAIN` world at `document_start` with `all_frames: true` and `match_origin_as_fallback: true`, so child frames are covered, including `about:blank`-style frames.

**Note:** Chrome 158 defines `navigator.globalPrivacyControl` as `false` by default, so the content script must override it.

## Gate 4: Verification standard

A coverage claim needs a browser test. The test must:

1. Grade itself and exit `0` for pass, `1` for fail, `2` for timeout (fail closed).
2. Run from one command (`scripts/run-gpc-test.sh`) in a throwaway browser profile.
3. Include a negative control (`NO_EXTENSION=1`) that must fail every check. A test that cannot fail proves nothing.

Branded Google Chrome ignores `--load-extension`, so automated runs use **Chrome for Testing 158.0.8127.91**. The download was checked against the publisher's MD5 hash.

## Gate 5: Result (measured, one run per configuration)

| Check | No extension | With extension |
|---|---|---|
| `Sec-GPC` on sub-frame, stylesheet, script, image, fetch/XHR | missing | **pass** |
| `navigator.globalPrivacyControl` in a same-origin iframe | false | **pass** |
| `Sec-GPC` on the top-level page | missing | **fail** |
| `navigator.globalPrivacyControl` in the top-level page | false | **fail** |
| `navigator.globalPrivacyControl` in an `about:blank` iframe | false | **fail** |

The top-page and `about:blank` values were read at the page's `load` event, after child frames had loaded. So those failures are not caused by reading too early: the content script was not in effect in those documents.

**Status:** partially verified. The README states the three gaps.

## Gate 6: Test integrity

After the first failing run, a change that stopped grading the launch page was tried, then rejected and reverted. Rule going forward: **a test is never changed after a failure in a way that removes a failing check from grading.** A redesign must keep every existing assertion, and a failure at startup must stay visible even if a later check passes.

## Gate 7: Open questions

1. **Two-page test: decided "revise" (2026-12-02), not yet built.** Grade the launch page, then navigate to a second page and grade both. Goal: separate "top-level pages never get GPC" from "only pages loaded during browser startup miss it". Those need different fixes. Conditions:
   - Readiness is observed independently of GPC: the extension's service worker, seen through the Chrome DevTools Protocol on 127.0.0.1. It is recorded as data, with a bounded wait. It never decides pass or fail, and a fixed delay never stands in for it.
   - Every signal is its own check: launch header, launch earliest-script value, second-page header and value, same-origin iframe, `about:blank` immediately and after load, plus all existing checks.
   - The suite passes only if every check passes, launch checks included. A good second page cannot hide a startup failure.
   - The no-extension control runs the same steps and must fail every check.
   - Each configuration runs at least 5 times in fresh profiles, with per-check counts.
   - This decision is reversed if the readiness signal is unreliable, if the launch failure does not reproduce, or if the second page also fails (then the strict test alone is enough).
2. **`about:blank` injection.** Find out why the override is missing in an `about:blank` frame despite `match_origin_as_fallback`.

## Release gate

No public release until the top-level and `about:blank` gaps are fixed or documented as accepted limitations, the full test passes, the changes are reviewed, and the maintainer approves.
