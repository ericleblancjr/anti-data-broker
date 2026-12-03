// Global Privacy Control Signal — content script
// Runs at document_start in the MAIN world, in all frames.
// Exposes navigator.globalPrivacyControl = true so pages can read the
// opt-out signal via JavaScript. The HTTP `Sec-GPC: 1` header is set
// separately by the static declarativeNetRequest ruleset (rules/gpc.json),
// which does not depend on any service-worker startup.

try {
  Object.defineProperty(navigator, "globalPrivacyControl", {
    value: true,
    enumerable: true,
    configurable: false
  });
} catch (e) {
  // Already defined (e.g. re-injection); leave the existing value in place.
}
