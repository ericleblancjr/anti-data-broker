# Anti-Broker v2 Chrome Web Store draft

Status: unreleased preview. Verify the production popup and store build before
submission. This is separate from the GPC-only Lite v1.0.1 listing.

## Summary

Send Global Privacy Control, block listed trackers, and see privacy activity
on the page you have open.

## Description

Anti-Broker helps you send your privacy preference and understand the trackers
and consent prompts you encounter. It blocks requests to listed third-party
tracker domains and attempts to reject supported cookie banners with a clearly
labeled rejection control. Review other prompts yourself when the extension
cannot identify a safe choice.

The popup shows listed resources and alerts when a page requests precise
location or references a known IP location or pricing service. These alerts
do not confirm that a site obtained your location or personalized your price.
The first top-level request after launching Chrome can miss the GPC header.
Coverage after restart must be verified for the store package.

## Single purpose

Help people manage and understand tracking and consent while browsing.

## Permission explanations

- `declarativeNetRequest` applies bundled rules that send the GPC header and
  block listed third-party tracker requests.
- `activeTab` lets the user open the popup and inspect the current tab's
  report, including matched blocking rules.
- `<all_urls>` lets the consent and GPC scripts operate across eligible sites
  and lets Chrome apply the request rules to those sites.

## Privacy disclosures for review

**Dashboard answer: "What user data do you plan to collect from users now or in the future?" Leave every box unchecked.**
Anti-Broker collects none of the nine categories. "Collect" here means stored or sent off the device.
Some features look at the open page in memory to work. That is listed so reviewers can check it:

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

Future features must keep this table true. If a feature would change any row (for example, the
parked link detector hashing a typed email on the device), update this table and PRIVACY.md before it ships.


Review the dashboard answers against [PRIVACY.md](PRIVACY.md) before
submission. The popup processes current tab and resource information on the
device. Consent actions and location API counts are held for the lifetime of
the page, and the theme preference is retained locally. The extension has
no accounts, backend, or analytics that receive browsing observations.
Use the published v2 privacy policy URL in the submission.

## Package and assets (prepared 2026-12-04)

- The Store's short summary comes from the manifest `description`:
  "Preview: blocks known trackers, rejects cookie banners when there's a clear reject button, sends GPC, explains each page."
- Screenshot 1280×800: `../lite-v2-store/screenshot-1280x800.png` (real popup from the fixture run, labeled as a demo page).
- Icon 128×128: `icons/icon128.png`.
- Category: Privacy & Security. Data usage: leave all 9 categories unchecked (see the table above).
- Permission justifications: use the "Permission explanations" section above. Expect the same
  "Broad Host Permissions" in-depth review warning as v1.
- Submit v2 only after Lite v1 is approved, as an update or a separate item (owner decides).
