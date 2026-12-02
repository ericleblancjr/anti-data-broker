# Anti-Data-Broker & Scraper

> **Work in progress.** Forks and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

A Manifest V3 browser extension that:
1. Automatically sends **Global Privacy Control (`Sec-GPC: 1`)** headers and sets `navigator.globalPrivacyControl = true` in the page's `MAIN` world.
2. Detects visits to known data-broker domains and stores a minimal local queue record (`domain`, `firstSeen`, `status: "pending"`) in `chrome.storage.local`—no cookies or full URLs are retained.

*(Note: A self-hosted backend is deferred for a future release.)*

## Request Coverage

The `Sec-GPC: 1` header rule is configured for:
- `main_frame`
- `sub_frame`
- `xmlhttprequest`
- `script`
- `other`

**Verification status:** Pending browser verification (unpacked Chrome header-echo test not yet verified).

## Structure

- [manifest.json](manifest.json) — Manifest V3 extension config (`storage`, `activeTab`, `declarativeNetRequest`)
- [src/background.js](src/background.js) — Service worker (GPC header rule, normalized broker matching, serialized queue)
- [src/content.js](src/content.js) — Content script (`navigator.globalPrivacyControl = true` in `MAIN` world)

## Roadmap

- **Settings page:** Extension options page for preferences and inspecting queued domains.
- **Manual broker opt-out:** Let users pick a queued broker and start an opt-out manually via verified links or user-reviewed drafts (nothing is sent automatically).
- **Self-hosted backend (deferred):** Optional companion service for local logging and request tracking.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). Created by Eric LeBlanc; redistributions must keep the NOTICE file.

Security reports: see [SECURITY.md](SECURITY.md).
