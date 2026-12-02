# Privacy Policy — Global Privacy Control Signal

_Last updated: 2026-12-02_

**Short version: this extension collects nothing, stores nothing, and sends nothing to anyone.**

## What the extension does

Global Privacy Control Signal does exactly one thing: it tells the websites you
visit that you do not want your personal data sold or shared. It does this in two
standard ways on every request and page:

1. It attaches the `Sec-GPC: 1` HTTP header to outgoing requests, using Chrome's
   built-in `declarativeNetRequest` rules.
2. It sets `navigator.globalPrivacyControl = true` so pages can read the signal in
   JavaScript.

This is the [Global Privacy Control](https://globalprivacycontrol.org/) standard.
Honoring the signal is the website's responsibility; in some U.S. states (for
example, under the California Consumer Privacy Act) honoring it is legally required.

## Data we collect

**None.** Specifically:

- We do **not** collect, store, log, or transmit your browsing history, URLs, page
  content, IP address, cookies, or any personal or identifiable information.
- We do **not** use analytics, telemetry, crash reporting, or any remote server.
- We do **not** have accounts, sign-in, or any backend of any kind.
- The extension makes **no network requests of its own.** It only adds a header to
  requests your browser was already making.

## Data we share or sell

**None.** We have no data to share or sell, and no third parties receive anything
from this extension.

## Permissions and why they are needed

- **`declarativeNetRequest`** — to attach the `Sec-GPC: 1` header to requests. Rules
  are static and bundled with the extension; they are not sent anywhere.
- **Host access (`<all_urls>`)** — the privacy signal is only meaningful if it is
  sent to every site, so the header rule and the content script apply to all sites.
  No page data is read or retained.

## Changes

If this policy ever changes, the updated version will be published in the
extension's public repository with a new "Last updated" date.

## Contact

Questions or privacy reports: open an issue in the public source repository.
