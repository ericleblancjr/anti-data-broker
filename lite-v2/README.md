# Anti-Broker v2 (unreleased preview)

A Chrome extension that sends Global Privacy Control (GPC), blocks requests to
listed third-party trackers, and tries to reject supported cookie consent
prompts.

- Blocks listed third-party tracker domains using bundled Chrome rules.
- Attempts to click an explicit rejection control within a recognized consent
  prompt. If one is unavailable, the extension leaves the choice to you.
- Shows tracker and consent observations for the current tab. A domain match
  shows that a resource was referenced or observed. It does not prove that a
  vendor received data or that a price changed.
- Reports when a page requests precise location. Chrome manages the permission
  prompt and your decision.
- Sends the GPC HTTP and JavaScript signals. The first top-level request on
  browser startup can miss the header, as measured in v1. The v2 release
  package still needs its own installed-restart verification.

See [Privacy Policy](PRIVACY.md). To run the local browser fixtures from the
repository root, use `node scripts/v2-fixture-test.mjs` with Chrome for Testing.
The fixture copy adds a test permission for reading matched rules. Production
popup behavior should also be tested with the base manifest.
