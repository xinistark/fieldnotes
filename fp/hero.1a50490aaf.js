(function () {
  "use strict";
  const video = document.querySelector(".hero-video");
  if (!video) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;

  function shouldPlay() {
    return !reduced.matches && !document.hidden && visible;
  }

  function sync() {
    if (shouldPlay()) {
      const play = video.play();
      if (play && play.catch) play.catch(function () {});
    } else {
      video.pause();
    }
  }

  if (reduced.matches) {
    video.removeAttribute("autoplay");
    video.pause();
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      visible = entries.some(function (entry) { return entry.isIntersecting; });
      sync();
    }, { threshold: 0.05 });
    io.observe(video);
  }

  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  sync();
})();
