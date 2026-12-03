# Test results — Global Privacy Control Signal 1.0.0

Browser: Chrome for Testing 158.0.8127.91, macOS arm64. Test page: local echo server that
records the `Sec-GPC` header per request type and `navigator.globalPrivacyControl` per
frame, then decides PASS/FAIL itself (9 checks: main_frame, sub_frame, stylesheet,
script, image, fetch headers; top, iframe, about:blank JS signal).

## Fresh launch (Codex, 2026-12-03, 5 enabled profiles + 5 disabled controls)
| Case | Result |
|---|---|
| First top-level request after launch | `Sec-GPC` absent 5/5 |
| Later top-level navigation, same session | header + JS signal PASS 5/5 |
| Controls (extension disabled) | no GPC 5/5 (correct) |

## Installed restart (Claude, 2026-12-03, release zip sha256 22eaa43d…b1da)
Installed with the real **Load unpacked** UI (Developer mode on), then Chrome was quit and
relaunched on the same profile 3 times.

| Restart | Still installed | First page after restart | Next navigation |
|---|---|---|---|
| 1 | yes (unpacked, no disable reasons) | 8/9 — only main_frame header missing | 9/9 PASS |
| 2 | yes | 8/9 — only main_frame header missing | 9/9 PASS |
| 3 | yes | 8/9 — only main_frame header missing | 9/9 PASS |

## Harness notes
- Installs done by CDP `Extensions.loadUnpacked` or `--load-extension` are not kept
  across a relaunch on CfT 158, so they can't measure restart. Those runs were discarded.
- With Developer mode off, Chrome removes an unpacked extension at restart. This
  affects side-loaded testing only, not Chrome Web Store installs.
- Web Store install + restart has not been measured yet; to do after store approval.

## 1.0.1 (2026-12-03)
Popup theme toggle fixed: the script moved out of popup.html into `src/popup.js`, because Chrome blocks inline scripts in extension pages. GPC code and rules are unchanged, so the results above still apply.
