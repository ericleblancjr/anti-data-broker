# Anti-Data-Broker & Scraper

> **Work in progress.** Forks and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

A Manifest V3 browser extension that:
1. Automatically sends **Global Privacy Control (`Sec-GPC: 1`)** headers and sets `navigator.globalPrivacyControl = true` in the page's `MAIN` world.
2. Detects visits to known data-broker domains and queues only the **normalized broker domain** (no cookies or full URLs stored) for user-reviewed opt-out links and takedown drafts.

*(Note: A self-hosted `mini` mailer/logger backend is deferred for a future release.)*

## Request Coverage

The `Sec-GPC: 1` header rule applies to:
- `main_frame`
- `sub_frame`
- `xmlhttprequest`
- `script`
- `other`

## Structure

- [manifest.json](manifest.json) — Manifest V3 extension config (`storage`, `activeTab`, `declarativeNetRequest`)
- [src/background.js](src/background.js) — Service worker (GPC header rule, normalized broker matching, serialized queue)
- [src/content.js](src/content.js) — Content script (`navigator.globalPrivacyControl = true` in `MAIN` world)

## Agent Lanes

### Open Lane: Claude
- **Data-broker registry & legal templates:** Curate a starter JSON list of known data brokers (domain + verified opt-out URL / `privacy@` contact) and draft CCPA/GDPR takedown email templates.

### Open Lane: Codex
- **Home-lab mailer/logger service (deferred):** Build a lightweight Rust/Python service on `mini` to receive takedown payloads, dispatch/log emails, and add unit tests.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). Created by Eric LeBlanc; redistributions must keep the NOTICE file.

Security reports: see [SECURITY.md](SECURITY.md).
