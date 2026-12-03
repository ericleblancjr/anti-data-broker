# Chrome Web Store listing copy — Global Privacy Control Signal v1.0.0

_Draft for the dashboard. Fill privacy-policy URL after the repo/policy is public._

## Name
Global Privacy Control Signal

## Summary (≤132 chars)
Preview: sends Global Privacy Control (GPC) opt-out signals to websites. No tracking, no accounts, no data collection.

## Category
Privacy & Security

## Detailed description
Global Privacy Control Signal (preview) is a small, open-source extension that sends
Global Privacy Control (GPC) signals to websites.

GPC tells websites you want to opt out of the sale or sharing of your personal data.

It does this using the Global Privacy Control (GPC) standard:
• Adds the `Sec-GPC: 1` header to your browser's requests.
• Sets `navigator.globalPrivacyControl = true` so pages can read the signal.

In some U.S. states (for example, California under the CCPA), businesses are legally
required to honor this signal.

What makes it different:
• No tracking, no analytics, no telemetry.
• No accounts and no backend — the extension makes no network requests of its own.
• It collects, stores, and transmits nothing. Fully open source.

Known limitations (preview): In Chrome for Testing, both the Sec-GPC header and the JavaScript signal passed on subsequent top-level navigation in five of five test profiles. The initial request lacked the header in all five fresh-profile launches. Restart with the extension already installed is still under verification.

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
- Icons 16/48/128 (in `icons/`, system blue, done).
- Screenshot 1280×800: ../lite-v1-store/screenshot-1280x800.png (done).
- Small promo tile (optional, 440×280).
