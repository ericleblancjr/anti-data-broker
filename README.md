# Anti-Data-Broker & Scraper

> **Work in progress.** Forks and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

A Manifest V3 browser extension that:
1. Automatically sends **Global Privacy Control (`Sec-GPC: 1`)** headers and sets `navigator.globalPrivacyControl = true` in the page's `MAIN` world.
2. Detects visits to known data-broker domains and stores a minimal local queue record (`domain`, `firstSeen`, `status: "pending"`) in `chrome.storage.local`—no cookies or full URLs are retained.

*(Note: A self-hosted backend is deferred for a future release.)*

## Request Coverage

The static `Sec-GPC: 1` header rule ([rules/gpc.json](rules/gpc.json)) is configured for all Chrome MV3 `declarativeNetRequest` resource types (`main_frame`, `sub_frame`, `stylesheet`, `script`, `image`, `font`, `object`, `xmlhttprequest`, `ping`, `csp_report`, `media`, `websocket`, `webtransport`, `webbundle`, `other`), and `src/content.js` injects `navigator.globalPrivacyControl = true` in `MAIN` world with `all_frames: true` and `match_origin_as_fallback: true`.

**Verification status: partially verified (2026-12-02).** Tested with Chrome for Testing 158.0.8127.91 and `scripts/run-gpc-test.sh` (exit 0 = pass). Passed: `Sec-GPC: 1` on sub-frame, stylesheet, script, image and fetch/XHR requests, and `navigator.globalPrivacyControl === true` inside a same-origin iframe. **Known gaps (failing):** the top-level page request had no `Sec-GPC` header, and `navigator.globalPrivacyControl` was `false` in the top-level page and in an `about:blank` iframe. These may only affect pages that load as the browser starts; that is not yet confirmed. Chrome 158 defines `navigator.globalPrivacyControl` as `false` by default, so the content script must override it. Branded Google Chrome ignores `--load-extension`, so automated tests need Chrome for Testing or Chromium.

## Structure

- [manifest.json](manifest.json) — Manifest V3 extension config (`storage`, `activeTab`, `declarativeNetRequest`)
- [rules/gpc.json](rules/gpc.json) — Static DNR ruleset attaching `Sec-GPC: 1`
- [src/background.js](src/background.js) — Service worker (legacy rule cleanup, normalized broker matching, serialized queue)
- [src/content.js](src/content.js) — Content script (`navigator.globalPrivacyControl = true` in `MAIN` world)
- [scripts/echo-server.mjs](scripts/echo-server.mjs) — Localhost header-echo test server; decides pass or fail and exits 0 or non-zero
- [scripts/run-gpc-test.sh](scripts/run-gpc-test.sh) — One-command browser test (throwaway Chrome profile; `NO_EXTENSION=1` runs the negative control)
- [docs/decisions/](docs/decisions/) — Design decisions and the evidence behind each README claim

## Roadmap

- **Settings page:** Extension options page for preferences and inspecting queued domains.
- **Manual broker opt-out:** Let users pick a queued broker and start an opt-out manually via verified links or user-reviewed drafts (nothing is sent automatically).
- **Self-hosted backend (deferred):** Optional companion service for local logging and request tracking.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). Created by Eric LeBlanc; redistributions must keep the NOTICE file.

Security reports: see [SECURITY.md](SECURITY.md).
