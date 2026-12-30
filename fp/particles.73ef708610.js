(function () {
  "use strict";

  const hero = document.querySelector(".nature-hero");
  const canvas = document.querySelector("[data-hero-particles]");
  if (!hero || !canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const mobile = matchMedia("(max-width: 720px)");

  let particles = [];
  let width = 0;
  let height = 0;
  let raf = 0;
  let running = false;
  let visible = true;
  const pointer = { x: 0, y: 0, active: false };

  function count() {
    if (reduced.matches) return 0;
    return mobile.matches ? 16 : 42;
  }

  function makeParticle() {
    const warm = Math.random() > 0.28;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: warm ? 1.1 + Math.random() * 2.2 : 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.08 - Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.012 + Math.random() * 0.02,
      gold: warm
    };
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const next = count();
    if (particles.length !== next) {
      particles = Array.from({ length: next }, makeParticle);
    }
  }

  function step() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.phase += p.twinkle;
      if (pointer.active && finePointer.matches) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 160) {
          const force = (1 - dist / 160) * 0.035;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx + Math.sin(p.phase) * 0.12;
      p.y += p.vy;
      if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width; }
      if (p.x < -8) p.x = width + 8;
      if (p.x > width + 8) p.x = -8;

      const glow = 0.35 + (Math.sin(p.phase) + 1) * 0.28;
      ctx.beginPath();
      ctx.fillStyle = p.gold
        ? "rgba(243, 214, 150, " + glow + ")"
        : "rgba(226, 236, 248, " + (glow * 0.72) + ")";
      ctx.shadowColor = p.gold ? "rgba(243, 196, 110, .85)" : "rgba(186, 214, 245, .55)";
      ctx.shadowBlur = p.gold ? 10 : 6;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    raf = requestAnimationFrame(step);
  }

  function start() {
    if (running || reduced.matches || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(step);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function sync() {
    if (reduced.matches) {
      stop();
      ctx.clearRect(0, 0, width, height);
      canvas.hidden = true;
      return;
    }
    canvas.hidden = false;
    resize();
    if (visible && !document.hidden) start();
    else stop();
  }

  hero.addEventListener("pointermove", event => {
    if (!finePointer.matches) return;
    const rect = hero.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  });
  hero.addEventListener("pointerleave", () => { pointer.active = false; });

  const observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    sync();
  }, { threshold: 0.08 });
  observer.observe(hero);

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  mobile.addEventListener("change", () => { particles = []; sync(); });
  sync();
})();
