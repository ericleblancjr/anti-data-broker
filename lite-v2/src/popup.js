/* Anti-Broker popup: blocker summary, alerts, explanations, trivia.
 * Reads only the active tab, only while the popup is open (activeTab).
 * Nothing is stored or sent anywhere. */
(function () {
  "use strict";
  var D = window.AB_DATA;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  // ---- theme toggle (same behavior as v1)
  var root = document.documentElement, btn = $("themeToggle");
  var prefersDark = function () { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches; };
  var current = function () { var t = root.getAttribute("data-theme"); return t === "dark" || t === "light" ? t : (prefersDark() ? "dark" : "light"); };
  var apply = function (t) { root.setAttribute("data-theme", t); btn.textContent = t === "dark" ? "☀️" : "🌙"; try { localStorage.setItem("ab-theme", t); } catch (e) {} };
  try { var saved = localStorage.getItem("ab-theme"); if (saved === "dark" || saved === "light") apply(saved); else btn.textContent = prefersDark() ? "☀️" : "🌙"; }
  catch (e) { btn.textContent = prefersDark() ? "☀️" : "🌙"; }
  btn.addEventListener("click", function () { apply(current() === "dark" ? "light" : "dark"); });

  // ---- trivia
  var ti = Math.floor(Math.random() * D.trivia.length);
  function showTrivia() { var t = D.trivia[ti % D.trivia.length]; $("tQ").textContent = t.fact; $("tH").textContent = t.history; $("tA").textContent = t.analogy; }
  $("tNext").addEventListener("click", function () { ti++; showTrivia(); });
  showTrivia();

  // ---- helpers
  function matchTracker(host) {
    for (var i = 0; i < D.trackers.length; i++) {
      var d = D.trackers[i][0];
      if (host === d || host.slice(-(d.length + 1)) === "." + d) return i;
    }
    return -1;
  }
  function addAlert(key, extraKey) {
    var a = D.alerts[key], box = el("details", "card alert"), s = el("summary", null, a.title);
    box.appendChild(s); box.appendChild(el("p", null, a.body));
    if (extraKey) { var x = D.alerts[extraKey]; var p = el("p"); var b = el("b", null, x.title + ". "); p.appendChild(b); p.appendChild(document.createTextNode(x.body)); box.appendChild(p); }
    $("alerts").appendChild(box);
  }

  function render(blockedIdx, report) {
    var byCat = {}; // cat -> { blocked: Set(company), seen: Set(company) }
    function add(i, kind) {
      var t = D.trackers[i], cat = t[2];
      byCat[cat] = byCat[cat] || { blocked: new Set(), seen: new Set() };
      byCat[cat][kind].add(t[1]);
    }
    blockedIdx.forEach(function (i) { add(i, "blocked"); });
    var seenCount = 0;
    if (report && report.hosts) {
      var seenDomains = new Set();
      report.hosts.forEach(function (h) {
        var i = matchTracker(h);
        if (i < 0 || seenDomains.has(i)) return;
        seenDomains.add(i);
        if (!D.categories[D.trackers[i][2]].block) { add(i, "seen"); seenCount++; }
      });
    }
    var blockedCompanies = 0;
    Object.keys(byCat).forEach(function (c) { blockedCompanies += byCat[c].blocked.size; });
    $("sBlocked").textContent = String(blockedCompanies);
    $("sSeen").textContent = String(seenCount);

    // categories list, ordered as defined in data.js
    var cats = $("cats"); cats.textContent = "";
    var order = Object.keys(D.categories).filter(function (c) { return byCat[c]; });
    if (!order.length) cats.appendChild(el("p", "empty", "No known trackers or data brokers seen on this page yet."));
    order.forEach(function (c) {
      var info = D.categories[c], g = byCat[c];
      var det = el("details", "cat"), sum = el("summary");
      sum.appendChild(el("span", "name", info.label));
      if (g.blocked.size) sum.appendChild(el("span", "pill blocked", "Blocked " + g.blocked.size));
      if (g.seen.size) sum.appendChild(el("span", "pill seen", "Watched " + g.seen.size));
      det.appendChild(sum);
      det.appendChild(el("p", "cos", Array.from(new Set(Array.from(g.blocked).concat(Array.from(g.seen)))).join(" · ")));
      var ex = el("div", "explain");
      [["How they get your data", info.gathered], ["What it's used for", info.used], ["Security risk", info.risk]].forEach(function (r) {
        var d = el("div"); d.appendChild(el("b", null, r[0])); d.appendChild(document.createTextNode(r[1])); ex.appendChild(d);
      });
      det.appendChild(ex);
      cats.appendChild(det);
    });

    // alerts
    if (report) {
      var ipSeen = byCat.geo && byCat.geo.seen.size, pricingSeen = byCat.pricing && byCat.pricing.seen.size;
      if (report.geoCalls > 0) addAlert("precise");
      if (ipSeen) addAlert("ip", pricingSeen ? null : "pricing");
      if (pricingSeen) addAlert("pricing");
    }

    // consent
    var dot = $("consentDot"), txt = $("consentText"), sb = $("sBanner");
    if (!report) { txt.textContent = "Reload this page to see its full report."; sb.textContent = "–"; return; }
    var c = (report.consent || []);
    var win = c.filter(function (x) { return /^rejected|saved necessary/.test(x.action); })[0];
    if (win) { dot.className = "dot ok"; sb.textContent = "✓"; txt.textContent = "Cookie banner (" + win.cmp + "): " + win.action + ". We never click Accept."; }
    else if (c.length) { dot.className = "dot warn"; sb.textContent = "!"; txt.textContent = "Found a cookie banner (" + c[0].cmp + ") but couldn't confirm a safe reject button, so we left it alone. Closing it can count as consent."; }
    else { dot.className = "dot"; sb.textContent = "–"; txt.textContent = "No cookie banner found on this page."; }
  }

  // ---- load data for the active tab
  if (typeof chrome === "undefined" || !chrome.tabs) { render([], null); return; }
  // ?tab=<id> lets the test harness render the report for a specific tab.
  var forced = Number(new URLSearchParams(location.search).get("tab")) || 0;
  var pick = function (cb) { if (forced) chrome.tabs.get(forced, function (t) { cb(chrome.runtime.lastError ? [] : [t]); }); else chrome.tabs.query({ active: true, currentWindow: true }, cb); };
  pick(function (tabs) {
    var tab = tabs && tabs[0];
    if (!tab) { render([], null); return; }
    try { $("site").textContent = new URL(tab.url).hostname || "This page"; } catch (e) {}
    var blocked = [];
    var finish = function (report) { render(blocked, report); };
    var getReport = function () {
      chrome.tabs.sendMessage(tab.id, { type: "ab-report" }, { frameId: 0 }, function (r) {
        if (chrome.runtime.lastError) { finish(null); return; }
        finish(r || null);
      });
    };
    try {
      chrome.declarativeNetRequest.getMatchedRules({ tabId: tab.id }, function (res) {
        if (!chrome.runtime.lastError && res && res.rulesMatchedInfo) {
          var seen = new Set();
          res.rulesMatchedInfo.forEach(function (m) {
            if (m.rule.rulesetId !== "block_trackers") return;
            var i = m.rule.ruleId - 1;
            if (D.trackers[i] && !seen.has(i)) { seen.add(i); blocked.push(i); }
          });
        }
        getReport();
      });
    } catch (e) { getReport(); }
  });
})();
