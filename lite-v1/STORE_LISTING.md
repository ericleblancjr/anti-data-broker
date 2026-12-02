# Chrome Web Store listing copy — Global Privacy Control Signal v1.0.0

_Draft for the dashboard. Fill privacy-policy URL after the repo/policy is public._

## Name
Global Privacy Control Signal

## Summary (≤132 chars)
Automatically sends the Global Privacy Control (GPC) opt-out signal on every site. No tracking, no accounts, no data collection.

## Category
Privacy & Security

## Detailed description
Global Privacy Control Signal is a tiny, open-source extension that does one thing
well: it automatically tells every website you visit that you want to opt out of the
sale or sharing of your personal data.

It does this using the Global Privacy Control (GPC) standard:
• Adds the `Sec-GPC: 1` header to your browser's requests.
• Sets `navigator.globalPrivacyControl = true` so pages can read the signal.

In some U.S. states (for example, California under the CCPA), businesses are legally
required to honor this signal.

What makes it different:
• No tracking, no analytics, no telemetry.
• No accounts and no backend — the extension makes no network requests of its own.
• It collects, stores, and transmits nothing. Fully open source.

Known limitations (preview): In fresh-profile launch tests, the initial page request
did not include Sec-GPC. The top-page and blank-frame JavaScript signals were
intermittent. Subsequent top-level navigation and restart with an already-installed
extension are still being verified.

## Single purpose (required)
Send the Global Privacy Control opt-out signal to websites via the `Sec-GPC` header
and the `navigator.globalPrivacyControl` property.

## Permission justifications (required)
- **declarativeNetRequest:** Used to attach the static `Sec-GPC: 1` header to
  outgoing requests. The rules are bundled with the extension and never modified at
  runtime or sent anywhere.
- **Host permissions (`<all_urls>`):** The privacy opt-out signal is only effective
  if it is sent to every website, so the header rule and the content script must apply
  to all sites. No page content or browsing data is read, stored, or transmitted.

## Data usage disclosures (dashboard)
- Does the extension collect user data? **No.**
- Sold/shared with third parties? **No.**
- Used for anything other than the single purpose? **No.**

## Privacy policy URL
<fill with public PRIVACY.md URL once the repo is published>

## Assets still needed
- Icons 16/48/128 (in `icons/`).
- At least one screenshot, 1280×800 or 640×400.
- Small promo tile (optional, 440×280).
