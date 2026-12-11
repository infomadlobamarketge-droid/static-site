/* Soft page transitions: fade out, then open the next page, then fade it in. */
(function () {
  var root = document.documentElement;
  var body = document.body;
  if (!body) return;

  var leaving = false;
  var DELAY = 180;

  /* The head hides the page until the stylesheet is ready, so no raw HTML shows. */
  function reveal() {
    if (!root.classList.contains("no-fouc")) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.remove("no-fouc");
      });
    });
  }

  function reset() {
    leaving = false;
    body.classList.remove("is-leaving");
    reveal();
  }

  reveal();

  document.addEventListener("click", function (e) {
    if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return;

    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;

    e.preventDefault();
    leaving = true;
    body.classList.add("is-leaving");
    setTimeout(function () { location.href = url.href; }, DELAY);
  });

  window.addEventListener("load", reveal);
  window.addEventListener("pageshow", reset);
  window.addEventListener("pagehide", reset);
})();
