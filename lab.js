/* Knowledge v22 · lightweight lab interactions.
   No particle canvas, no cursor trail, no scroll repaint loop. */
(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const desktop = matchMedia("(min-width: 821px)");

  if (desktop.matches && !reduced.matches) {
    const field = document.createElement("div");
    field.className = "lab-field";
    field.setAttribute("aria-hidden", "true");
    field.innerHTML = '<i class="lab-blob lab-blob-a"></i><i class="lab-blob lab-blob-b"></i>';
    document.body.prepend(field);
  }

  const object = document.querySelector(".lab-hero-object");
  const readout = document.querySelector("[data-lab-coordinate]");
  if (fine.matches && !reduced.matches && (object || readout)) {
    let raf = 0, x = .5, y = .5;
    const paint = () => {
      raf = 0;
      if (object) object.style.transform =
        "translate3d(" + ((x - .5) * -18).toFixed(1) + "px," + ((y - .5) * -12).toFixed(1) + "px,0)";
      if (readout) readout.textContent =
        "X " + String(Math.round(x * 1000)).padStart(4, "0") +
        " / Y " + String(Math.round(y * 1000)).padStart(4, "0");
    };
    addEventListener("pointermove", event => {
      x = event.clientX / innerWidth;
      y = event.clientY / innerHeight;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
  }

  const clock = document.querySelector("[data-lab-clock]");
  if (clock) {
    const tick = () => {
      clock.textContent = new Intl.DateTimeFormat("zh-CN", {
        hour: "2-digit", minute: "2-digit", hour12: false
      }).format(new Date());
    };
    tick();
    setInterval(tick, 30000);
  }

  const marquee = document.querySelector(".pf-marquee-track");
  if (marquee && "IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      marquee.style.animationPlayState = entries[0].isIntersecting ? "running" : "paused";
    }).observe(marquee);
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
