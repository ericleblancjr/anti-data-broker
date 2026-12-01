// Content script (runs at document_start)
// - Exposes navigator.globalPrivacyControl = true
// - Detects PII collection forms on the page

try {
  Object.defineProperty(navigator, "globalPrivacyControl", {
    value: true,
    enumerable: true,
    configurable: false
  });
} catch (e) {
  // Ignore if already defined
}
