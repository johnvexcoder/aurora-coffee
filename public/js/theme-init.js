// Runs in <head> before first paint so the page never flashes the wrong theme.
(function () {
  try {
    var saved = localStorage.getItem("aurora-theme");
    var theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
