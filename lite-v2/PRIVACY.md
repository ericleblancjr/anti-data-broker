# Privacy Policy for Anti-Broker v2

Last updated: 2026-12-03. This policy applies to the unreleased v2 preview.

## What the extension processes

The extension sends the Global Privacy Control (GPC) preference to supported
websites and applies a bundled list of third-party tracker blocking rules.
Page scripts look for supported cookie banners and record an attempted
rejection in memory for that page. They also count calls to the browser's
precise location API. The extension does not read the coordinates returned
by that API or change Chrome's permission decision.

When you open the popup, the extension reads the current tab's site, resource
URLs, matched blocking rules, and in-page observations to build its report.
It uses hostnames to identify listed services. It does not send these
observations to us or to a third party. It does not keep a browsing history,
account, analytics log, or remote record.

Consent and location observations exist in page memory. The selected popup
theme is stored on the device using the extension's local storage. GPC is a
preference signal sent to sites you visit. A site's response to a consent
choice follows the site's own behavior.

## Data we do not collect
Anti-Broker does not collect, store or send any of the following. "Collect" means stored or
sent off your device.

| Chrome Web Store category | Collected? | What v2 does on the device (never stored, never sent) |
|---|---|---|
| Personally identifiable information (name, address, email, age, ID number) | **No** | Nothing read |
| Health information | **No** | Nothing read |
| Financial and payment information | **No** | Nothing read |
| Authentication information (passwords, credentials, PINs) | **No** | Nothing read |
| Personal communications (emails, texts, chats) | **No** | Nothing read |
| Location (region, IP address, GPS) | **No** | Counts how many times the page calls the browser's location API. Never reads the coordinates and never looks up your IP |
| Web history | **No** | No list of visited pages is kept. The report covers only the open tab and disappears with it |
| User activity (network monitoring, clicks, mouse, scroll, keystrokes) | **No** | Reads the hostnames the open tab loaded, only when you open the popup, to match them against the tracker list. No clicks, mouse, scroll or keystrokes are recorded |
| Website content (text, images, sounds, videos, links) | **No** | Looks at cookie-banner buttons to find a reject button. Page content is not saved or sent |

## Permissions

- **`declarativeNetRequest`** applies bundled rules for tracker blocking and
  the GPC header.
- **`activeTab`** allows the popup to report matched rules and tab information
  for the tab you are viewing when you open it.
- **Host access (`<all_urls>`)** allows GPC and the consent code to run on
  eligible sites and allows their requests to be matched against bundled rules.

## Questions

Open an issue in the public project repository when the v2 release is published.
Never include private browsing records in a public issue.
