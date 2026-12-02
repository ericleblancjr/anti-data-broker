// Content script (runs at document_start in MAIN world)
// - Exposes navigator.globalPrivacyControl = true

try {
  Object.defineProperty(navigator, "globalPrivacyControl", {
    value: true,
    enumerable: true,
    configurable: false
  });
} catch (e) {
  // Ignore if already defined
}
