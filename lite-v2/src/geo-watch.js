// MAIN world, document_start. Reports (does not block) calls to the precise
// location API so the popup can explain them. Chrome still shows its own prompt.
(() => {
  const g = navigator.geolocation;
  if (!g || g.__abWrapped) return;
  const wrap = (name) => {
    const orig = g[name];
    if (typeof orig !== "function") return;
    g[name] = function (...args) {
      try { window.postMessage({ __ab: "geo", api: name }, "*"); } catch (e) {}
      return orig.apply(this, args);
    };
  };
  wrap("getCurrentPosition");
  wrap("watchPosition");
  try { Object.defineProperty(g, "__abWrapped", { value: true }); } catch (e) {}
})();
