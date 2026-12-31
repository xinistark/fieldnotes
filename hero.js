(function () {
  "use strict";
  const hero = document.querySelector(".hero-wine");
  const video = document.querySelector(".hero-video");
  if (!hero || !video) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  let revealTimer = 0;
  let playbackStarted = false;

  const content = hero.querySelector(".hero-content");
  function revealText(immediate) {
    if (window.revealHeroText) window.revealHeroText(!!immediate);
  }

  if (content) {
    content.addEventListener("focusin", function () {
      if (document.documentElement.classList.contains("hero-text-pending")) revealText(true);
    });
  }

  function onPlaying() {
    hero.classList.add("is-playing");
    if (!playbackStarted) {
      playbackStarted = true;
      revealTimer = setTimeout(function () { revealText(false); }, 1800);
    }
  }
  function onError() {
    hero.classList.remove("is-playing");
    revealText(false);
  }
  video.addEventListener("playing", onPlaying);
  video.addEventListener("error", onError);
  if (video.error) onError();

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;

  function sync() {
    if (reduced.matches) {
      video.pause();
      hero.classList.add("is-reduced");
      revealText(true);
      return;
    }
    hero.classList.remove("is-reduced");
    if (!video.getAttribute("src")) {
      const mobile = matchMedia("(max-width: 820px)").matches;
      video.src = mobile ? "/media/hero-wine-mobile.mp4?v=11" : "/media/hero-wine.mp4?v=11";
    }
    if (!document.hidden && visible) {
      const play = video.play();
      if (play && play.catch) play.catch(function (err) {
        // Pausing offscreen or in a hidden tab can abort play(); the max timeout still applies.
        if (!err || err.name !== "AbortError") revealText(false);
      });
    } else {
      video.pause();
    }
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      visible = entries.some(function (entry) { return entry.isIntersecting; });
      sync();
    }, { threshold: 0.05 });
    io.observe(hero);
  }
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  window.addEventListener("pagehide", function () { clearTimeout(revealTimer); });

  if (!video.paused && video.currentTime > 0) onPlaying();
  sync();
})();
