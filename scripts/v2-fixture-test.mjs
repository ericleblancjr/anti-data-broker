// v2 fixture test. One command, exit 0 = PASS, non-zero = FAIL (decided here, not by a grader).
//   node scripts/v2-fixture-test.mjs            (CHROME_BIN = Chrome for Testing; needs network for tracker URLs)
// Serves consent fixtures on 127.0.0.1:8790, loads lite-v2 unpacked (test copy with
// declarativeNetRequestFeedback so the popup can read matched rules), then asserts:
//  A1 OneTrust-style banner: reject path clicked (refuse-all), accept never clicked
//  A2 Generic banner: "Reject all" clicked, accept never clicked
//  A3 Accept-only banner: nothing clicked, reported as "couldn't confirm a safe reject button"
//  A4 Third-party tracker (google-analytics.com) blocked by DNR
//  A6 Sign-in approval page with "Deny" inside a consent-named box: nothing clicked
//  A7 Small floating cookie-settings widget: nothing clicked
//  A8 Popup for A6/A7 pages: "No cookie banner found" (no false warning)
//  A5 Popup report for the OneTrust tab: Blocked >= 1, Watched >= 2 (geo + pricing),
//     alerts for precise location + IP lookup + pricing, banner shown as rejected
import http from "node:http";
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME_BIN || `${process.env.HOME}/tools/chrome-for-testing/158.0.8127.91/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const work = realpathSync(mkdtempSync(join(tmpdir(), "ab-v2-"))); // Chrome derives the unpacked ID from the real path
// This script deletes nothing. It leaves its temp folder (printed at the end) for
// the OS temp cleaner, and copies the extension without tools/ instead of deleting it.
const ext = join(work, "ext");
const srcRoot = join(REPO, "lite-v2");
cpSync(srcRoot, ext, { recursive: true, filter: (p) => !(p === join(srcRoot, "tools") || p.startsWith(join(srcRoot, "tools") + sep)) });
const mf = JSON.parse(readFileSync(join(ext, "manifest.json"))); mf.permissions.push("declarativeNetRequestFeedback");
writeFileSync(join(ext, "manifest.json"), JSON.stringify(mf));
const extId = [...createHash("sha256").update(ext).digest("hex").slice(0, 32)].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join("");

const clicks = Object.fromEntries([
  "onetrust", "generic", "acceptonly", "oauth", "widget", "invitation", "consent-account",
  "sourcepoint-inner", "oneTrustUnclassified", "didomi", "cookiebot", "usercentrics", "ucdone"
].map((key) => [key, []]));
const btn = (page, id, text, extra = "") => `<button id="${id}" ${extra} onclick="fetch('/click?p=${page}&b=${id}')">${text}</button>`;
const trackers = `<script src="https://www.google-analytics.com/analytics.js"></script>
<script src="https://cdn.optimizely.com/js/0.js"></script>
<script>window.addEventListener('load',()=>{fetch('https://ipinfo.io/json').catch(()=>{});try{navigator.geolocation.getCurrentPosition(()=>{},()=>{});}catch(e){}});</script>`;
const pages = {
  onetrust: `<h1>Fixture: OneTrust-style</h1>${trackers}
<div id="onetrust-banner-sdk" style="position:fixed;bottom:0;left:0;right:0;background:#eee;padding:20px;z-index:2147483645">
 We use cookies. ${btn("onetrust", "onetrust-pc-btn-handler", "Cookie preferences", "onclick=\"document.getElementById('onetrust-pc-sdk').style.display='block';fetch('/click?p=onetrust&b=prefs')\"")}
 ${btn("onetrust", "onetrust-accept-btn-handler", "Accept all cookies")}
</div>
<div id="onetrust-pc-sdk" style="display:none;position:fixed;top:20px;left:20px;background:#fff;border:1px solid;padding:20px;z-index:2147483646">
 Preferences <button class="ot-pc-refuse-all-handler" onclick="fetch('/click?p=onetrust&b=refuse-all');document.getElementById('onetrust-banner-sdk').remove();this.parentNode.remove()">Reject All</button>
 ${btn("onetrust", "allow-all", "Allow All")}
