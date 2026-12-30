/* Knowledge v22 · lightweight lab interactions.
   No particle canvas, no cursor trail, no scroll repaint loop. */
(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const desktop = matchMedia("(min-width: 821px)");





  document.querySelectorAll("[data-copy-email]").forEach(button => {
    button.addEventListener("click", async () => {
      const email = button.dataset.copyEmail;
      const status = document.querySelector("[data-copy-status]");
      try {
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = "邮箱已复制：" + email;
      } catch (_) {
        if (status) status.textContent = "复制失败，请手动复制：" + email;
      }
    });
  });

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}), { once: true });
  }
})();


/* Hide the site loader after load, with a short minimum display. */
(() => {
  const loader = document.querySelector('.site-loader');
  if (!loader) return;
  const started = performance.now();
  const hide = () => {
    const wait = Math.max(0, 750 - (performance.now() - started));
    window.setTimeout(() => {
      loader.classList.add('is-done');
      window.setTimeout(() => loader.remove(), 650);
    }, wait);
  };
  if (document.readyState === 'complete') hide();
  else window.addEventListener('load', hide, { once: true });
  window.setTimeout(hide, 3500);
})();
