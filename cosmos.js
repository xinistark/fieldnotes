/* Knowledge v10 宇宙空间层：星云/银河/三层星空视差/行星/星座/流星。
   素材全部自生成（CSS/SVG/Canvas 风格 DOM 星点），无外部图片。
   reduced-motion / 触屏 / 页面隐藏时安全降级。 */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(pointer: fine)");
  var isWorkspace = /workspace\.html/.test(location.pathname);
  if (isWorkspace) document.body.classList.add("cosmos-workspace");

  function layer(cls) {
    var el = document.createElement("div");
    el.className = cls; el.setAttribute("aria-hidden", "true");
    return el;
  }

  /* ---------- 1. 星云 + 银河带 ---------- */
  document.body.prepend(layer("cosmos-milkyway"));
  document.body.prepend(layer("cosmos-nebula"));

  /* ---------- 2. 三层星空（远/中/近，数量自适应） ---------- */
  var area = window.innerWidth * window.innerHeight;
  var base = Math.round(Math.min(150, Math.max(60, area / 14000)));
  if (isWorkspace) base = Math.round(base * 0.55);
  if (window.innerWidth < 640) base = Math.round(base * 0.65);
  var starLayers = [
    { cls: "cosmos-stars cosmos-stars-far", n: Math.round(base * 0.55), depth: 6, scroll: 0.03 },
    { cls: "cosmos-stars cosmos-stars-mid", n: Math.round(base * 0.32), depth: 14, scroll: 0.07 },
    { cls: "cosmos-stars cosmos-stars-near", n: Math.round(base * 0.16), depth: 28, scroll: 0.13 }
  ].map(function (cfg) {
    var el = layer(cfg.cls);
    var html = "";
    for (var i = 0; i < cfg.n; i++) {
      var o = (0.35 + Math.random() * 0.65).toFixed(2);
      html += '<i style="left:' + (Math.random() * 100).toFixed(2) + "%;top:" +
        (Math.random() * 100).toFixed(2) + "%;--o:" + o +
        ";--tw:" + (2.2 + Math.random() * 3.4).toFixed(2) + "s;--td:" +
        (Math.random() * 3).toFixed(2) + 's"></i>';
    }
    el.innerHTML = html;
    document.body.prepend(el);
    return { el: el, depth: cfg.depth, scroll: cfg.scroll, x: 0, y: 0 };
  });
  window.KNOWLEDGE_COSMOS = { starLayers: starLayers.length };

  /* 视差：鼠标（桌面）+ 滚动（全设备轻量），rAF 节流，隐藏暂停 */
  var mx = 0, my = 0, rafPending = false;
  function applyParallax() {
    rafPending = false;
    if (reduced.matches || document.hidden) return;
    var sy = window.scrollY || 0;
    starLayers.forEach(function (l) {
      var tx = mx * l.depth;
      var ty = my * l.depth - (sy * l.scroll) % 90;
      l.el.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0)";
    });
    var planet = document.querySelector(".cosmos-planet-system");
    if (planet) {
      planet.style.transform = "translate3d(" + (mx * -18).toFixed(1) + "px," +
        (my * -12 - Math.min(40, sy * 0.05)).toFixed(1) + "px,0)";
    }
  }
  function requestParallax() {
    if (!rafPending) { rafPending = true; requestAnimationFrame(applyParallax); }
  }
  if (!reduced.matches) {
    if (finePointer.matches) {
      document.addEventListener("pointermove", function (ev) {
        mx = ev.clientX / window.innerWidth - 0.5;
        my = ev.clientY / window.innerHeight - 0.5;
        requestParallax();
      }, { passive: true });
    }
    window.addEventListener("scroll", requestParallax, { passive: true });
    document.addEventListener("visibilitychange", requestParallax);
  }

  /* 流星：低频随机，工作台与 reduced-motion 不启用 */
  if (!reduced.matches && !isWorkspace) {
    var meteor = layer("cosmos-meteor");
    document.body.append(meteor);
    (function scheduleMeteor() {
      setTimeout(function () {
        if (!document.hidden) {
          meteor.style.left = (55 + Math.random() * 40) + "vw";
          meteor.style.top = (4 + Math.random() * 26) + "vh";
          meteor.classList.remove("cosmos-fly");
          void meteor.offsetWidth;
          meteor.classList.add("cosmos-fly");
        }
        scheduleMeteor();
      }, 7000 + Math.random() * 9000);
    })();
  }

  /* ---------- 4. 星座连线（自创布局，星名仅作氛围标注） ---------- */
  function constellation(points, links, label) {
    var lines = links.map(function (pair) {
      var a = points[pair[0]], b = points[pair[1]];
      return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
    }).join("");
    var dots = points.map(function (p, i) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] || 3) +
        '" style="animation-delay:' + (i * 0.35).toFixed(2) + 's"/>';
    }).join("");
    return '<svg class="cosmos-constellation" viewBox="0 0 320 220" aria-hidden="true" focusable="false">' +
      lines + dots +
      '<text x="14" y="208">' + label + "</text></svg>";
  }

  /* ---------- 3. Hero 行星系统 + 星座 ---------- */
  var hero = document.querySelector(".pf-hero");
  if (hero && !hero.querySelector(".cosmos-planet-system")) {
    var system = document.createElement("div");
    system.className = "cosmos-planet-system";
    system.setAttribute("aria-hidden", "true");
    system.innerHTML =
      '<div class="cosmos-orbit-ring cosmos-orbit-ring-b"></div>' +
      '<div class="cosmos-orbit-ring"></div>' +
      '<div class="cosmos-planet"></div>' +
      '<div class="cosmos-planet-ring"></div>' +
      '<div class="cosmos-moon"></div>' +
      '<div class="cosmos-satellite"></div>';
    hero.append(system);
    var heroConst = document.createElement("div");
    heroConst.innerHTML = constellation(
      [[26, 150, 3.5], [74, 112, 3], [122, 128, 4], [168, 84, 3], [214, 96, 3.5], [262, 52, 4], [296, 78, 3]],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      "DEEP SPACE · 深空"
    );
    var svg = heroConst.firstChild;
    svg.classList.add("cosmos-constellation-hero");
    hero.append(svg);
  }
  var about = document.querySelector(".pf-about");
  if (about && !about.querySelector(".cosmos-constellation")) {
    var wrap = document.createElement("div");
    wrap.innerHTML = constellation(
      [[30, 60, 3], [86, 96, 3.5], [140, 70, 3], [196, 112, 4], [248, 82, 3], [292, 126, 3.5]],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 3]],
      "ORBIT · 轨道"
    );
    var asvg = wrap.firstChild;
    asvg.classList.add("cosmos-constellation-about");
    about.append(asvg);
  }

  /* ---------- 6. 页脚小行星呼应 ---------- */
  document.querySelectorAll(".pf-footer,.site-footer").forEach(function (footer) {
    if (footer.querySelector(".cosmos-footer-planet")) return;
    var p = document.createElement("div");
    p.className = "cosmos-footer-planet";
    p.setAttribute("aria-hidden", "true");
    footer.append(p);
  });
})();