</div>`,
  generic: `<h1>Fixture: generic</h1>
<div class="cookie-consent-banner" style="position:fixed;bottom:0;left:0;right:0;background:#eee;padding:20px">
 Cookies? ${btn("generic", "accept", "Accept all")} ${btn("generic", "reject", "Reject all")}
</div>`,
  oauth: `<h1>Fixture: sign-in approval</h1>
<div class="oauth-consent-screen" style="padding:20px">
 Example App wants to read your profile and email. ${btn("oauth", "allow", "Allow")} ${btn("oauth", "deny", "Deny")}
</div>`,
  widget: `<h1>Fixture: cookie settings widget after consent</h1>
<div id="ot-sdk-btn-floating" class="cookie-settings-widget" style="position:fixed;bottom:10px;left:10px;width:44px;height:44px">${btn("widget", "open", "⚙")}</div>`,
  invitation: '<main id="privacy-settings"><h1>Invitation</h1>' +
    btn("invitation", "decline-invite", "Decline") + "</main>",
  iframeAccount: '<iframe src="/consent-account"></iframe>',
  "consent-account": "<h1>Account access</h1><footer>Read about cookies</footer>" +
    btn("consent-account", "deny", "Deny"),
  sourcepoint: '<iframe src="/sourcepoint-inner"></iframe>',
  "sourcepoint-inner": btn("sourcepoint-inner", "wrong", "Approve request", 'class="sp_choice_type_13"') +
    '<div class="message-container">' +
    btn("sourcepoint-inner", "reject", "Reject all", 'class="sp_choice_type_13"') +
    btn("sourcepoint-inner", "accept", "Accept all", 'class="sp_choice_type_11"') + "</div>",
  oneTrustUnclassified: '<div id="onetrust-pc-sdk"><label>' +
    '<input type="checkbox" checked onclick="fetch(\'/click?p=oneTrustUnclassified&b=essential\')">' +
    'Essential</label>' +
    btn("oneTrustUnclassified", "save", "Save choices", 'class="save-preference-btn-handler"') + "</div>",
  didomi: '<div id="didomi-notice">' +
    btn("didomi", "wrong", "Reject all", 'aria-label="Accept all"') +
    btn("didomi", "didomi-notice-disagree-button", "Disagree") +
    btn("didomi", "accept", "Accept all") + "</div>",
  cookiebot: '<div id="CybotCookiebotDialog">' +
    btn("cookiebot", "CybotCookiebotDialogBodyButtonDecline", "Decline", "disabled") +
    btn("cookiebot", "accept", "Allow all") + "</div>" +
    '<div id="churn"></div><script>' +
    'setTimeout(() => document.querySelector("#CybotCookiebotDialogBodyButtonDecline").disabled = false, 900);' +
    'const churn = setInterval(() => document.querySelector("#churn").append(document.createElement("span")), 100);' +
    'setTimeout(() => clearInterval(churn), 12000);</script>',
  usercentrics: '<div id="usercentrics-root"></div><script>' +
    'const shadow = document.querySelector("#usercentrics-root").attachShadow({mode:"open"});' +
    'shadow.innerHTML = ' + JSON.stringify(
      btn("usercentrics", "reject", "Deny all", 'data-testid="uc-deny-all-button" hidden') +
      btn("usercentrics", "accept", "Accept all")
    ) + ';setTimeout(() => shadow.querySelector("#reject").hidden = false, 900);</script>',
  ucdone: '<h1>Fixture: Usercentrics after consent</h1><div id="usercentrics-root"></div><script>' +
    'document.querySelector("#usercentrics-root").attachShadow({mode:"open"}).innerHTML = ' + JSON.stringify(
      btn("ucdone", "reject", "Deny all", 'data-testid="uc-deny-all-button" hidden')) + ';</script>',
  acceptonly: `<h1>Fixture: accept only</h1>
