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

Review the dashboard answers against [PRIVACY.md](PRIVACY.md) before
submission. The popup processes current tab and resource information on the
device. Consent actions and location API counts are held for the lifetime of
the page, and the theme preference is retained locally. The extension has
no accounts, backend, or analytics that receive browsing observations.
Use the published v2 privacy policy URL in the submission.
