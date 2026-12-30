/* Knowledge v22 · lightweight lab interactions.
   No particle canvas, no cursor trail, no scroll repaint loop. */
(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const desktop = matchMedia("(min-width: 821px)");


  const object = document.querySelector(".lab-hero-object");
  if (fine.matches && !reduced.matches && object) {
    let raf = 0, x = .5, y = .5;
    const paint = () => {
      raf = 0;
      if (object) object.style.transform =
        "translate3d(" + ((x - .5) * -18).toFixed(1) + "px," + ((y - .5) * -12).toFixed(1) + "px,0)";
        "X " + String(Math.round(x * 1000)).padStart(4, "0") +
        " / Y " + String(Math.round(y * 1000)).padStart(4, "0");
    };
    addEventListener("pointermove", event => {
      x = event.clientX / innerWidth;
      y = event.clientY / innerHeight;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
  }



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
