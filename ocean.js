/* Knowledge v30 · swimming fish in the ocean hero */
(() => {
  const hero = document.querySelector('.pf-hero');
  if (!hero) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'ocean-fish-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let raf = 0;
  let running = false;
  let last = performance.now();
  const pointer = { x: -1, y: -1 };

  const rand = (min, max) => min + Math.random() * (max - min);
  const fish = Array.from({ length: 26 }, (_, i) => ({
    x: rand(0.54, 0.78),
    y: rand(0.38, 0.60),
    size: rand(10, 26),
    speed: rand(0.022, 0.052) * (i % 3 === 0 ? -1 : 1),
    phase: rand(0, Math.PI * 2),
    drift: rand(0.008, 0.020),
    hue: rand(24, 42),
    alpha: rand(0.58, 0.96)
  }));
  const bubbles = Array.from({ length: 76 }, () => ({
    x: rand(0.52, 0.80),
    y: rand(0.36, 0.64),
    r: rand(0.7, 2.6),
    speed: rand(0.018, 0.050),
    phase: rand(0, Math.PI * 2)
  }));

  function bounds() {
    return width < 820
      ? { left: 0.10, right: 0.88, top: 0.37, bottom: 0.61 }
      : { left: 0.525, right: 0.795, top: 0.375, bottom: 0.605 };
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now(), 0);
  }

  function drawFish(f, time) {
    const x = f.x * width;
    const y = (f.y + Math.sin(time * 0.0011 + f.phase) * f.drift) * height;
    const dir = f.speed >= 0 ? 1 : -1;
    const wag = Math.sin(time * 0.012 + f.phase) * 0.28;
    const s = f.size;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.globalAlpha = f.alpha;
    ctx.shadowColor = 'rgba(255,150,45,.35)';
    ctx.shadowBlur = 8;

    // Tail, wagging behind the body.
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, 0);
    ctx.quadraticCurveTo(-s * 1.28, -s * (0.42 + wag), -s * 1.18, -s * 0.08);
    ctx.quadraticCurveTo(-s * 1.05, 0, -s * 1.18, s * 0.10);
    ctx.quadraticCurveTo(-s * 1.28, s * (0.42 - wag), -s * 0.72, 0);
    ctx.fillStyle = `hsla(${f.hue}, 92%, 48%, .82)`;
    ctx.fill();

    // Body.
    const gradient = ctx.createLinearGradient(-s, -s * 0.4, s, s * 0.4);
    gradient.addColorStop(0, `hsl(${f.hue}, 96%, 46%)`);
    gradient.addColorStop(0.55, `hsl(${f.hue + 8}, 100%, 62%)`);
    gradient.addColorStop(1, `hsl(${f.hue + 16}, 100%, 72%)`);
    ctx.beginPath();
    ctx.moveTo(-s * 0.82, 0);
    ctx.quadraticCurveTo(-s * 0.25, -s * 0.52, s * 0.55, -s * 0.28);
    ctx.quadraticCurveTo(s * 1.05, 0, s * 0.55, s * 0.28);
    ctx.quadraticCurveTo(-s * 0.25, s * 0.52, -s * 0.82, 0);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Dorsal fin and eye.
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.34);
    ctx.quadraticCurveTo(s * 0.12, -s * 0.72, s * 0.34, -s * 0.30);
    ctx.quadraticCurveTo(s * 0.10, -s * 0.22, -s * 0.08, -s * 0.34);
    ctx.fillStyle = `hsla(${f.hue}, 95%, 52%, .72)`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.58, -s * 0.08, Math.max(1.1, s * 0.07), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,12,4,.9)';
    ctx.fill();
    ctx.restore();
  }

  function draw(time, dt) {
    ctx.clearRect(0, 0, width, height);
    const b = bounds();

    for (const bubble of bubbles) {
      if (!reduced && dt) {
        bubble.y -= bubble.speed * dt;
        bubble.x += Math.sin(time * 0.001 + bubble.phase) * 0.000025;
        if (bubble.y < b.top - 0.06) {
          bubble.y = b.bottom + rand(0.02, 0.12);
          bubble.x = rand(b.left, b.right + 0.04);
        }
      }
      ctx.beginPath();
      ctx.arc(bubble.x * width, bubble.y * height, bubble.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(190,240,255,.42)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    for (const f of fish) {
      if (!reduced && dt) {
        f.x += f.speed * dt;
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 0.11) {
          f.x += (dx / dist) * 0.10 * dt;
          f.y += (dy / dist) * 0.055 * dt;
          if (Math.abs(dx) > 0.015) f.speed = Math.sign(dx) * Math.abs(f.speed);
        }
        f.y += Math.sin(time * 0.0007 + f.phase) * 0.000035;
        if (f.x > b.right) { f.x = b.right; f.speed = -Math.abs(f.speed); }
        if (f.x < b.left) { f.x = b.left; f.speed = Math.abs(f.speed); }
        if (f.y < b.top) f.y = b.top;
        if (f.y > b.bottom) f.y = b.bottom;
      }
      drawFish(f, time);
    }
  }

  function frame(time) {
    if (!running) return;
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    draw(time, dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduced || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width;
    pointer.y = (event.clientY - rect.top) / rect.height;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer.x = -1; pointer.y = -1; });
  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0.05 }).observe(hero);
  } else {
    start();
  }
})();
