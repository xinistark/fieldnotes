/* Knowledge v18 image-led cosmos theme.
   The supplied black-hole / ring / star-wave / vortex images provide the visual system.
   This layer only adds a restrained three-depth star field; no generated planet or constellation. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(pointer: fine)");
  var isWorkspace = /workspace\.html/.test(location.pathname);
  if (isWorkspace) document.body.classList.add("cosmos-workspace");

  var area = window.innerWidth * window.innerHeight;
  var base = Math.round(Math.min(92, Math.max(38, area / 24000)));
  if (isWorkspace) base = Math.round(base * 0.45);
  if (window.innerWidth < 640) base = Math.round(base * 0.62);
  var starLayers = [
    { cls: "cosmos-stars cosmos-stars-far", n: Math.round(base * 0.58), depth: 4, scroll: 0.018 },
    { cls: "cosmos-stars cosmos-stars-mid", n: Math.round(base * 0.30), depth: 9, scroll: 0.04 },
    { cls: "cosmos-stars cosmos-stars-near", n: Math.round(base * 0.14), depth: 17, scroll: 0.075 }
  ].map(function (cfg) {
    var el = document.createElement("div");
    el.className = cfg.cls;
    el.setAttribute("aria-hidden", "true");
    var html = "";
    for (var i = 0; i < cfg.n; i++) {
      var o = (0.28 + Math.random() * 0.62).toFixed(2);
      html += '<i style="left:' + (Math.random() * 100).toFixed(2) + "%;top:" +
        (Math.random() * 100).toFixed(2) + "%;--o:" + o +
        ";--tw:" + (3 + Math.random() * 4).toFixed(2) + "s;--td:" +
        (Math.random() * 3).toFixed(2) + 's"></i>';
    }
    el.innerHTML = html;
    document.body.prepend(el);
    return { el: el, depth: cfg.depth, scroll: cfg.scroll };
  });
  window.KNOWLEDGE_COSMOS = { starLayers: starLayers.length, theme: "image-cosmos-v18" };

  document.querySelectorAll("[data-copy-email]").forEach(function (button) {
    button.addEventListener("click", async function () {
      var email = button.getAttribute("data-copy-email");
      var status = document.querySelector("[data-copy-status]");
      try {
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = "邮箱已复制：" + email;
      } catch (_) {
        if (status) status.textContent = email;
      }
    });
  });

  var mx = 0, my = 0, rafPending = false;
  function applyParallax() {
    rafPending = false;
    if (reduced.matches || document.hidden) return;
    var sy = window.scrollY || 0;
    starLayers.forEach(function (l) {
      var tx = mx * l.depth;
      var ty = my * l.depth - (sy * l.scroll) % 64;
      l.el.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0)";
    });
    document.documentElement.style.setProperty("--theme-shift-x", (mx * -12).toFixed(1) + "px");
    document.documentElement.style.setProperty("--theme-shift-y", (my * -8).toFixed(1) + "px");
  }
  function requestParallax() {
    if (!rafPending) { rafPending = true; requestAnimationFrame(applyParallax); }
  }
  if (!reduced.matches) {
    if (finePointer.matches) {
      document.addEventListener("pointermove", function (ev) {
        mx = ev.clientX / window.innerWidth - 0.5;
        my = ev.clientY / window.innerHeight - 0.5;
        requestParallax();
      }, { passive: true });
    }
    window.addEventListener("scroll", requestParallax, { passive: true });
    document.addEventListener("visibilitychange", requestParallax);
  }
})();


/* v18 offline shell; registration failures never block reading. */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  });
}
