# Anti-Broker v2 (preview, unreleased)

Builds on Global Privacy Control Signal v1.0.1. Branch `v2-consent-layer`.

- **Blocks** third-party requests to known data brokers, ad-tech, social pixels, analytics and session recorders (static DNR rules generated from `src/data.js` by `tools/build-rules.mjs`).
- **Rejects cookie banners.** It knows OneTrust, Cookiebot, Didomi, Usercentrics, TrustArc, Quantcast, Sourcepoint, plus generic banners. It never clicks Accept and never hides a banner it couldn't reject.
- **Watches** (doesn't block) location lookups, fingerprinting and price-personalization vendors, because blocking those breaks sites. It reports calls to the precise-location API.
- **Popup summary** for the current page: counts, alerts, what each category does with your data and why it's a security risk, plus a trivia card.
- Sends **GPC** like v1. Collects nothing and stores nothing (theme choice stays in local storage).

Test: `node scripts/v2-fixture-test.mjs` (exit 0 = PASS; 13 checks).
