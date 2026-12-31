(function () {
  "use strict";
  const hero = document.querySelector(".hero-sunflower");
  const video = document.querySelector(".hero-video");
  const idle = document.querySelector(".hero-idle img");
  const pollen = document.querySelector(".hero-pollen");
  if (!hero || !video || !idle) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  let idleOn = false;
  let pollenOn = false;
  let raf = 0;
  const motes = [];

  const tagline = hero.querySelector(".hero-tagline");
  const content = hero.querySelector(".hero-content");
  function revealText(immediate) {
    if (window.revealHeroText) window.revealHeroText(!!immediate);
  }
  if (tagline && document.documentElement.classList.contains("hero-text-pending")) {
    const text = tagline.textContent.trim();
    tagline.textContent = "";
    const accessible = document.createElement("span");
    accessible.className = "hero-sr-only";
    accessible.textContent = text;
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    Array.from(text).forEach(function (char, i) {
      const span = document.createElement("span");
      span.className = "hero-char";
      span.textContent = char;
      span.style.setProperty("--char-delay", (0.32 + i * 0.055).toFixed(3) + "s");
      visual.appendChild(span);
    });
    tagline.append(accessible, visual);
  }
  if (content) {
    content.addEventListener("focusin", function () {
      if (document.documentElement.classList.contains("hero-text-pending")) revealText(true);
    });
  }
  video.addEventListener("error", function () { revealText(false); });
  if (video.error) revealText(false);

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = false;

  function shouldPlay() {
    return !reduced.matches && !document.hidden && visible && !idleOn && !video.ended;
  }

  function sync() {
    if (reduced.matches) {
      video.pause();
      hero.classList.add("is-reduced");
      revealText(true);
      hero.classList.remove("is-idle");
      stopPollen();
      return;
    }
    hero.classList.remove("is-reduced");
    if (idleOn) {
      if (document.hidden || !visible) stopPollen();
      else startPollen();
      return;
    }
    if (shouldPlay()) {
      const play = video.play();
      if (play && play.catch) play.catch(function (err) {
        // Pausing offscreen or in a hidden tab can abort play(); the max timeout still applies.
        if (!err || err.name !== "AbortError") revealText(false);
      });
    } else {
      video.pause();
    }
  }

  function idleReady() {
    return idle.complete && idle.naturalWidth > 0;
  }

  function enterIdle() {
    if (reduced.matches || idleOn) return;
    if (!idleReady()) {
      idle.addEventListener("load", enterIdle, { once: true });
      idle.addEventListener("error", enterIdle, { once: true });
      return;
    }
    idleOn = true;
    video.pause();
    hero.classList.add("is-idle");
    revealText(false);
    if (!document.hidden && visible) startPollen();
  }

  function mediaMap(cw, ch) {
    const vw = 1898;
    const vh = 1080;
    const mobile = matchMedia("(max-width: 640px)").matches;
    const scale = Math.max(cw / vw, ch / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const ox = (cw - dw) * 0.5;
    const oy = (ch - dh) * (mobile ? 0.28 : 0.5);
    return { scale: scale, ox: ox, oy: oy };
  }

  function spawn(m, w, h, fresh) {
    const map = mediaMap(w, h);
    const hx = map.ox + 927 * map.scale;
    const hy = map.oy + 430 * map.scale;
    const spread = 210 * map.scale;
    m.x = hx + (Math.random() - 0.5) * spread * 1.6;
    m.y = hy + (Math.random() - 0.15) * spread * 0.9;
    m.r = 0.7 + Math.random() * 1.8;
    m.vy = -(8 + Math.random() * 16);
    m.vx = (Math.random() - 0.5) * 10;
    m.life = fresh ? Math.random() : 0;
    m.max = 3.2 + Math.random() * 3.4;
    m.a = 0.25 + Math.random() * 0.55;
  }

  function resizePollen() {
    if (!pollen) return;
    const rect = pollen.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    pollen.width = Math.max(1, Math.round(rect.width * dpr));
    pollen.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = pollen.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawPollen(ts) {
    if (!pollenOn || !pollen) return;
    const ctx = pollen.getContext("2d");
    const rect = pollen.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);
    const dt = Math.min(0.05, (ts - (drawPollen.prev || ts)) / 1000);
    drawPollen.prev = ts;
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.life += dt;
      if (m.life > m.max) spawn(m, w, h, false);
      m.x += (m.vx + Math.sin((m.life + i) * 1.3) * 6) * dt;
      m.y += m.vy * dt;
      const t = m.life / m.max;
      const fade = t < 0.18 ? t / 0.18 : t > 0.72 ? (1 - t) / 0.28 : 1;
      const alpha = Math.max(0, fade) * m.a;
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2);
      g.addColorStop(0, "rgba(255, 214, 130," + alpha + ")");
      g.addColorStop(0.45, "rgba(232, 168, 72," + (alpha * 0.45) + ")");
      g.addColorStop(1, "rgba(232, 168, 72, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(drawPollen);
  }

  function startPollen() {
    if (!pollen || pollenOn || reduced.matches) return;
    pollenOn = true;
    resizePollen();
    const rect = pollen.getBoundingClientRect();
    if (!motes.length) {
      for (let i = 0; i < 26; i++) {
        const m = {};
        spawn(m, rect.width, rect.height, true);
        motes.push(m);
      }
    }
    drawPollen.prev = 0;
    raf = requestAnimationFrame(drawPollen);
  }

  function stopPollen() {
    pollenOn = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  video.addEventListener("ended", function () {
    revealText(false);
    enterIdle();
  });
  video.addEventListener("timeupdate", function () {
    if (!video.duration || idleOn) return;
    if (video.currentTime >= video.duration - 0.05) enterIdle();
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      visible = entries.some(function (entry) { return entry.isIntersecting; });
      sync();
    }, { threshold: 0.05 });
    io.observe(hero);
  }

  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", function () {
    if (reduced.matches) {
      idleOn = false;
      sync();
    } else if (video.ended) {
      enterIdle();
    } else {
      sync();
    }
  });
  window.addEventListener("resize", function () {
    if (pollenOn) resizePollen();
  });

  if (reduced.matches) {
    video.removeAttribute("autoplay");
    video.pause();
    hero.classList.add("is-reduced");
  } else {
    sync();
  }
})();
