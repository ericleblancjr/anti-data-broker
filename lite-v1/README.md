# Global Privacy Control Signal

> **Preview.** A small, open-source Chrome (Manifest V3) extension that sends
> **Global Privacy Control (GPC)** signals to websites.

GPC tells websites you want to opt out of the sale or sharing of your personal data.

In Chrome for Testing, both the `Sec-GPC` header and the JavaScript signal passed on subsequent top-level navigation in five of five test profiles. The initial request lacked the header in all five fresh-profile launches. After a browser restart with the extension already installed (3 of 3 runs), the first page's own request lacked the header, while its other requests and the JavaScript signal passed; the next navigation passed every check.

- **No tracking. No accounts. No data collection.** The extension makes no network
  requests of its own and has no backend. See [PRIVACY.md](PRIVACY.md).
- Sets `Sec-GPC: 1` on outgoing requests via a static `declarativeNetRequest` rule.
- Sets `navigator.globalPrivacyControl = true` so pages can read the signal.

## What is GPC?

[Global Privacy Control](https://globalprivacycontrol.org/) is a standard signal that
tells websites you want to opt out of the sale or sharing of your personal data. In
some U.S. states (e.g. California under the CCPA) businesses are legally required to
honor it.

## Install (developer / preview)

1. Download or clone this folder.
2. Open `chrome://extensions`, enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. See [Verification status](#verification-status) for what has been measured so far.

A packaged Chrome Web Store listing is planned.

## Files

- [manifest.json](manifest.json) — Manifest V3 config (`declarativeNetRequest` + `<all_urls>` only)
- [rules/gpc.json](rules/gpc.json) — Static DNR ruleset attaching `Sec-GPC: 1` across all resource types
- [src/gpc.js](src/gpc.js) — Content script exposing `navigator.globalPrivacyControl = true` (MAIN world, `document_start`, all frames)

## Verification status

> **Preview / experimental.** Some startup-time behavior is still under verification
> (see below). Claims here are limited to what has been measured.

Tested with Chrome for Testing 158.0.8127.91 across five fresh profiles, with five
negative-control profiles (extension disabled) that correctly showed no signal.

**Verified passing (5/5 profiles):** `Sec-GPC: 1` on `sub_frame`, `stylesheet`,
`script`, `image`, and fetch/XHR requests, and `navigator.globalPrivacyControl === true`
inside a same-origin iframe.

**Verified passing (5/5 profiles), later navigation:** after the first page in a
browser session, top-level navigation sends `Sec-GPC: 1`, and
`navigator.globalPrivacyControl === true` is visible at the first inline script, at
load, and in blank frames.

**Installed restart (3/3 runs):** the extension stayed installed and enabled. On the
first page after restart, 8 of 9 checks passed: subresource, iframe and fetch requests
carried `Sec-GPC: 1` and `navigator.globalPrivacyControl` was `true` in the top page,
iframe and blank frame. Only that page's own document request lacked the header. The
next navigation passed all 9 checks. Details: [TEST_RESULTS.md](TEST_RESULTS.md).

**Known issue:** the first document request after the browser starts can be sent before
the extension's header rule is active (fresh launch 0/5, installed restart 0/3 for that
one request). This build has **no background service worker**, so a service-worker
startup race is not the cause. Claims here track the measurements.

## License and why Apache-2.0

Released under the **Apache License 2.0** — see [LICENSE](LICENSE) and [NOTICE](NOTICE).

**We support the open-source movement.** This extension is public, forkable, and fully
auditable on purpose: the only way to trust a "collects nothing" privacy claim is to be
able to read every line. That openness exists because of the free-software movement
Richard Stallman started with GNU and the open development model the Linux kernel made
mainstream.

**Why the GPL-vs-permissive debate doesn't really bind us here.** The famous Stallman
(copyleft/GPL) vs. pragmatic-kernel (GPLv2) framing is about keeping a large, valuable
codebase from being captured into proprietary products. That calculus doesn't apply to a
tool like this:

- **Single purpose, tiny surface.** The value is adoption and auditability, not guarding
  a big codebase. We *want* the Global Privacy Control signal reused as widely as
  possible — including in closed-source forks, other browsers, or larger products. A
  copyleft license would discourage exactly that reuse.
- **GPC is an open standard, not our IP.** We're implementing a public specification, so
  there's nothing proprietary to protect with copyleft.
- **No copyleft dependencies.** Nothing in the code pulls us into GPL obligations.
- **Apache-2.0 adds an explicit patent grant**, which is reassuring for a privacy tool
  that lots of people and organizations might embed.

So: permissive license, open-source ethos. Take it, fork it, ship it — just keep the
[NOTICE](NOTICE) attribution.
