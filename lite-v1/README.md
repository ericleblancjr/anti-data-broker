# Global Privacy Control Signal

A tiny, open-source Manifest V3 browser extension that automatically sends the
**Global Privacy Control (GPC)** opt-out signal to every website you visit.

- **No tracking. No accounts. No data collection.** The extension makes no network
  requests of its own and has no backend. See [PRIVACY.md](PRIVACY.md).
- Sets `Sec-GPC: 1` on outgoing requests via a static `declarativeNetRequest` rule.
- Sets `navigator.globalPrivacyControl = true` so pages can read the signal.

## What is GPC?

[Global Privacy Control](https://globalprivacycontrol.org/) is a standard signal that
tells websites you want to opt out of the sale or sharing of your personal data. In
some U.S. states (e.g. California under the CCPA) businesses are legally required to
honor it.

## Install (developer / preview)

1. Download or clone this folder.
2. Open `chrome://extensions`, enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Visit any site — requests now carry `Sec-GPC: 1` and `navigator.globalPrivacyControl` reads `true`.

A packaged Chrome Web Store listing is planned.

## Files

- [manifest.json](manifest.json) — Manifest V3 config (`declarativeNetRequest` + `<all_urls>` only)
- [rules/gpc.json](rules/gpc.json) — Static DNR ruleset attaching `Sec-GPC: 1` across all resource types
- [src/gpc.js](src/gpc.js) — Content script exposing `navigator.globalPrivacyControl = true` (MAIN world, `document_start`, all frames)

## Verification status

> **Preview / experimental.** Some startup-time behavior is still under verification
> (see below). Claims here are limited to what has been measured.

Tested with Chrome for Testing 158.0.8127.91 across five fresh profiles, with five
negative-control profiles (extension disabled) that correctly showed no signal.

**Verified passing (5/5 profiles):** `Sec-GPC: 1` on `sub_frame`, `stylesheet`,
`script`, `image`, and fetch/XHR requests, and `navigator.globalPrivacyControl === true`
inside a same-origin iframe.

**Known issues (under verification):** In fresh-profile launch tests, the initial page
request did not include `Sec-GPC`. The top-page and blank-frame JavaScript signals were
intermittent. Subsequent top-level navigation and restart with an already-installed
extension are still being verified. The missing launch header occurs even though this
build has **no background service worker**, so a service-worker startup race is not the
cause; the exact cause is still open. These results will be updated as verification
continues, and the public claims will track the measurements.

## License

Apache License 2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE).
