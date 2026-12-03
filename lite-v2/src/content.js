// Isolated world, document_start, all frames.
// 1) Consent layer: find a cookie/consent banner and choose REJECT. Never clicks
//    accept, and never hides a banner it couldn't reject (on many sites, closing
//    or ignoring the banner counts as consent).
// 2) Page report: answers the popup with what this page loaded and asked for.
(() => {
  if (window.__abContent) return;
  window.__abContent = true;
  const isTop = window === window.top;

  const state = { geoCalls: 0, consent: [] };

  // ---- messages from geo-watch.js (MAIN world) and from consent in child frames
  window.addEventListener("message", (ev) => {
    const d = ev.data;
    if (!d || typeof d !== "object" || typeof d.__ab !== "string") return;
    if (d.__ab === "geo" && ev.source === window) state.geoCalls++;
    if (d.__ab === "consent" && isTop && d.result && typeof d.result.cmp === "string") {
      state.consent.push({ cmp: String(d.result.cmp).slice(0, 40), action: String(d.result.action).slice(0, 40), frame: "iframe" });
    }
  });

  // Click only an explicitly labeled rejection control inside a consent surface.
  const REJECT = /^(reject|reject all|reject all cookies|reject cookies|reject optional cookies|reject non-essential( cookies)?|decline|decline all|decline cookies|deny|deny all|refuse|refuse all|disagree|i disagree|i do not agree|do not accept|only necessary|only essential|only necessary cookies|necessary only|essential only|necessary cookies only|essential cookies only|use necessary cookies only|continue without accepting|continue without agreeing|disagree and close)$/i;
  const AMBIGUOUS = /^(reject|decline|deny|refuse|disagree|i disagree|i do not agree|do not accept)$/i;
  const POSITIVE = /^(accept|allow|agree|approve|consent|confirm|yes)\b/i;
  const PREFERENCES = /^(cookie settings|cookie preferences|manage( cookie)? preferences|manage cookies|customize cookies|preferences|settings)$/i;
  const CONTROL = "button, [role=button], input[type=button], input[type=submit]";
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().replace(/[.!]$/, "");
  const labels = (el) => [
    el.innerText || el.textContent, el.getAttribute("aria-label"), el.value, el.title
  ].map(norm).filter(Boolean);
  const visible = (el) => {
    if (!el?.isConnected || el.closest("[hidden], [inert], [aria-hidden=true]")) return false;
    const { width, height } = el.getBoundingClientRect();
    if (width < 2 || height < 2) return false;
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const enabled = (el) => visible(el) && el.matches(CONTROL) &&
    !el.matches(":disabled, [aria-disabled=true]");
  const matchingControl = (el, pattern) => {
    if (!enabled(el)) return false;
    const names = labels(el);
    return pattern.test(names[0] || "") && !names.some((name) => POSITIVE.test(name));
  };
  const clickMatch = (el, pattern = REJECT) => {
    if (!matchingControl(el, pattern)) return false;
    el.click();
    return true;
  };
  const $ = (sel, root = document) => root?.querySelector(sel) || null;
  const $$ = (sel, root = document) => root ? [...root.querySelectorAll(sel)] : [];
  const visibleRoot = (sel) => $$(sel).find(visible) || null;
  const shadowRoot = () => $("#usercentrics-root")?.shadowRoot;
  const findReject = (root) => $$(CONTROL, root).find((el) => matchingControl(el, REJECT));

  let openedPreferences = false;
  const handlers = [
    { cmp: "OneTrust", present: () => visibleRoot("#onetrust-banner-sdk, #onetrust-pc-sdk"),
      run: () => {
        const banner = visibleRoot("#onetrust-banner-sdk");
        if (clickMatch($("#onetrust-reject-all-handler", banner))) return "rejected";
        const dialog = visibleRoot("#onetrust-pc-sdk");
        if (clickMatch(findReject(dialog))) return "rejected (preferences)";
        if (!dialog && !openedPreferences && clickMatch($("#onetrust-pc-btn-handler", banner), PREFERENCES)) {
          openedPreferences = true;
        }
        return null;
      } },
    { cmp: "Cookiebot", root: "#CybotCookiebotDialog", control: "#CybotCookiebotDialogBodyButtonDecline" },
    { cmp: "Didomi", root: "#didomi-notice, #didomi-popup" },
    { cmp: "Usercentrics", present: () => visible(shadowRoot()?.querySelector('[data-testid="uc-deny-all-button"]')),
      run: () => clickMatch($('[data-testid="uc-deny-all-button"]', shadowRoot())) ? "rejected" : null },
    { cmp: "TrustArc", root: "#truste-consent-track", control: "#truste-consent-required" },
    { cmp: "Quantcast", root: ".qc-cmp2-container" },
    { cmp: "Sourcepoint", root: ".message-container:has(.sp_choice_type_13)", control: ".sp_choice_type_13" }
  ];

  const CONTAINER = /cookie|consent|gdpr|cmp/i;
  const COOKIE_TEXT = /\bcookies?\b|\btracking\b|\btrackers\b/i;
  function genericBanner() {
    for (const root of $$("[role=dialog], dialog, [id], [class]")) {
      const sig = [root.id, root.getAttribute("class"), root.getAttribute("aria-label")].join(" ");
      if (!CONTAINER.test(sig) || !visible(root)) continue;
      const style = getComputedStyle(root);
      if (style.position !== "fixed" && style.position !== "sticky" && !root.matches("[role=dialog], dialog[open]")) continue;
      if (!COOKIE_TEXT.test((root.innerText || "").slice(0, 3000))) continue;
      const controls = $$(CONTROL, root).filter(enabled);
      const reject = controls.find((el) => matchingControl(el, REJECT) && !AMBIGUOUS.test(labels(el)[0]));
      if (reject) return { reject };
      const rect = root.getBoundingClientRect();
      if (rect.width * rect.height >= 20000 && norm(root.innerText).length >= 40 && controls.length) return {};
    }
    return null;
  }

  let done = false;
  function reportConsent(cmp, action) {
    const result = { cmp, action: action || "banner found, no safe reject button (left alone)" };
    if (isTop) {
      if (!state.consent.some((c) => c.cmp === result.cmp && c.action === result.action)) state.consent.push(result);
    } else if (action) {
      window.top.postMessage({ __ab: "consent", result }, "*");
    }
  }

  function attempt() {
    for (const handler of handlers) {
      const root = handler.root ? visibleRoot(handler.root) : null;
      if (!root && !handler.present?.()) continue;
      const action = handler.run ? handler.run() :
        (clickMatch(handler.control ? $(handler.control, root) : findReject(root)) ? "rejected" : null);
      reportConsent(handler.cmp, action);
      return Boolean(action);
    }
    const banner = genericBanner();
    if (!banner) return false;
    const action = clickMatch(banner.reject) ? "rejected" : null;
    reportConsent("Generic banner", action);
    return Boolean(action);
  }

  function startConsent() {
    let timer;
    let observedShadow;
    const options = {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ["style", "class", "hidden", "inert", "disabled", "aria-disabled", "aria-hidden", "aria-label"]
    };
    const observer = new MutationObserver(() => {
      if (!timer) timer = setTimeout(scan, 300);
    });
    function scan() {
      timer = undefined;
      const shadow = shadowRoot();
      if (shadow && shadow !== observedShadow) {
        observer.observe(shadow, options);
        observedShadow = shadow;
      }
      done = attempt();
      if (done) observer.disconnect();
    }
    observer.observe(document.documentElement, options);
    const deadline = setTimeout(() => {
      clearTimeout(timer);
      observer.disconnect();
    }, 15000);
    scan();
    if (done) clearTimeout(deadline);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startConsent, { once: true });
  else startConsent();

  // ---- page report for the popup (top frame only; popup sends with frameId 0)
  if (isTop && typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
      if (!msg || msg.type !== "ab-report") return;
      const hosts = new Set();
      try { performance.getEntriesByType("resource").forEach((e) => { try { hosts.add(new URL(e.name).hostname); } catch (x) {} }); } catch (e) {}
      $$("script[src], iframe[src], img[src]").forEach((el) => { try { hosts.add(new URL(el.src, location.href).hostname); } catch (x) {} });
      reply({ host: location.hostname, hosts: [...hosts].slice(0, 500), geoCalls: state.geoCalls, consent: state.consent });
    });
  }
})();
