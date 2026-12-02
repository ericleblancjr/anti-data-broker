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

Tested with Chrome for Testing 158.0.8127.91. `Sec-GPC: 1` is applied to sub-frame,
stylesheet, script, image, media and fetch/XHR requests, and
`navigator.globalPrivacyControl === true` inside same-origin frames during normal
browsing.

**Known issue (under investigation):** on a page that loads as the browser first
starts, the top-level request may not carry the header and `navigator.globalPrivacyControl`
may read `false` until the next navigation. This appears limited to browser-startup
pages and does not affect normal browsing; it is being tested and will be documented
or fixed before a stable release. This preview is labeled accordingly.

## License

Apache License 2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE).