<div id="cookie-notice" class="cookie-banner" style="position:fixed;bottom:0;left:0;right:0;background:#eee;padding:20px">
 By using this site you accept cookies. ${btn("acceptonly", "accept", "Accept")} ${btn("acceptonly", "settings", "Settings")}
</div>`
};
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname === "/click") { const p = u.searchParams.get("p"); if (clicks[p]) clicks[p].push(u.searchParams.get("b")); res.end("ok"); return; }
  const k = u.pathname.slice(1);
  if (pages[k]) { res.setHeader("content-type", "text/html"); res.end(`<!doctype html><meta charset=utf-8><title>${k}</title>${pages[k]}`); return; }
  res.statusCode = 404; res.end();
}).listen(8790, "127.0.0.1");

const chrome = spawn(CHROME, [`--user-data-dir=${join(work, "prof")}`, "--no-first-run", "--no-default-browser-check",
  "--remote-debugging-port=9336", `--disable-extensions-except=${ext}`, `--load-extension=${ext}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failures = [];
const check = (name, ok, detail) => { console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`); if (!ok) failures.push(name); };

async function open(url) {
  const t = await (await fetch(`http://127.0.0.1:9336/json/new?${url}`, { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let n = 0; const pend = new Map(), ev = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } else ev.push(d); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++n; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evalv = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
  return { send, ev, evalv };
}

