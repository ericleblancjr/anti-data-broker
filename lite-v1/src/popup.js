(function () {
  var root = document.documentElement;
  var btn = document.getElementById("themeToggle");
  function prefersDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function current() {
    var t = root.getAttribute("data-theme");
    if (t === "dark" || t === "light") return t;
    return prefersDark() ? "dark" : "light";
  }
  function apply(theme) {
    root.setAttribute("data-theme", theme);
    btn.textContent = theme === "dark" ? "☀️" : "🌙";
    try { localStorage.setItem("gpc-theme", theme); } catch (e) {}
  }
  // init from stored choice, else follow system
  try {
    var saved = localStorage.getItem("gpc-theme");
    if (saved === "dark" || saved === "light") apply(saved);
    else btn.textContent = prefersDark() ? "☀️" : "🌙";
  } catch (e) {}
  btn.addEventListener("click", function () {
    apply(current() === "dark" ? "light" : "dark");
  });
})();
