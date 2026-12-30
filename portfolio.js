(function () {
  "use strict";
  const legacy = /^(#entry=|#(?:overview|radar|library|notes|tags|sources)(?:\?|$))/;
  if (legacy.test(location.hash)) {
    location.replace("workspace.html" + location.hash);
    return;
  }

  const grid = document.getElementById("knowledge-grid");
  const entries = (window.FIELDNOTES_DATA || {}).entries || [];
  const published = entries.filter(e => e.published === true && e.id && e.title);
  const picks = published.slice();
  if (!picks.length) {
    const empty = document.createElement("p");
    empty.textContent = "知识书架暂无已发布内容。";
    grid.append(empty);
  }
  picks.forEach((entry, index) => {
    const card = document.createElement("a");
    card.className = "knowledge-card";
    card.href = "workspace.html#entry=" + encodeURIComponent(entry.id);
    const label = document.createElement("div");
    label.className = "card-index";
    label.textContent = String(index + 1).padStart(2, "0") + " / " + (entry.category || "知识导读");
    const title = document.createElement("h3");
    title.textContent = entry.title;
    const summary = document.createElement("p");
    summary.textContent = entry.summary || "";
    card.append(label, title, summary);
    grid.append(card);
  });

  const links = [...document.querySelectorAll(".nav-links a")];
  const sections = [...document.querySelectorAll("main > section[id]")];
  function updateNavigation() {
    const position = window.scrollY + 135;
    let current = "home";
    sections.forEach(section => { if (section.offsetTop <= position) current = section.id; });
    links.forEach(link => {
      if (link.hash === "#" + current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateNavigation, { passive: true });
  updateNavigation();

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if ("IntersectionObserver" in window && !motionPreference.matches) {
    const reveal = new IntersectionObserver(items => {
      for (const item of items) {
        if (item.isIntersecting) {
          item.target.classList.remove("awaiting-reveal");
          reveal.unobserve(item.target);
        }
      }
    }, { threshold: .08 });
    document.querySelectorAll(".work-card, .knowledge-card").forEach(card => {
      card.classList.add("awaiting-reveal");
      reveal.observe(card);
    });
    motionPreference.addEventListener("change", () => {
      if (motionPreference.matches) {
        document.querySelectorAll(".awaiting-reveal").forEach(card => card.classList.remove("awaiting-reveal"));
        reveal.disconnect();
      }
    });
  }

  const canvas = document.getElementById("sculpture");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = motionPreference;
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const mul = (a, s) => a.map(v => v * s);
  const sub = (a, b) => add(a, mul(b, -1));
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const unit = a => mul(a, 1 / (Math.hypot(...a) || 1));
  const center = t => [
    (2 + .67 * Math.cos(3 * t)) * Math.cos(2 * t),
    (2 + .67 * Math.cos(3 * t)) * Math.sin(2 * t),
    .74 * Math.sin(3 * t)
  ];
  const rings = 216, sides = 22;
  const mesh = [];
  for (let i = 0; i < rings; i++) {
    const t = i * Math.PI * 2 / rings;
    const c = center(t), tangent = unit(sub(center(t + .001), center(t - .001)));
    const n = unit(cross(tangent, [0, 0, 1])), b = unit(cross(tangent, n));
    const ring = [];
    for (let j = 0; j < sides; j++) {
      const angle = j * Math.PI * 2 / sides;
      const normal = unit(add(mul(n, Math.cos(angle)), mul(b, Math.sin(angle))));
      const point = add(c, add(mul(n, .37 * Math.cos(angle)), mul(b, .28 * Math.sin(angle))));
      ring.push({ point, normal });
    }
    mesh.push(ring);
  }
  function rotate(p, ax, ay, az) {
    const [x, y, z] = p;
    const y1 = y * Math.cos(ax) - z * Math.sin(ax);
    const z1 = y * Math.sin(ax) + z * Math.cos(ax);
    const x2 = x * Math.cos(ay) + z1 * Math.sin(ay);
    const z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
    return [x2 * Math.cos(az) - y1 * Math.sin(az), x2 * Math.sin(az) + y1 * Math.cos(az), z2];
  }
  let pointerX = 0, pointerY = 0, tiltX = 0, tiltY = 0, visible = true, frame = 0, last = 0;
  const stage = document.querySelector(".hero-stage");
  stage.addEventListener("pointermove", event => {
    if (reduced.matches || event.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - .5) * .34;
    pointerY = ((event.clientY - rect.top) / rect.height - .5) * .28;
  });
  stage.addEventListener("pointerleave", () => { pointerX = 0; pointerY = 0; });
  function draw(time) {
    const ax = .52 + tiltY, ay = -.32 + Math.sin(time * .00023) * .13 + tiltX, az = -.32;
    const width = canvas.width, height = canvas.height, scale = Math.min(width, height) * .148;
    ctx.clearRect(0, 0, width, height);
    const transformed = mesh.map(ring => ring.map(v => {
      const p = rotate(v.point, ax, ay, az), normal = rotate(v.normal, ax, ay, az);
      const perspective = 8.5 / (8.5 - p[2]);
      return { x: width * .5 + p[0] * scale * perspective,
        y: height * .49 - p[1] * scale * perspective, z: p[2], normal };
    }));
    const faces = [];
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < sides; j++) {
        const a = transformed[i][j], b = transformed[(i + 1) % rings][j];
        const c = transformed[(i + 1) % rings][(j + 1) % sides], d = transformed[i][(j + 1) % sides];
        faces.push({ vertices: [a, b, c, d], depth: (a.z + b.z + c.z + d.z) / 4, normal: a.normal, i });
      }
    }
    faces.sort((a, b) => a.depth - b.depth);
    for (const face of faces) {
      const n = face.normal;
      const light = Math.max(0, n[0] * -.35 + n[1] * .48 + n[2] * .8);
      const shine = Math.pow(light, 18);
      const hue = 190 + 185 * (.5 + .5 * Math.sin(face.i / rings * Math.PI * 4 - .8));
      const color = "hsl(" + (hue % 360) + " 68% " + (25 + light * 29 + shine * 31) + "%)";
      ctx.beginPath();
      face.vertices.forEach((v, index) => { if (index) ctx.lineTo(v.x, v.y); else ctx.moveTo(v.x, v.y); });
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = .7;
      ctx.fill();
      ctx.stroke();
    }
  }
  function tick(time) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (time - last > 40 || reduced.matches) {
      tiltX += (pointerX - tiltX) * .12;
      tiltY += (pointerY - tiltY) * .12;
      draw(reduced.matches ? 0 : time);
      last = time;
    }
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  function resume() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick); }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
      if (visible) resume();
    });
    observer.observe(canvas);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
    else resume();
  });
  reduced.addEventListener("change", () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    resume();
  });
  resume();
})();
