# Anti-Broker & Scraper Takedown Plugin

A Manifest V3 browser extension (plus optional local `mini` backend) that:
1. Automatically sends **Global Privacy Control (`Sec-GPC: 1`)** signals on every request.
2. Inspects cookie, tracker, and page-form metadata to detect data brokers and PII scrapers.
3. Dispatches or drafts **CCPA/CPRA "Right to Delete"** and **GDPR Art. 17** takedown requests for known data brokers without leaking extra PII to random sites.

## Structure

- [manifest.json](manifest.json) — Manifest V3 extension config
- [src/background.js](src/background.js) — Service worker (GPC headers, cookie/broker matching, takedown dispatch)
- [src/content.js](src/content.js) — Content script (`navigator.globalPrivacyControl`, PII form detection)

## Agent Lanes

### Open Lane: Claude
- **Data-broker registry & legal templates:** Curate a starter JSON list of known data brokers (domain + `privacy@` contact / opt-out URL) and draft CCPA/GDPR takedown email templates.

### Open Lane: Codex
- **Local `mini` mailer/logger service:** Build a lightweight Python/Node service on `mini` that receives takedown payloads from the extension, sends/logs emails, and tracks request status, plus unit tests.