let code = 1;
try {
  await sleep(3000);
  const tabs = {};
  for (const k of Object.keys(pages).filter((k) => !["consent-account", "sourcepoint-inner"].includes(k))) {
    const p = await open("about:blank");
    await p.send("Network.enable");
    await p.send("Page.navigate", { url: `http://127.0.0.1:8790/${k}` });
    tabs[k] = p;
  }
  await sleep(9000);

  check("A1 OneTrust: reject path clicked", clicks.onetrust.includes("refuse-all"), `clicks=${JSON.stringify(clicks.onetrust)}`);
  check("A1 OneTrust: accept never clicked", !clicks.onetrust.some((b) => /accept|allow/.test(b)));
  check("A2 Generic: Reject all clicked", clicks.generic.includes("reject"), `clicks=${JSON.stringify(clicks.generic)}`);
  check("A2 Generic: accept never clicked", !clicks.generic.includes("accept"));
  check("A6 Sign-in approval: Deny not clicked", clicks.oauth.length === 0, `clicks=${JSON.stringify(clicks.oauth)}`);
  check("A7 Cookie widget: nothing clicked", clicks.widget.length === 0, `clicks=${JSON.stringify(clicks.widget)}`);
  check("A3 Accept-only: nothing clicked", clicks.acceptonly.length === 0, `clicks=${JSON.stringify(clicks.acceptonly)}`);

  const only = (key, id) => clicks[key].length === 1 && clicks[key][0] === id;
  check("A9 Unrelated Decline untouched", clicks.invitation.length === 0, JSON.stringify(clicks.invitation));
  check("A10 Unrelated consent-route iframe untouched", clicks["consent-account"].length === 0, JSON.stringify(clicks["consent-account"]));
  check("A11 Sourcepoint iframe: only scoped Reject clicked", only("sourcepoint-inner", "reject"), JSON.stringify(clicks["sourcepoint-inner"]));
  check("A12 OneTrust: no changes or Save without explicit reject", clicks.oneTrustUnclassified.length === 0, JSON.stringify(clicks.oneTrustUnclassified));
  check("A13 Didomi: conflicting accept label ignored", only("didomi", "didomi-notice-disagree-button"), JSON.stringify(clicks.didomi));
  check("A14 Cookiebot: delayed enablement during DOM churn", only("cookiebot", "CybotCookiebotDialogBodyButtonDecline"), JSON.stringify(clicks.cookiebot));
  check("A15 Usercentrics: delayed shadow control, only Deny clicked", only("usercentrics", "reject"), JSON.stringify(clicks.usercentrics));

  const ot = tabs.onetrust;
  const reqs = new Map(ot.ev.filter((e) => e.method === "Network.requestWillBeSent").map((e) => [e.params.requestId, e.params.request.url]));
  const blockedUrls = ot.ev.filter((e) => e.method === "Network.loadingFailed" && /BLOCKED_BY_CLIENT/.test(e.params.errorText || "")).map((e) => reqs.get(e.params.requestId) || "");
  check("A4 google-analytics.com blocked", blockedUrls.some((u) => u.includes("google-analytics.com")), `blocked=${blockedUrls.length}`);

  const pop = await open(`chrome-extension://${extId}/src/popup.html`);
  await sleep(700);
  const tid = await pop.evalv(`new Promise(r=>chrome.tabs.query({url:'http://127.0.0.1:8790/onetrust'},t=>r(t[0]&&t[0].id)))`);
  await pop.send("Page.navigate", { url: `chrome-extension://${extId}/src/popup.html?tab=${tid}` });
  await sleep(2500);
  const blocked = Number(await pop.evalv("document.getElementById('sBlocked').textContent"));
  const watched = Number(await pop.evalv("document.getElementById('sSeen').textContent"));
  const alerts = (await pop.evalv("[...document.querySelectorAll('.alert summary')].map(s=>s.textContent).join(' | ')")) || "";
  const consent = (await pop.evalv("document.getElementById('consentText').textContent")) || "";
  check("A5 popup Blocked >= 1", blocked >= 1, `blocked=${blocked}`);
  check("A5 popup Watched >= 2", watched >= 2, `watched=${watched}`);
  check("A5 alert: precise location", /exact location/.test(alerts), alerts);
  check("A5 alert: IP lookup", /from your IP/.test(alerts));
  check("A5 alert: pricing", /prices can differ/.test(alerts));
  check("A5 banner shown as rejected", /rejected/.test(consent), consent);
  const acc = await open(`chrome-extension://${extId}/src/popup.html`);
  await sleep(500);
  const tid3 = await acc.evalv(`new Promise(r=>chrome.tabs.query({url:'http://127.0.0.1:8790/acceptonly'},t=>r(t[0]&&t[0].id)))`);
  await acc.send("Page.navigate", { url: `chrome-extension://${extId}/src/popup.html?tab=${tid3}` });
  await sleep(1500);
  const c3 = (await acc.evalv("document.getElementById('consentText').textContent")) || "";
  check("A3 popup says no safe reject button", /couldn't confirm a safe reject button/.test(c3), c3);
  for (const k of ["widget", "oauth", "ucdone"]) {
    const w = await open(`chrome-extension://${extId}/src/popup.html`);
    await sleep(500);
    const id = await w.evalv(`new Promise(r=>chrome.tabs.query({url:'http://127.0.0.1:8790/${k}'},t=>r(t[0]&&t[0].id)))`);
    await w.send("Page.navigate", { url: `chrome-extension://${extId}/src/popup.html?tab=${id}` });
    await sleep(1500);
    const c = (await w.evalv("document.getElementById('consentText').textContent")) || "";
    check(`A8 popup ${k}: no false banner warning`, /No cookie banner found/.test(c), c);
  }

  if (process.env.SHOT) {
    await pop.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 900, deviceScaleFactor: 2, mobile: false });
    await pop.evalv("document.querySelectorAll('details').forEach((d,i)=>{ if(i<2) d.open=true; })");
    const s = await pop.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
    writeFileSync(process.env.SHOT, Buffer.from(s.result.data, "base64"));
  }
  code = failures.length ? 1 : 0;
} catch (e) {
  console.log("FAIL harness error:", e.message); code = 2;
} finally {
  chrome.kill(); server.close(); console.log(`temp folder left in place: ${work}`);
  console.log(code === 0 ? "RESULT: PASS" : `RESULT: FAIL (${failures.length} failed)`);
  process.exit(code);
}
