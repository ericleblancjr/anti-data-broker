import http from "node:http";

/**
 * Localhost header-echo test for Global Privacy Control (GPC).
 *
 * Serves one test page that loads a stylesheet, script, image, fetch, a same-origin
 * iframe and an about:blank iframe. Records the Sec-GPC request header for each
 * request type and navigator.globalPrivacyControl in each frame, then decides
 * PASS or FAIL by itself and exits:
 *   exit 0 = PASS (every check saw Sec-GPC: 1 / navigator.globalPrivacyControl === true)
 *   exit 1 = FAIL (at least one check missing or wrong)
 *   exit 2 = FAIL (timed out before the page reported; fails closed)
 *
 * Usage:
 *   node scripts/echo-server.mjs            # then open http://127.0.0.1:8787/ in a
 *                                           # Chrome profile with the extension loaded
 *   PORT=8787 TIMEOUT_MS=120000 node scripts/echo-server.mjs
 */
const PORT = Number(process.env.PORT || 8787);
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS || 120000);

const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

const HEADER_CHECKS = ["main_frame", "sub_frame", "stylesheet", "script", "image", "xmlhttprequest"];
const NAVIGATOR_CHECKS = ["top", "iframe", "aboutBlank"];

const observed = { headers: {}, navigatorGpc: {} };

// Listener is registered in <head>, before any subresource or iframe can load,
// so the iframe's message cannot arrive before anyone is listening.
const TEST_PAGE = `<!doctype html>
<html>
<head>
<script>
  const iframeGpc = new Promise((resolve) => {
    window.addEventListener("message", (ev) => {
      if (ev.data && ev.data.type === "iframe-gpc") resolve(ev.data.value);
    });
  });
  window.addEventListener("load", async () => {
    const results = { top: navigator.globalPrivacyControl, iframe: null, aboutBlank: null };
    try {
      results.aboutBlank = document.getElementById("blankFrame").contentWindow.navigator.globalPrivacyControl;
    } catch (e) {
      results.aboutBlank = "error: " + String(e);
    }
    results.iframe = await Promise.race([
      iframeGpc,
      new Promise((r) => setTimeout(() => r("no message from iframe"), 5000))
    ]);
    await fetch("/api/check");
    const resp = await fetch("/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(results)
    });
    document.getElementById("out").textContent = await resp.text();
  });
</script>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<h1>GPC Echo Test</h1>
<pre id="out">Running...</pre>
<img src="/pixel.png" width="1" height="1" alt="">
<iframe src="/iframe.html"></iframe>
<iframe id="blankFrame" src="about:blank"></iframe>
<script src="/test.js"></script>
</body>
</html>`;

const IFRAME_PAGE = `<!doctype html>
<html><body>
<script>
  parent.postMessage({ type: "iframe-gpc", value: navigator.globalPrivacyControl }, "*");
</script>
</body></html>`;

function evaluate() {
  const failures = [];
  for (const type of HEADER_CHECKS) {
    const v = observed.headers[type];
    if (v !== "1") failures.push(`header ${type}: expected "1", got ${JSON.stringify(v ?? null)}`);
  }
  for (const frame of NAVIGATOR_CHECKS) {
    const v = observed.navigatorGpc[frame];
    if (v !== true) failures.push(`navigator.globalPrivacyControl ${frame}: expected true, got ${JSON.stringify(v ?? null)}`);
  }
  return failures;
}

function finish(code, lines) {
  console.log(lines.join("\n"));
  server.close();
  process.exit(code);
}

const server = http.createServer((req, res) => {
  const secGpc = req.headers["sec-gpc"] ?? null;
  const send = (type, body) => {
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(body);
  };

  switch (req.url) {
    case "/":
      observed.headers.main_frame = secGpc;
      return send("text/html", TEST_PAGE);
    case "/iframe.html":
      observed.headers.sub_frame = secGpc;
      return send("text/html", IFRAME_PAGE);
    case "/test.js":
      observed.headers.script = secGpc;
      return send("application/javascript", "window.__testJsLoaded = true;");
    case "/style.css":
      observed.headers.stylesheet = secGpc;
      return send("text/css", "body { font-family: sans-serif; }");
    case "/pixel.png":
      observed.headers.image = secGpc;
      return send("image/png", PNG_1X1);
    case "/api/check":
      observed.headers.xmlhttprequest = secGpc;
      return send("application/json", JSON.stringify({ ok: true }));
  }

  if (req.url === "/report" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        observed.navigatorGpc = JSON.parse(body);
      } catch {
        observed.navigatorGpc = { parseError: body };
      }
      const failures = evaluate();
      const summary = JSON.stringify(observed, null, 2);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(summary);
      finish(failures.length ? 1 : 0, [
        "[GPC Echo Result]",
        summary,
        failures.length ? `FAIL (${failures.length}):\n- ${failures.join("\n- ")}` : "PASS: all checks saw GPC"
      ]);
    });
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

setTimeout(() => {
  finish(2, ["[GPC Echo Result]", JSON.stringify(observed, null, 2), `FAIL: timed out after ${TIMEOUT_MS} ms with no report from the page`]);
}, TIMEOUT_MS).unref();

server.listen(PORT, "127.0.0.1", () => {
  console.log(`GPC header-echo server listening at http://127.0.0.1:${PORT}/ (timeout ${TIMEOUT_MS} ms)`);
});
