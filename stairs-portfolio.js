import * as THREE from "/vendor/three.module.min.js";

(function () {
  "use strict";

  const section = document.getElementById("works");
  if (!section) return;

  const works = Array.isArray(window.STAIRS_WORKS) ? window.STAIRS_WORKS : [];
  if (!works.length) return;

  const stage = section.querySelector("[data-stairs-stage]");
  const canvas = section.querySelector("[data-stairs-canvas]");
  const cardsLayer = section.querySelector("[data-stairs-cards]");
  const railEl = section.querySelector("[data-stairs-rail]");
  const fallbackList = section.querySelector("[data-stairs-fallback]");
  const copyEl = section.querySelector("[data-stairs-copy]");
  const titleEl = section.querySelector("[data-stairs-title]");
  const summaryEl = section.querySelector("[data-stairs-summary]");
  const metaEl = section.querySelector("[data-stairs-meta]");
  const hintEl = section.querySelector("[data-stairs-hint]");

  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);

  function titleHTML(title) {
    const text = String(title || "");
    const split = text.indexOf(" · ");
    if (split < 0) return esc(text);
    return esc(text.slice(0, split)) + '<span class="stairs-subtitle" lang="en">' + esc(text.slice(split + 3)) + "</span>";
  }

  function mobileSrcset(work) {
    if (!work.coverSmall) return "";
    if (!work.width || !work.height) return "";
    const smallW = Math.round(work.width * Math.min(1, 800 / Math.max(work.width, work.height)));
    if (smallW >= work.width) return "";
    return ' srcset="' + esc(work.coverSmall) + ' ' + smallW + 'w, ' + esc(work.cover) + ' ' + work.width + 'w" sizes="(max-width: 767px) 70vw, 440px"';
  }

  /* 1. 始终渲染移动端与减少动态效果的语义化备用列表 */
  if (fallbackList) {
    fallbackList.innerHTML = works.map(work => {
      return (
        '<article class="stairs-m-card">' +
          '<div class="stairs-m-cover">' +
            '<picture>' + (work.coverSmall ? '<source media="(max-width: 767px)" srcset="' + esc(work.coverSmall) + '">' : '') +
            '<img src="' + esc(work.coverSmall || work.cover) + '"' + mobileSrcset(work) + ' alt="' + esc(work.title) + '" loading="lazy" decoding="async"></picture>' +
          "</div>" +
          '<div class="stairs-m-body">' +
            "<h3>" + titleHTML(work.title) + "</h3>" +
            "<p>" + esc(work.summary) + "</p>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  const reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopMQ = window.matchMedia("(min-width: 768px) and (pointer: fine)");

  function initFallbackReveal() {
    if (!fallbackList || reducedMQ.matches || !("IntersectionObserver" in window)) return;
    const items = Array.from(fallbackList.querySelectorAll(".stairs-m-card"));
    items.forEach(item => item.classList.add("is-awaiting"));
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("is-awaiting");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.14 });
    items.forEach(item => io.observe(item));
  }
  initFallbackReveal();

  /* 首屏“作品”按钮平滑滚动到该区域 */
  function bindHeroScroll(getStartY) {
    document.querySelectorAll('a[href="#works"]').forEach(link => {
      link.addEventListener("click", event => {
        event.preventDefault();
        const top = typeof getStartY === "function" ? getStartY() : (section.getBoundingClientRect().top + window.scrollY);
        window.scrollTo({
          top,
          behavior: reducedMQ.matches ? "auto" : "smooth"
        });
      });
    });
  }

  /* 2. 桌面端：渲染右侧独立区高清 DOM 卡片层与刻度点 */
  let cardNodes = [];
  let dotNodes = [];
  if (cardsLayer) {
    cardsLayer.innerHTML = works.map((work, index) => (
      '<article class="stairs-card' + (index === 0 ? " is-active" : "") + '" data-index="' + index + '">' +
        '<div class="stairs-frame">' +
          '<img alt="' + esc(work.title) + '" decoding="async">' +
          '<span class="stairs-sheen" aria-hidden="true"></span>' +
        "</div>" +
      "</article>"
    )).join("");
    cardNodes = Array.from(cardsLayer.querySelectorAll(".stairs-card"));
    cardNodes.forEach((card, i) => {
      card.querySelector("img").addEventListener("load", () => {
        if (lastCardStage.w) updateDomCards(lastCardStage.f, lastCardStage.w, lastCardStage.h);
      });
    });
  }

  if (railEl) {
    railEl.innerHTML = works.map((work, index) => (
      '<button type="button" class="stairs-dot' + (index === 0 ? " is-active" : "") + '" data-dot="' + index + '" aria-label="查看第 ' + (index + 1) + ' 个作品：' + esc(work.title) + '"></button>'
    )).join("");
    dotNodes = Array.from(railEl.querySelectorAll(".stairs-dot"));
  }


  let activeIndex = -1;
  let switchTimer = 0;

  function renderInfo(index, instant) {
    const clamped = Math.max(0, Math.min(works.length - 1, index));
    if (clamped === activeIndex) return;
    activeIndex = clamped;
    const work = works[clamped];

    const apply = () => {
      if (titleEl) titleEl.innerHTML = titleHTML(work.title);
      if (summaryEl) summaryEl.textContent = work.summary || "";
      if (metaEl) {
        const parts = [];
        if (work.year) parts.push("<span>" + esc(work.year) + "</span>");
        if (Array.isArray(work.tags)) {
          work.tags.forEach(tag => parts.push("<span>" + esc(tag) + "</span>"));
        }
        metaEl.innerHTML = parts.join("");
      }
      dotNodes.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === clamped);
        dot.setAttribute("aria-current", i === clamped ? "true" : "false");
      });
      cardNodes.forEach((card, i) => {
        const isCurrent = i === clamped;
        card.classList.toggle("is-active", isCurrent);
      });
    };

    clearTimeout(switchTimer);
    if (instant || !copyEl) {
      apply();
      if (copyEl) copyEl.classList.remove("is-switching");
      return;
    }
    copyEl.classList.add("is-switching");
    switchTimer = window.setTimeout(() => {
      apply();
      copyEl.classList.remove("is-switching");
    }, 90);
  }

  renderInfo(0, true);

  /* 将 [0, 1] 滚动进度精确映射为带“短暂停留”的作品浮点索引（0 ~ works.length - 1） */
  const HOLD_WEIGHT = 0.42;
  const MOVE_WEIGHT = 0.58;
  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }
  function progressToWorkFloat(progress, count) {
    if (count <= 1) return 0;
    const p = Math.max(0, Math.min(1, progress));
    const totalWeight = count * HOLD_WEIGHT + (count - 1) * MOVE_WEIGHT;
    let cursor = p * totalWeight;
    for (let i = 0; i < count; i++) {
      if (cursor <= HOLD_WEIGHT || i === count - 1) return i;
      cursor -= HOLD_WEIGHT;
      if (cursor <= MOVE_WEIGHT) {
        return i + smoothstep(cursor / MOVE_WEIGHT);
      }
      cursor -= MOVE_WEIGHT;
    }
    return count - 1;
  }
  function workIndexToProgress(index, count) {
    if (count <= 1) return 0;
    const totalWeight = count * HOLD_WEIGHT + (count - 1) * MOVE_WEIGHT;
    const center = index * (HOLD_WEIGHT + MOVE_WEIGHT) + HOLD_WEIGHT * 0.5;
    return Math.max(0, Math.min(1, center / totalWeight));
  }

  /* 3. Three.js 高耸建筑感螺旋楼梯（深酒红宽侧板 + 淡红玻璃护栏 + 香槟金扶手 + 米白清晰踏步） */
  let engine = null;
  let scrollTriggerInstance = null;

  bindHeroScroll(() => {
    if (scrollTriggerInstance) return scrollTriggerInstance.start;
    return section.getBoundingClientRect().top + window.scrollY;
  });

  const pointerTilt = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reducedMQ.matches && desktopMQ.matches) {
    window.addEventListener("pointermove", event => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pointerTilt.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerTilt.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  const lastCardStage = { f: 0, w: 0, h: 0 };
  const cardSizes = cardNodes.map(() => ({ key: "", w: 0, h: 0 }));

  function setCardImage(card, work, high) {
    const src = high ? work.cover : (work.coverSmall || work.cover);
    const img = card.querySelector("img");
    if (img && img.getAttribute("src") !== src) {
      /* Keep the large image once it has been loaded for an active work. */
      if (!high && img.getAttribute("src") === work.cover) return;
      img.setAttribute("src", src);
    }
  }

  function updateDomCards(workFloat, stageW, stageH) {
    if (!cardNodes.length) return;
    lastCardStage.f = workFloat;
    lastCardStage.w = stageW;
    lastCardStage.h = stageH;
    const right = stageW - Math.max(42, stageW * 0.035);
    const left = stageW * 0.685;
    const anchorX = (left + right) * 0.5;
    const anchorY = stageH * 0.5;
    const maxW = Math.min(560, right - left - 24);
    const maxH = stageH * 0.64;

    for (let i = 0; i < cardNodes.length; i++) {
      const card = cardNodes[i];
      const work = works[i];
      const delta = i - workFloat;
      const absD = Math.abs(delta);

      if (absD > 1.75) {
        card.style.opacity = "0";
        card.style.visibility = "hidden";
        continue;
      }

      setCardImage(card, work, absD < 0.5);
      const img = card.querySelector("img");
      const iw = Number(work.width) || (img && img.naturalWidth) || 3;
      const ih = Number(work.height) || (img && img.naturalHeight) || 2;
      const ratio = iw / ih;
      const pad = 28;
      const frame = 0;
      const innerW = Math.min(maxW - pad * 2 - frame, (maxH - pad * 2 - frame) * ratio);
      const cardW = Math.round(innerW + pad * 2 + frame);
      const cardH = Math.round(innerW / ratio + pad * 2 + frame);
      const sizeKey = cardW + "x" + cardH;
      if (cardSizes[i].key !== sizeKey) {
        card.style.width = cardW + "px";
        card.style.height = cardH + "px";
        cardSizes[i] = { key: sizeKey, w: cardW, h: cardH };
      }

      const f = Math.min(absD, 1);
      const scale = Math.max(0.55, 1 - Math.min(absD, 1.8) * 0.32);
      function heightOf(index) {
        const w = works[Math.max(0, Math.min(works.length - 1, index))];
        const el = cardNodes[Math.max(0, Math.min(works.length - 1, index))].querySelector("img");
        const r = (Number(w.width) || (el && el.naturalWidth) || 3) / (Number(w.height) || (el && el.naturalHeight) || 2);
        return Math.min(maxH, (maxW - pad * 2) / r + pad * 2);
      }
      const lower = Math.floor(workFloat);
      const mix = workFloat - lower;
      const activeH = heightOf(lower) * (1 - mix) + heightOf(lower + 1) * mix;
      const separation = activeH * 0.5 + cardH * 0.68 * 0.5 + 18;
      const x = anchorX + Math.sin(f * Math.PI * 0.5) * Math.min(20, stageW * 0.012) - cardW * 0.5;
      const y = anchorY + delta * separation - cardH * 0.5;
      const rotY = -Math.max(-1, Math.min(1, delta)) * 8;
      const opacity = Math.max(0, 1 - Math.min(1, absD) * 0.58) * Math.max(0, Math.min(1, (1.75 - absD) / 0.75));
      const brightness = Math.max(0.4, 1 - Math.min(absD, 1) * 0.38);

      card.style.visibility = "visible";
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(20 - Math.round(absD * 6));
      card.style.filter = absD < 0.04 ? "none" : "brightness(" + brightness.toFixed(2) + ")";
      const tiltX = absD < 0.45 ? pointerTilt.y * -5.5 * (1 - absD / 0.45) : 0;
      const tiltY = rotY + (absD < 0.45 ? pointerTilt.x * 7.5 * (1 - absD / 0.45) : 0);
      card.style.transform =
        "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) " +
        "rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
    }
  }

  function createStairsEngine() {
    if (!stage || !canvas) return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (_) {
      section.classList.add("is-static");
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x050002, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    let disposablesEnv = null;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050002);
    scene.fog = new THREE.Fog(0x050002, 18, 32);

    /* 参考样本的环境反射：画布生成暖光 / 白光 / 酒红光斑全景图，经 PMREM 预滤波作为环境贴图 */
    {
      const ec = document.createElement("canvas");
      ec.width = 512; ec.height = 256;
      const eg = ec.getContext("2d");
      eg.fillStyle = "#140307";
      eg.fillRect(0, 0, 512, 256);
      [[90, 70, 100, "#ffe2c4"], [300, 46, 64, "#fff6ea"], [420, 150, 120, "#8b0a1a"], [200, 210, 90, "#5a0a16"]].forEach(([x, y, r, c]) => {
        const g = eg.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, c);
        g.addColorStop(1, "transparent");
        eg.fillStyle = g;
        eg.fillRect(0, 0, 512, 256);
      });
      const et = new THREE.CanvasTexture(ec);
      et.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromEquirectangular(et);
      scene.environment = envRT.texture;
      pmrem.dispose();
      et.dispose();
      disposablesEnv = envRT;
    }

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

    /* 灯光：延续参考样本的暖米白主光 + 酒红轮廓背光，清晰勾勒踏步、侧板与金扶手 */
    scene.add(new THREE.HemisphereLight(0xffe9d6, 0x3a0a12, 0.78));
    [
      [0xffe2c4, 1.05, -6, 6, 9],
      [0xffd9b0, 0.48, 8, 2, 4],
      [0xc8102e, 0.95, 5, -4, -6]
    ].forEach(([c, n, x, y, z]) => {
      const l = new THREE.DirectionalLight(c, n);
      l.position.set(x, y, z);
      scene.add(l);
    });

    const stair = new THREE.Group();
    scene.add(stair);

    const disposables = [];
    const N = works.length;
    const TURN = Math.PI * 2;
    const PITCH = 8.5;
    const IN = 1.0;
    const OUT = 3.0;
    const PER = TURN * 0.6;
    const Y = a => (-a * PITCH) / TURN;
    const A0 = -TURN * 1.6;
    const A1 = Math.max(0, N - 1) * PER + TURN * 1.6;

    const makeMat = (c, opts = {}) => {
      const m = new THREE.MeshStandardMaterial(Object.assign({
        color: c,
        roughness: 0.28,
        metalness: 0.55,
        side: THREE.DoubleSide
      }, opts));
      disposables.push(m);
      return m;
    };

    /* 配色：深酒红宽侧板、暗酒红底板、米白清晰踏步、香槟金扶手、淡红半透明玻璃护栏 */
    /* 流体高光：在标准材质上注入沿螺旋方向流动的高光带（随时间与滚动缓慢下行） */
    const fluidUniforms = {
      uFluidTime: { value: 0 },
      uFluidScroll: { value: 0 },
      uFluidMotion: { value: 1 }
    };
    function addFluid(material, kind) {
      material.onBeforeCompile = shader => {
        shader.uniforms.uFluidTime = fluidUniforms.uFluidTime;
        shader.uniforms.uFluidScroll = fluidUniforms.uFluidScroll;
        shader.uniforms.uFluidMotion = fluidUniforms.uFluidMotion;
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nattribute float aFlow;\nvarying float vFlow;\nvarying vec3 vFluidN;\nvarying vec3 vFluidV;")
          .replace("#include <project_vertex>", "#include <project_vertex>\nvFlow = aFlow;\nvFluidN = normalize(normalMatrix * objectNormal);\nvFluidV = -mvPosition.xyz;");
        const body = {
          steel: "float ph = vFlow * 0.62 - flowT; float band = pow(max(0.0, sin(ph)), 9.0); float soft = pow(max(0.0, sin(ph * 0.5 + 1.3)), 3.0); float fres = pow(1.0 - abs(dot(normalize(vFluidN), normalize(vFluidV))), 2.4); outgoingLight += vec3(0.80, 0.05, 0.16) * fres * 0.62; outgoingLight += vec3(1.0, 0.36, 0.30) * band * 0.50; outgoingLight += vec3(0.85, 0.18, 0.16) * soft * 0.10;",
          gold: "float ph = vFlow * 0.9 - flowT * 1.15; float band = pow(max(0.0, sin(ph)), 16.0); float tail = pow(max(0.0, sin(ph - 0.55)), 5.0); float fres = pow(1.0 - abs(dot(normalize(vFluidN), normalize(vFluidV))), 3.0); outgoingLight += vec3(1.0, 0.88, 0.60) * band * 0.75; outgoingLight += vec3(1.0, 0.80, 0.50) * tail * 0.16; outgoingLight += vec3(1.0, 0.86, 0.62) * fres * 0.22;",
          glass: "float ph = vFlow * 0.5 - flowT * 0.8 + vFluidN.y * 1.6; float refl = pow(max(0.0, sin(ph)), 7.0); float fres = pow(1.0 - abs(dot(normalize(vFluidN), normalize(vFluidV))), 2.0); outgoingLight += vec3(1.0, 0.78, 0.72) * refl * 0.30; outgoingLight += vec3(0.95, 0.55, 0.50) * fres * 0.28; diffuseColor.a = clamp(diffuseColor.a + refl * 0.10 + fres * 0.16, 0.0, 0.62);",
          tread: "float fres = pow(1.0 - abs(dot(normalize(vFluidN), normalize(vFluidV))), 3.0); float ph = vFlow * 0.7 - flowT * 0.6; float sheen = pow(max(0.0, sin(ph)), 6.0); outgoingLight += vec3(1.0, 0.97, 0.92) * fres * 0.10; outgoingLight += vec3(1.0, 0.95, 0.88) * sheen * 0.06;"
        }[kind];
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform float uFluidTime;\nuniform float uFluidScroll;\nuniform float uFluidMotion;\nvarying float vFlow;\nvarying vec3 vFluidN;\nvarying vec3 vFluidV;")
          .replace("#include <opaque_fragment>", "{ float flowT = uFluidTime * 0.20 * uFluidMotion + uFluidScroll * 1.25; " + body + " }\n#include <opaque_fragment>");
      };
      material.customProgramCacheKey = () => "stairs-fluid-" + kind;
      return material;
    }

    const steelMat = addFluid(makeMat(0x6e0a18, { metalness: 0.55, roughness: 0.22, envMapIntensity: 1.15 }), "steel");
    const underMat = makeMat(0x2a050b, { metalness: 0.16, roughness: 0.5 });
    const treadMat = addFluid(makeMat(0xede6da, { metalness: 0.04, roughness: 0.42, envMapIntensity: 0.55 }), "tread");
    const goldMat = addFluid(makeMat(0xd9bc8c, { metalness: 0.78, roughness: 0.26, emissive: 0x3b2a10, emissiveIntensity: 0.32, envMapIntensity: 0.7 }), "gold");
    const glassMat = addFluid(makeMat(0xc8102e, { transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.06, metalness: 0.1, envMapIntensity: 1.2 }), "glass");

    const pt = (a, r, y) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
    const SEG = Math.ceil((A1 - A0) / 0.05);

    /* 连续曲面构造：用于底板、宽侧板与玻璃护栏 */
    function addRibbon(r1, h1, r2, h2, mat) {
      const pos = [];
      const idx = [];
      for (let i = 0; i <= SEG; i++) {
        const a = A0 + ((A1 - A0) * i) / SEG;
        pos.push(...pt(a, r1, Y(a) + h1).toArray(), ...pt(a, r2, Y(a) + h2).toArray());
        if (i < SEG) {
          const k = i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const flow = [];
      for (let i = 0; i <= SEG; i++) {
        const a = A0 + ((A1 - A0) * i) / SEG;
        flow.push(a, a);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("aFlow", new THREE.Float32BufferAttribute(flow, 1));
      g.setIndex(idx);
      g.computeVertexNormals();
      disposables.push(g);
      stair.add(new THREE.Mesh(g, mat));
    }

    /* 连续香槟金扶手与侧板镶边曲线 */
    function addRailLine(r, h, radius, mat) {
      const pts = [];
      for (let i = 0; i <= SEG; i++) {
        const a = A0 + ((A1 - A0) * i) / SEG;
        pts.push(pt(a, r, Y(a) + h));
      }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), SEG, radius, 8, false);
      {
        const uv = g.attributes.uv;
        const flow = new Float32Array(uv.count);
        for (let i = 0; i < uv.count; i++) flow[i] = A0 + uv.getX(i) * (A1 - A0);
        g.setAttribute("aFlow", new THREE.BufferAttribute(flow, 1));
      }
      disposables.push(g);
      stair.add(new THREE.Mesh(g, mat));
    }


    /* 最新参考样本的流体高光：在侧板、底板、玻璃与扶手外侧叠加一层加法混合的液态流动高光。
       颜色保持本站配色：酒红流体 + 香槟金 / 米白亮斑，不采用样本里的冷青色。 */
    const liquidMats = [];
    function liquid(scale, strength, tint) {
      const m = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          time: { value: 0 },
          scale: { value: scale },
          strength: { value: strength },
          tint: { value: tint }
        },
        vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: [
          "uniform float time,scale,strength,tint;varying vec2 v;",
          "void main(){",
          "  float x=v.x*scale,y=v.y;",
          "  float warp=sin(y*6.+x*2.1+time*.9)*.7+sin(x*4.3-time*1.4+y*3.)*.45+sin(x*9.+y*11.-time*1.1)*.16;",
          "  float w=.5+.5*sin(x*1.8-time*1.3+warp*2.+y*2.);",
          "  float body=pow(w,3.),red=pow(w,9.);",
          "  float glint=pow(.5+.5*sin(x*2.7-time*1.7+warp*2.6+y*7.),48.)*smoothstep(.2,.8,w);",
          "  vec3 c=mix(vec3(.36,0.,.035),vec3(1.,.04,.09),red);",
          "  vec3 wineGlint=vec3(1.,.80,.62);",
          "  vec3 goldGlint=vec3(1.,.90,.70);",
          "  c=mix(c,mix(wineGlint,goldGlint,tint),glint);",
          "  c=mix(c,vec3(.85,.66,.40),tint*.35*(1.-glint));",
          "  gl_FragColor=vec4(c,clamp((body*.45+red*.55+glint)*strength,0.,1.));",
          "}"
        ].join("\n")
      });
      liquidMats.push(m);
      disposables.push(m);
      return m;
    }
    function addLiquidRibbon(r1, h1, r2, h2, m) {
      const pos = [], idx = [], uv = [];
      for (let i = 0; i <= SEG; i++) {
        const a = A0 + ((A1 - A0) * i) / SEG;
        pos.push(...pt(a, r1, Y(a) + h1).toArray(), ...pt(a, r2, Y(a) + h2).toArray());
        uv.push(a, 0, a, 1);
        if (i < SEG) {
          const k = i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      disposables.push(g);
      const mesh = new THREE.Mesh(g, m);
      mesh.renderOrder = 2;
      stair.add(mesh);
    }
    function addLiquidTube(r, h, radius, m) {
      const pts = [];
      for (let i = 0; i <= SEG; i++) {
        const a = A0 + ((A1 - A0) * i) / SEG;
        pts.push(pt(a, r, Y(a) + h));
      }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), SEG, radius, 8, false);
      disposables.push(g);
      const mesh = new THREE.Mesh(g, m);
      mesh.renderOrder = 3;
      stair.add(mesh);
    }

    addRibbon(IN, -0.75, OUT, -0.75, underMat);
    [IN, OUT].forEach(r => {
      addRibbon(r, -0.75, r, 0.2, steelMat);   /* 深酒红连续宽侧板 */
      addRibbon(r, 0.2, r, 1.35, glassMat);    /* 淡红玻璃护栏 */
      addRailLine(r, 1.35, 0.055, goldMat);    /* 顶部香槟金扶手 */
      addRailLine(r, 0.2, 0.032, goldMat);     /* 侧板上沿金线 */
      addRailLine(r, -0.75, 0.032, goldMat);   /* 侧板下沿金线 */
    });

    /* 液态高光层：外侧板最强，内侧板与底板稍弱，玻璃护栏只有柔和流动反光，扶手覆香槟金流光 */
    addLiquidRibbon(OUT + 0.012, -0.75, OUT + 0.012, 0.2, liquid(1, 1.05, 0.0));
    addLiquidRibbon(IN - 0.012, -0.75, IN - 0.012, 0.2, liquid(1, 0.7, 0.0));
    addLiquidRibbon(IN, -0.765, OUT, -0.765, liquid(1, 0.4, 0.0));
    addLiquidRibbon(OUT + 0.012, 0.2, OUT + 0.012, 1.35, liquid(1, 0.18, 0.0));
    addLiquidRibbon(IN - 0.012, 0.2, IN - 0.012, 1.35, liquid(1, 0.14, 0.0));
    addLiquidTube(OUT, 1.35, 0.062, liquid(1, 0.85, 1.0));
    addLiquidTube(IN, 1.35, 0.060, liquid(1, 0.6, 1.0));

    /* 米白色清晰踏步（InstancedMesh 合批渲染，单次 draw call） */
    const STEP = TURN / 26;
    const STEP_IN = IN + 0.035;
    const STEP_OUT = OUT - 0.035;
    const shape = new THREE.Shape();
    const arc = [-0.5, 0, 0.5].map(j => j * STEP * 0.96);
    arc.forEach((a, j) => shape[j ? "lineTo" : "moveTo"](Math.sin(a) * STEP_OUT, Math.cos(a) * STEP_OUT));
    [...arc].reverse().forEach(a => shape.lineTo(Math.sin(a) * STEP_IN, Math.cos(a) * STEP_IN));
    const stepGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 1 });
    stepGeo.rotateX(Math.PI / 2);
    disposables.push(stepGeo);

    const stepAngles = [];
    for (let a = A0 + STEP; a < A1 - STEP; a += STEP) stepAngles.push(a);
    const treadInst = new THREE.InstancedMesh(stepGeo, treadMat, stepAngles.length);
    const dummy = new THREE.Object3D();
    stepAngles.forEach((a, idx) => {
      dummy.position.set(0, Y(a), 0);
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      treadInst.setMatrixAt(idx, dummy.matrix);
    });
    treadInst.instanceMatrix.needsUpdate = true;
    stepGeo.setAttribute("aFlow", new THREE.Float32BufferAttribute(new Float32Array(stepGeo.attributes.position.count), 1));
    stair.add(treadInst);

    /* 参考样本：每级踏步前沿一条纤细的香槟金踏口线，让踏步更清晰 */
    const noseGeo = new THREE.BoxGeometry(0.028, 0.022, STEP_OUT - STEP_IN);
    noseGeo.setAttribute("aFlow", new THREE.Float32BufferAttribute(new Float32Array(noseGeo.attributes.position.count), 1));
    disposables.push(noseGeo);
    const noseInst = new THREE.InstancedMesh(noseGeo, goldMat, stepAngles.length);
    stepAngles.forEach((a, idx) => {
      const e = a + STEP * 0.485;
      dummy.position.set(Math.sin(e) * (STEP_IN + STEP_OUT) * 0.5, Y(a) + 0.012, Math.cos(e) * (STEP_IN + STEP_OUT) * 0.5);
      dummy.rotation.set(0, e, 0);
      dummy.updateMatrix();
      noseInst.setMatrixAt(idx, dummy.matrix);
    });
    noseInst.instanceMatrix.needsUpdate = true;
    stair.add(noseInst);

    /* 延续首屏的微小漂浮光点 */
    const particleCount = 95;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    const pPhases = new Float32Array(particleCount);
    const colGold = new THREE.Color(0xD9BC8C);
    const colRed = new THREE.Color(0xC8102E);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      pPositions[i3] = (Math.random() - 0.5) * 18;
      pPositions[i3 + 1] = (Math.random() - 0.5) * 14;
      pPositions[i3 + 2] = (Math.random() - 0.5) * 10 + 2;
      const c = Math.random() < 0.6 ? colGold : colRed;
      pColors[i3] = c.r;
      pColors[i3 + 1] = c.g;
      pColors[i3 + 2] = c.b;
      pSpeeds[i] = 0.003 + Math.random() * 0.005;
      pPhases[i] = Math.random() * Math.PI * 2;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    disposables.push(particleGeo);

    const spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 32;
    spriteCanvas.height = 32;
    const sctx = spriteCanvas.getContext("2d");
    const grad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,240,220,0.65)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 32, 32);
    const spriteTex = new THREE.CanvasTexture(spriteCanvas);
    disposables.push(spriteTex);

    const particleMat = new THREE.PointsMaterial({
      size: 0.18,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    disposables.push(particleMat);
    scene.add(new THREE.Points(particleGeo, particleMat));

    /* 参考样本：沿外侧螺旋缓慢流动的香槟金光点，作为流体光带的补充 */
    const flowCount = 160;
    const flowPos = new Float32Array(flowCount * 3);
    const flowSeed = [];
    for (let i = 0; i < flowCount; i++) flowSeed.push([Math.random(), Math.random(), Math.random()]);
    const flowGeo = new THREE.BufferGeometry();
    flowGeo.setAttribute("position", new THREE.BufferAttribute(flowPos, 3));
    disposables.push(flowGeo);
    const flowMat = new THREE.PointsMaterial({
      size: 0.075,
      map: spriteTex,
      color: 0xe6c89a,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    disposables.push(flowMat);
    const flowPts = new THREE.Points(flowGeo, flowMat);
    flowPts.frustumCulled = false;
    scene.add(flowPts);

    function updateFlow(timeSec, f) {
      const rot = -f * PER + 0.5;
      const lift = (f * PER * PITCH) / TURN;
      const arr = flowGeo.attributes.position.array;
      for (let i = 0; i < flowCount; i++) {
        const u = flowSeed[i][0], v = flowSeed[i][1], w = flowSeed[i][2];
        const h = ((u + timeSec * 0.016 * (0.55 + v)) % 1) * 16 - 8;
        const ang = (lift - h) * TURN / PITCH + rot + (w - 0.5) * 0.42;
        const r = OUT + 0.12 + v * 0.55;
        arr[i * 3] = Math.sin(ang) * r;
        arr[i * 3 + 1] = h + 0.45 + (w - 0.5) * 0.45;
        arr[i * 3 + 2] = Math.cos(ang) * r;
      }
      flowGeo.attributes.position.needsUpdate = true;
    }
    updateFlow(0, 0);

    const state = {
      targetWorkFloat: 0,
      currentWorkFloat: 0,
      stageW: 1440,
      stageH: 900,
      visible: false,
      disposed: false,
      raf: 0
    };

    function applyPose(f) {
      stair.rotation.y = -f * PER + 0.5;
      stair.position.y = (f * PER * PITCH) / TURN;
      updateDomCards(f, state.stageW, state.stageH);
    }

    function resize() {
      if (state.disposed) return;
      const rect = stage.getBoundingClientRect();
      state.stageW = Math.max(1, rect.width);
      state.stageH = Math.max(1, rect.height);
      camera.aspect = state.stageW / state.stageH;
      const k = Math.max(1, 0.9 / camera.aspect);
      camera.position.set(0, 3.5 * k, 19.2 * k);
      camera.lookAt(0, 0, 0);
      /* Keep the staircase narrower than the central zone on less-wide screens. */
      const stairScale = Math.min(1, Math.max(0.72, camera.aspect / 1.52));
      stair.scale.set(stairScale, 1, stairScale);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(state.stageW, state.stageH, false);
      applyPose(state.currentWorkFloat);
      renderer.render(scene, camera);
    }

    function renderFrame(time) {
      if (state.disposed) return;
      state.raf = 0;

      const diff = state.targetWorkFloat - state.currentWorkFloat;
      const dt = Math.min(0.05, Math.max(0.001, (time - (state.lastTime || time)) / 1000));
      state.lastTime = time;
      if (Math.abs(diff) > 1.5) {
        state.currentWorkFloat = state.targetWorkFloat;
      } else {
        const k = 1 - Math.exp(-dt / 0.15);
        state.currentWorkFloat += diff * k;
        if (Math.abs(state.targetWorkFloat - state.currentWorkFloat) < 0.0006) state.currentWorkFloat = state.targetWorkFloat;
      }

      fluidUniforms.uFluidTime.value = time * 0.001;
      liquidMats.forEach(m => { m.uniforms.time.value = time * 0.001 * 0.8 + state.currentWorkFloat * 0.9; });
      fluidUniforms.uFluidScroll.value = state.currentWorkFloat;
      updateFlow(time * 0.001, state.currentWorkFloat);
      const t = time * 0.00045;
      const posAttr = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        let y = posAttr.array[i3 + 1] + pSpeeds[i];
        if (y > 7) y = -7;
        posAttr.array[i3 + 1] = y;
        posAttr.array[i3] += Math.sin(t * 2.2 + pPhases[i]) * 0.0018;
      }
      posAttr.needsUpdate = true;

      pointerTilt.x += (pointerTilt.tx - pointerTilt.x) * 0.08;
      pointerTilt.y += (pointerTilt.ty - pointerTilt.y) * 0.08;
      applyPose(state.currentWorkFloat);
      renderer.render(scene, camera);

      if (state.visible && !document.hidden) {
        state.raf = window.requestAnimationFrame(renderFrame);
      }
    }

    function startLoop() {
      if (state.disposed || state.raf || !state.visible || document.hidden) return;
      state.raf = window.requestAnimationFrame(renderFrame);
    }

    function stopLoop() {
      if (state.raf) {
        window.cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
    }

    function setWorkFloat(v) {
      state.targetWorkFloat = Math.max(0, Math.min(works.length - 1, v));
      if (!state.raf && state.visible && !document.hidden) {
        startLoop();
      } else if (!state.raf) {
        state.currentWorkFloat = state.targetWorkFloat;
        applyPose(state.currentWorkFloat);
        renderer.render(scene, camera);
      }
    }

    function setVisible(v) {
      state.visible = v;
      if (v && !document.hidden) startLoop();
      else stopLoop();
    }

    function dispose() {
      if (state.disposed) return;
      state.disposed = true;
      stopLoop();
      disposables.forEach(item => item && typeof item.dispose === "function" && item.dispose());
      if (disposablesEnv) disposablesEnv.dispose();
      renderer.dispose();
    }

    resize();
    return { resize, setWorkFloat, setVisible, dispose };
  }

  function setupScrollTrigger() {
    if (!window.gsap || !window.ScrollTrigger || !stage) return;
    window.gsap.registerPlugin(window.ScrollTrigger);

    const n = works.length;
    const scrollDistance = Math.max(120, n * 86);
    const st = window.ScrollTrigger.create({
      trigger: stage,
      start: "top top",
      end: () => "+=" + Math.round((window.innerHeight * scrollDistance) / 100),
      pin: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate(self) {
        const workFloat = progressToWorkFloat(self.progress, n);
        if (engine) engine.setWorkFloat(workFloat);
        renderInfo(Math.round(workFloat), false);
        if (hintEl) hintEl.classList.toggle("is-hidden", self.progress > 0.06);
      }
    });

    scrollTriggerInstance = st;

    dotNodes.forEach((dot, index) => {
      dot.onclick = () => {
        if (!scrollTriggerInstance) return;
        const frac = workIndexToProgress(index, n);
        const y = scrollTriggerInstance.start + (scrollTriggerInstance.end - scrollTriggerInstance.start) * frac;
        window.scrollTo({ top: y, behavior: "smooth" });
      };
    });
  }

  function teardownDesktop() {
    if (scrollTriggerInstance) {
      scrollTriggerInstance.kill();
      scrollTriggerInstance = null;
    }
    if (engine) {
      engine.dispose();
      engine = null;
    }
  }

  function initDesktopWhenNear() {
    if (reducedMQ.matches || !desktopMQ.matches) {
      teardownDesktop();
      return;
    }
    if (engine) return;

    const boot = () => {
      if (engine || reducedMQ.matches || !desktopMQ.matches) return;
      engine = createStairsEngine();
      if (!engine) return;
      setupScrollTrigger();

      if ("IntersectionObserver" in window) {
        const visObserver = new IntersectionObserver(entries => {
          const isVis = entries.some(entry => entry.isIntersecting);
          if (engine) engine.setVisible(isVis);
        }, { rootMargin: "120px 0px" });
        visObserver.observe(section);
      } else {
        engine.setVisible(true);
      }
    };

    if ("IntersectionObserver" in window) {
      const lazyIO = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          lazyIO.disconnect();
          boot();
        }
      }, { rootMargin: "450px 0px" });
      lazyIO.observe(section);
    } else {
      boot();
    }
  }

  window.addEventListener("resize", () => {
    if (engine) engine.resize();
  });
  document.addEventListener("visibilitychange", () => {
    if (!engine) return;
    if (document.hidden) engine.setVisible(false);
    else {
      const r = section.getBoundingClientRect();
      engine.setVisible(r.bottom > -120 && r.top < window.innerHeight + 120);
    }
  });
  reducedMQ.addEventListener("change", () => {
    if (reducedMQ.matches) teardownDesktop();
    else initDesktopWhenNear();
  });
  desktopMQ.addEventListener("change", () => {
    if (!desktopMQ.matches) teardownDesktop();
    else initDesktopWhenNear();
  });
  window.addEventListener("pagehide", teardownDesktop);

  initDesktopWhenNear();
})();
