/* Knowledge v20 · Liquid Metal Lab field and instrument readout. */
(function () {
  "use strict";
  const field = document.createElement("div");
  field.className = "lab-field";
  field.setAttribute("aria-hidden", "true");
  field.innerHTML = '<i class="lab-blob lab-blob-a"></i><i class="lab-blob lab-blob-b"></i><i class="lab-blob lab-blob-c"></i>';
  document.body.prepend(field);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  let raf = 0;
  function paint() {
    raf = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    document.documentElement.style.setProperty("--lab-scroll", String(scrollY / max));
    field.style.transform = "translate3d(0," + (-scrollY * 0.035) + "px,0)";
  }
  function requestPaint() {
    if (!raf) raf = requestAnimationFrame(paint);
  }
  addEventListener("scroll", requestPaint, { passive: true });
  addEventListener("resize", requestPaint);
  paint();

  if (fine.matches && !reduced.matches) {
    addEventListener("pointermove", event => {
      const x = event.clientX / innerWidth;
      const y = event.clientY / innerHeight;
      document.documentElement.style.setProperty("--lab-mx", (x * 100).toFixed(2) + "%");
      document.documentElement.style.setProperty("--lab-my", (y * 100).toFixed(2) + "%");
      const readout = document.querySelector("[data-lab-coordinate]");
      if (readout) {
        readout.textContent =
          "X " + String(Math.round(x * 1000)).padStart(4, "0") +
          " / Y " + String(Math.round(y * 1000)).padStart(4, "0");
      }
      const object = document.querySelector(".lab-hero-object");
      if (object) {
        object.style.translate = ((x - .5) * -22) + "px " + ((y - .5) * -16) + "px";
      }
    }, { passive: true });
  }

  const clock = document.querySelector("[data-lab-clock]");
  if (clock) {
    const tick = () => {
      clock.textContent = new Intl.DateTimeFormat("zh-CN", {
        hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
      }).format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }
})();
