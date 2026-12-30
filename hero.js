(function () {
  "use strict";
  const root = document.querySelector("[data-hero-rotator]");
  if (!root) return;
  const slides = [...root.querySelectorAll(".hero-slide")];
  if (slides.length < 2) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let timer = 0;

  function show(next) {
    slides[index].classList.remove("is-active");
    index = next;
    slides[index].classList.add("is-active");
  }

  function start() {
    stop();
    if (reduced.matches) return;
    timer = window.setInterval(() => show((index + 1) % slides.length), 7000);
  }
  function stop() {
    if (timer) window.clearInterval(timer);
    timer = 0;
  }

  slides[0].classList.add("is-active");
  start();
  reduced.addEventListener("change", start);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
})();
