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

  // ---- consent layer
  const REJECT = /^(reject|reject all|reject all cookies|reject cookies|reject optional cookies|reject non-essential( cookies)?|decline|decline all|decline cookies|deny|deny all|refuse|refuse all|disagree|i disagree|i do not agree|do not accept|only necessary|only essential|only necessary cookies|necessary only|essential only|necessary cookies only|essential cookies only|use necessary cookies only|allow necessary only|continue without accepting|continue without agreeing|disagree and close)$/i;
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().replace(/[.!]$/, "");
  const label = (el) => norm(el.innerText || el.textContent || el.getAttribute("aria-label") || el.getAttribute("title") || el.value);
  const isReject = (el) => REJECT.test(label(el));
  const visible = (el) => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = getComputedStyle(el);
    return s.visibility !== "hidden" && s.display !== "none" && s.opacity !== "0";
  };
  const $ = (sel, root = document) => { try { return root.querySelector(sel); } catch (e) { return null; } };
  const $$ = (sel, root = document) => { try { return [...root.querySelectorAll(sel)]; } catch (e) { return []; } };
  const wait = (fn, ms = 3000) => new Promise((res) => {
    const t0 = Date.now();
    const tick = () => { const v = fn(); if (v || Date.now() - t0 > ms) return res(v || null); setTimeout(tick, 150); };
    tick();
  });
  const click = (el) => { el.click(); return true; };

  const handlers = [
    { cmp: "OneTrust", present: () => visible($("#onetrust-banner-sdk")) || visible($("#onetrust-pc-sdk")),
      run: async () => {
        const direct = $("#onetrust-reject-all-handler");
        if (visible(direct)) { click(direct); return "rejected"; }
        const prefs = $("#onetrust-pc-btn-handler");
        if (visible(prefs)) click(prefs);
        const refuse = await wait(() => $$(".ot-pc-refuse-all-handler, #onetrust-pc-sdk button").find((b) => visible(b) && (b.classList.contains("ot-pc-refuse-all-handler") || isReject(b))));
        if (refuse) { click(refuse); return "rejected (preferences)"; }
        const pc = $("#onetrust-pc-sdk");
        if (pc && visible(pc)) {
          $$("input[type=checkbox]:checked:not(:disabled)", pc).forEach((c) => c.click());
          const save = $(".save-preference-btn-handler", pc);
          if (visible(save)) { click(save); return "saved necessary-only"; }
        }
        return null;
      } },
    { cmp: "Cookiebot", present: () => visible($("#CybotCookiebotDialog")),
      run: async () => { const b = $("#CybotCookiebotDialogBodyButtonDecline"); return visible(b) && click(b) ? "rejected" : null; } },
    { cmp: "Didomi", present: () => visible($("#didomi-notice")) || visible($("#didomi-popup")),
      run: async () => { const b = $("#didomi-notice-disagree-button") || $$("#didomi-popup button").find(isReject); return visible(b) && click(b) ? "rejected" : null; } },
    { cmp: "Usercentrics", present: () => !!$("#usercentrics-root")?.shadowRoot,
      run: async () => { const b = $('[data-testid="uc-deny-all-button"]', $("#usercentrics-root").shadowRoot); return visible(b) && click(b) ? "rejected" : null; } },
    { cmp: "TrustArc", present: () => visible($("#truste-consent-track")) || visible($("#truste-consent-required")),
      run: async () => { const b = $("#truste-consent-required"); return visible(b) && click(b) ? "rejected" : null; } },
    { cmp: "Quantcast", present: () => visible($(".qc-cmp2-container")),
      run: async () => { const b = $$(".qc-cmp2-container button").find((x) => visible(x) && isReject(x)); return b && click(b) ? "rejected" : null; } },
    { cmp: "Sourcepoint", present: () => /privacy-mgmt\.com|sourcepoint/i.test(location.hostname) || !!$(".message-container .sp_choice_type_13"),
      run: async () => { const b = $(".sp_choice_type_13") || $$("button[title]").find((x) => REJECT.test(norm(x.title))); return visible(b) && click(b) ? "rejected" : null; } },
    { cmp: "Generic banner", present: () => !!genericCandidate() || !!bannerEl(), run: async () => { const b = genericCandidate(); return b && click(b) ? "rejected" : null; } }
  ];

  const CONSENT_FRAME = /consent|cookie|cmp|gdpr|trustarc|sourcepoint|privacy-mgmt/i;
  const CONTAINER = /cookie|consent|gdpr|cmp/i;
  // The container must also talk about cookies/tracking. This keeps us off sign-in
  // approval screens ("Deny" access) and other pages with consent-like class names.
  const COOKIE_TEXT = /cookie|tracking|tracker|advertis|our partners|personal data/i;
  const talksCookies = (n) => COOKIE_TEXT.test((n.innerText || n.textContent || "").slice(0, 3000));
  function genericCandidate() {
    const els = $$("button, a[role=button], [role=button], input[type=button], input[type=submit]").filter((b) => visible(b) && isReject(b));
    for (const b of els) {
      if (!isTop && CONSENT_FRAME.test(location.hostname + location.pathname) && talksCookies(document.body || document.documentElement)) return b;
      let n = b, depth = 0;
      while (n && depth < 8) {
        const sig = (n.id || "") + " " + (typeof n.className === "string" ? n.className : "") + " " + (n.getAttribute?.("aria-label") || "");
        if (CONTAINER.test(sig) && talksCookies(n)) return b;
        n = n.parentElement; depth++;
      }
    }
    return null;
  }

  // A visible cookie/consent container that has at least one button. Used to report
  // banners we can't reject, so the popup can warn instead of saying "no banner".
  function bannerEl() {
    return $$("[id], [class]").find((n) => {
      const sig = (n.id || "") + " " + (typeof n.className === "string" ? n.className : "");
      if (!/cookie|consent|gdpr/i.test(sig) || !visible(n)) return false;
      const pos = getComputedStyle(n).position;
      if (pos !== "fixed" && pos !== "sticky") return false;
      const r = n.getBoundingClientRect();
      if (r.width * r.height < 20000 || norm(n.innerText).length < 40) return false; // revisit icons are small
      return talksCookies(n) && !!n.querySelector("button, [role=button], a");
    }) || null;
  }

  let done = false, busy = false;
  const tries = {};
  async function attempt() {
    if (done || busy) return;
    busy = true;
    try {
      for (const h of handlers) {
        let present = false;
        try { present = h.present(); } catch (e) {}
        if (!present) continue;
        tries[h.cmp] = (tries[h.cmp] || 0) + 1;
        if (tries[h.cmp] > 3) continue; // don't keep re-clicking a banner we can't reject
        let action = null;
        try { action = await h.run(); } catch (e) {}
        const result = { cmp: h.cmp, action: action || "banner found, no reject option (left alone)" };
        if (action) done = true;
        if (isTop) {
          if (!state.consent.some((c) => c.cmp === result.cmp && c.action === result.action)) state.consent.push(result);
        } else if (action) {
          try { window.top.postMessage({ __ab: "consent", result }, "*"); } catch (e) {}
        }
        if (action) break;
      }
    } finally { busy = false; }
  }

  function startConsent() {
    attempt();
    let timer = null;
    const obs = new MutationObserver(() => {
      if (done) return obs.disconnect();
      clearTimeout(timer); timer = setTimeout(attempt, 300);
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => obs.disconnect(), 15000); // banners appear early; stop watching after 15 s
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
