/* Knowledge v9 视觉增强：全部自生成素材（SVG 图案 / CSS 渐变 / Canvas 粒子），
   不复制任何站点代码，不热链外部图片。reduced-motion / 触屏 / 无指针时安全降级。 */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(pointer: fine)");
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>\"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var CATS = ["科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"];
  var COLORS = { "科技与工程": "#7ec8f7", "商业与产品": "#ffd166", "经济与社会": "#b6f09c",
    "科学与自然": "#8fe3c0", "人与组织": "#ffb3a0", "文化与历史": "#cdb6f5" };
  var entries = ((window.FIELDNOTES_DATA || {}).entries || [])
    .filter(function (e) { return e.published === true && e.id && e.title; });
  var byDate = entries.slice().sort(function (a, b) {
    return (Date.parse(b.capturedAt || "") || 0) - (Date.parse(a.capturedAt || "") || 0);
  });

  /* ---------- 7. 六大分类自生成 SVG 封面（不同母题） ---------- */
  function coverSVG(cat) {
    var c = COLORS[cat] || "#7ec8f7";
    var head = '<svg class="fx-cover-svg" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="g' + CATS.indexOf(cat) + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c + '"/><stop offset="1" stop-color="#ffffff" stop-opacity=".25"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="url(#g' + CATS.indexOf(cat) + ')"/>';
    var body = "";
    if (cat === "科技与工程") { /* 电路节点 */
      body = '<g stroke="#0b1e3a" stroke-opacity=".45" stroke-width="2" fill="none">' +
        '<path d="M30 200h110V110h90M140 200v-50h120v-70M230 110h120M260 150h90"/>' +
        '<path d="M60 60h90v50M350 60v90"/></g><g fill="#0b1e3a">' +
        '<circle cx="30" cy="200" r="6"/><circle cx="230" cy="110" r="6"/><circle cx="350" cy="110" r="6"/>' +
        '<circle cx="260" cy="80" r="6"/><circle cx="60" cy="60" r="6"/><circle cx="350" cy="150" r="6"/></g>' +
        '<rect x="176" y="86" width="48" height="48" rx="10" fill="none" stroke="#0b1e3a" stroke-opacity=".6" stroke-width="3"/>';
    } else if (cat === "商业与产品") { /* 上升积木柱 */
      body = '<g fill="#0b1e3a" fill-opacity=".5">' +
        '<rect x="48" y="150" width="46" height="70" rx="8"/><rect x="116" y="118" width="46" height="102" rx="8"/>' +
        '<rect x="184" y="88" width="46" height="132" rx="8"/><rect x="252" y="56" width="46" height="164" rx="8"/></g>' +
        '<path d="M52 138 L138 104 L206 76 L320 34" stroke="#ffffff" stroke-opacity=".85" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M292 30h34v34" stroke="#ffffff" stroke-opacity=".85" stroke-width="5" fill="none" stroke-linecap="round"/>';
    } else if (cat === "经济与社会") { /* 波纹曲线 */
      body = '<g fill="none" stroke="#0b1e3a" stroke-width="3">' +
        '<path d="M0 70 C70 30 130 110 200 70 S330 30 400 74" stroke-opacity=".55"/>' +
        '<path d="M0 120 C70 80 130 160 200 120 S330 80 400 124" stroke-opacity=".38"/>' +
        '<path d="M0 170 C70 130 130 210 200 170 S330 130 400 174" stroke-opacity=".22"/></g>' +
        '<g fill="#ffffff" fill-opacity=".9"><circle cx="200" cy="70" r="6"/><circle cx="200" cy="120" r="5"/><circle cx="200" cy="170" r="4"/></g>';
    } else if (cat === "科学与自然") { /* 星图轨道 */
      body = '<g fill="none" stroke="#0b1e3a" stroke-opacity=".5" stroke-width="2">' +
        '<circle cx="200" cy="120" r="34"/><ellipse cx="200" cy="120" rx="130" ry="46" transform="rotate(-18 200 120)"/>' +
        '<ellipse cx="200" cy="120" rx="130" ry="46" transform="rotate(28 200 120)"/></g>' +
        '<circle cx="200" cy="120" r="17" fill="#0b1e3a" fill-opacity=".65"/>' +
        '<g fill="#ffffff"><circle cx="86" cy="52" r="5"/><circle cx="322" cy="76" r="6"/><circle cx="300" cy="188" r="5"/>' +
        '<circle cx="104" cy="196" r="4"/><path d="M348 34l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>';
    } else if (cat === "人与组织") { /* 人际网络 */
      body = '<g stroke="#0b1e3a" stroke-opacity=".45" stroke-width="2.5">' +
        '<path d="M200 118 L92 66M200 118 L312 60M200 118 L76 176M200 118 L326 178M200 118 L200 36M92 66 L200 36M312 60 L200 36"/></g>' +
        '<circle cx="200" cy="118" r="24" fill="#0b1e3a" fill-opacity=".7"/>' +
        '<g fill="#ffffff" fill-opacity=".92"><circle cx="92" cy="66" r="14"/><circle cx="312" cy="60" r="14"/>' +
        '<circle cx="76" cy="176" r="12"/><circle cx="326" cy="178" r="12"/><circle cx="200" cy="36" r="12"/></g>';
    } else { /* 文化与历史：拱门柱廊 */
      body = '<g fill="#0b1e3a" fill-opacity=".5">' +
        '<path d="M52 220V112a34 34 0 0 1 68 0v108h-22V114a12 12 0 0 0-24 0v106z"/>' +
        '<path d="M166 220V96a34 34 0 0 1 68 0v124h-22V98a12 12 0 0 0-24 0v122z"/>' +
        '<path d="M280 220V112a34 34 0 0 1 68 0v108h-22V114a12 12 0 0 0-24 0v106z"/></g>' +
        '<circle cx="200" cy="46" r="17" fill="#ffffff" fill-opacity=".9"/>' +
        '<rect x="30" y="220" width="340" height="6" rx="3" fill="#0b1e3a" fill-opacity=".55"/>';
    }
    return head + body + "</svg>";
  }
  window.KNOWLEDGE_COVER_SVG = coverSVG;

  function applyCovers(root) {
    (root || document).querySelectorAll(
      ".post-cover[data-cat],.pf-gallery-cover[data-cat],.shelf-card[data-cat],.article-cover[data-cat]"
    ).forEach(function (node) {
      if (node.dataset.fxCover) return;
      node.dataset.fxCover = "1";
      node.insertAdjacentHTML("afterbegin", coverSVG(node.dataset.cat));
    });
  }
  applyCovers(document);
  if ("MutationObserver" in window) {
    new MutationObserver(function () { applyCovers(document); })
      .observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- 1. Aurora + 噪点层 ---------- */
  var aurora = document.createElement("div");
  aurora.className = "fx-aurora"; aurora.setAttribute("aria-hidden", "true");
  var noise = document.createElement("div");
  noise.className = "fx-noise"; noise.setAttribute("aria-hidden", "true");
  document.body.prepend(aurora);
  document.body.append(noise);

  /* ---------- 8/9. 滚动进度条 + 回到顶部进度环 ---------- */
  var progress = document.createElement("div");
  progress.className = "fx-progress"; progress.setAttribute("aria-hidden", "true");
  var backTop = document.createElement("button");
  backTop.className = "fx-backtop"; backTop.type = "button";
  backTop.setAttribute("aria-label", "回到顶部");
  backTop.innerHTML = "<span>↑</span>";
  backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" });
  });
  document.body.append(progress, backTop);
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      progress.style.transform = "scaleX(" + p + ")";
      backTop.style.setProperty("--p", p.toFixed(3));
      backTop.classList.toggle("fx-show", window.scrollY > 560);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 9. 页脚描边水印 ---------- */
  document.querySelectorAll(".pf-footer,.site-footer").forEach(function (footer) {
    if (footer.querySelector(".fx-watermark")) return;
    var mark = document.createElement("div");
    mark.className = "fx-watermark"; mark.textContent = "KNOWLEDGE";
    mark.setAttribute("aria-hidden", "true");
    footer.append(mark);
  });

  /* ---------- 6. Bento 精选区（首页） ---------- */
  var bento = document.getElementById("bento-grid");
  if (bento && entries.length) {
    var latest = byDate[0];
    var tags = {};
    entries.forEach(function (e) { (e.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    var topTags = Object.keys(tags).sort(function (a, b) { return tags[b] - tags[a]; }).slice(0, 5);
    var random = entries[Math.floor(Math.random() * entries.length)];
    bento.innerHTML =
      '<a class="bento-card bento-big" href="article.html?id=' + encodeURIComponent(latest.id) + '">' +
        '<span class="bento-cover">' + coverSVG(latest.category) + "</span>" +
        "<small>最新导读 · " + esc(latest.category) + "</small><b>" + esc(latest.title) + "</b>" +
        "<span>" + esc(latest.summary || "") + "</span></a>" +
      '<div class="bento-card bento-stat"><small>公开导读</small><b>' + entries.length + "</b><span>六个书架持续整理中</span></div>" +
      '<div class="bento-card bento-quote"><small>座右</small><b>良马既闲，丽服有辉。</b><span>把阅读变成可复用的思考</span></div>' +
      '<div class="bento-card bento-wide"><small>主题书架</small><div class="bento-cats">' +
        CATS.map(function (c) {
          return '<a href="blog.html?category=' + encodeURIComponent(c) + '">' + esc(c) + "</a>";
        }).join("") + "</div><span>按领域进入，点开一条继续探索</span></div>" +
      '<a class="bento-card" id="bento-random" href="article.html?id=' + encodeURIComponent(random.id) + '">' +
        "<small>随机翻一条</small><b>" + esc(random.title) + "</b><span>" + esc(random.category) + " · 换一条看看 →</span></a>" +
      '<div class="bento-card"><small>常用标签</small><div class="bento-cats">' +
        topTags.map(function (t) {
          return '<a href="blog.html?tag=' + encodeURIComponent(t) + '"># ' + esc(t) + "</a>";
        }).join("") + "</div></div>" +
      '<a class="bento-card" href="feed.xml"><small>RSS 订阅</small><b>13 个来源可订阅</b><span>新导读第一时间送达 →</span></a>';
  }

  /* ---------- 8. stagger reveal ---------- */
  var revealNodes = document.querySelectorAll(
    ".bento-card,.post-card,.shelf-card,.side-card,.pf-metric,.page-head,.article-main>*");
  if ("IntersectionObserver" in window && !reduced.matches) {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (item) {
        if (item.isIntersecting) { item.target.classList.add("fx-in"); io.unobserve(item.target); }
      });
    }, { threshold: .08, rootMargin: "0px 0px -5% 0px" });
    revealNodes.forEach(function (node, i) {
      node.classList.add("fx-reveal");
      node.style.setProperty("--d", i % 4);
      io.observe(node);
    });
  }

  /* ---------- 2. Hero kinetic 标题 + 视差光晕球 + 滚动指示 ---------- */
  var hero = document.querySelector(".pf-hero");
  var heroName = document.querySelector(".pf-hero-name");
  if (heroName && !reduced.matches) {
    var sub = heroName.querySelector(".pf-hero-name-sub");
    var mainText = heroName.childNodes[0] ? heroName.childNodes[0].textContent : "";
    var frag = document.createDocumentFragment();
    mainText.split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.className = "fx-char";
      s.style.setProperty("--i", i);
      s.textContent = ch === " " ? "\u00A0" : ch;
      frag.append(s);
    });
    heroName.replaceChildren(frag);
    if (sub) heroName.append(sub);
  }
  if (hero) {
    ["fx-orb fx-orb-a", "fx-orb fx-orb-b"].forEach(function (cls) {
      var orb = document.createElement("div");
      orb.className = cls; orb.setAttribute("aria-hidden", "true");
      hero.append(orb);
    });
    var hint = document.createElement("div");
    hint.className = "fx-scroll-hint"; hint.setAttribute("aria-hidden", "true");
    hint.innerHTML = "<span>SCROLL</span><i></i>";
    hero.append(hint);
    if (finePointer.matches && !reduced.matches) {
      hero.addEventListener("pointermove", function (ev) {
        var r = hero.getBoundingClientRect();
        var dx = (ev.clientX - r.left) / r.width - .5;
        var dy = (ev.clientY - r.top) / r.height - .5;
        hero.querySelectorAll(".fx-orb").forEach(function (orb, i) {
          var depth = i === 0 ? 26 : -18;
          orb.style.transform = "translate3d(" + dx * depth + "px," + dy * depth + "px,0)";
        });
        var art = hero.querySelector(".pf-hero-art");
        if (art) art.style.translate = (dx * -12) + "px " + (dy * -8) + "px";
      });
    }
  }

  /* ---------- 2. Hero Canvas 粒子星尘（鼠标避让+连线，节制性能） ---------- */
  if (hero && !reduced.matches && "requestAnimationFrame" in window) {
    var canvas = document.createElement("canvas");
    canvas.className = "fx-particles"; canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dots = [], mouse = { x: -9999, y: -9999 }, running = true, raf = 0;
    function resize() {
      var r = hero.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(90, Math.max(28, W * H / 16000)));
      if (window.innerWidth < 640) count = Math.round(count / 2);
      dots = Array.from({ length: count }, function () {
        return { x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
          r: Math.random() * 1.8 + .7 };
      });
    }
    function step() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      dots.forEach(function (d) {
        var dx = d.x - mouse.x, dy = d.y - mouse.y, dist2 = dx * dx + dy * dy;
        if (dist2 < 12000 && dist2 > 1) {
          var f = 26 / dist2;
          d.vx += dx * f * .02; d.vy += dy * f * .02;
        }
        d.vx *= .985; d.vy *= .985;
        if (Math.abs(d.vx) < .06) d.vx += (Math.random() - .5) * .02;
        if (Math.abs(d.vy) < .06) d.vy += (Math.random() - .5) * .02;
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0) d.x = W; if (d.x > W) d.x = 0;
        if (d.y < 0) d.y = H; if (d.y > H) d.y = 0;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,.75)";
        ctx.fill();
      });
      for (var i = 0; i < dots.length; i++) {
        for (var j = i + 1; j < dots.length; j++) {
          var a = dots[i], b = dots[j];
          var ddx = a.x - b.x, ddy = a.y - b.y, dd = ddx * ddx + ddy * ddy;
          if (dd < 11000) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = "rgba(255,255,255," + (0.20 * (1 - dd / 11000)).toFixed(3) + ")";
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(step);
    }
    hero.addEventListener("pointermove", function (ev) {
      var r = hero.getBoundingClientRect();
      mouse.x = ev.clientX - r.left; mouse.y = ev.clientY - r.top;
    });
    hero.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(step);
      else cancelAnimationFrame(raf);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (items) {
        var visible = items[0].isIntersecting;
        if (visible && !running && !document.hidden) { running = true; raf = requestAnimationFrame(step); }
        if (!visible && running) { running = false; cancelAnimationFrame(raf); }
      }).observe(hero);
    }
    window.addEventListener("resize", resize);
    resize(); step();
  }

  /* ---------- 3/4/5. 光标 / spotlight / tilt+glare / magnetic（仅桌面指针） ---------- */
  if (finePointer.matches && !reduced.matches) {
    var glow = document.createElement("div");
    glow.className = "fx-cursor-glow"; glow.setAttribute("aria-hidden", "true");
    var ring = document.createElement("div");
    ring.className = "fx-cursor-ring"; ring.setAttribute("aria-hidden", "true");
    document.body.append(glow, ring);
    var cx = -100, cy = -100, gx = -100, gy = -100;
    document.addEventListener("pointermove", function (ev) {
      cx = ev.clientX; cy = ev.clientY;
      document.body.classList.add("fx-pointer-on");
      ring.style.transform = "translate(" + cx + "px," + cy + "px)";
      var hot = ev.target.closest("a,button,input,select,textarea,label");
      ring.classList.toggle("fx-cursor-hot", !!hot);
    });
    document.addEventListener("pointerleave", function () {
      document.body.classList.remove("fx-pointer-on");
    });
    (function follow() {
      gx += (cx - gx) * .14; gy += (cy - gy) * .14;
      glow.style.transform = "translate(" + gx + "px," + gy + "px)";
      requestAnimationFrame(follow);
    })();

    var CARD_SEL = ".post-card,.pf-work-card,.pf-gallery-card,.shelf-card,.side-card,.bento-card";
    document.addEventListener("pointermove", function (ev) {
      var card = ev.target.closest(CARD_SEL);
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width;
      var py = (ev.clientY - r.top) / r.height;
      card.style.setProperty("--mx", (px * 100) + "%");
      card.style.setProperty("--my", (py * 100) + "%");
      if (card.matches(".pf-work-card,.pf-gallery-card,.shelf-card,.bento-card")) {
        if (!card.querySelector(":scope > .fx-glare")) {
          var glare = document.createElement("span");
          glare.className = "fx-glare"; glare.setAttribute("aria-hidden", "true");
          card.append(glare);
        }
        card.classList.add("fx-tilt");
        card.style.transform = "perspective(900px) rotateX(" + ((.5 - py) * 7).toFixed(2) +
          "deg) rotateY(" + ((px - .5) * 9).toFixed(2) + "deg) translateY(-4px)";
        card.style.setProperty("--gx", (px * 100) + "%");
        card.style.setProperty("--gy", (py * 100) + "%");
      }
    });
    document.addEventListener("pointerout", function (ev) {
      var card = ev.target.closest(CARD_SEL);
      if (card && !card.contains(ev.relatedTarget)) card.style.transform = "";
    });

    document.querySelectorAll(".pf-btn-dark,.pf-nav-cta,.site-nav .cta").forEach(function (btn) {
      btn.classList.add("fx-magnetic");
      btn.addEventListener("pointermove", function (ev) {
        var r = btn.getBoundingClientRect();
        var dx = ev.clientX - (r.left + r.width / 2);
        var dy = ev.clientY - (r.top + r.height / 2);
        btn.style.transform = "translate(" + dx * .22 + "px," + dy * .34 + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }
})();
