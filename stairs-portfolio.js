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
  const counterCurrent = section.querySelector("[data-stairs-current]");
  const counterTotal = section.querySelector("[data-stairs-total]");
  const titleEl = section.querySelector("[data-stairs-title]");
  const summaryEl = section.querySelector("[data-stairs-summary]");
  const metaEl = section.querySelector("[data-stairs-meta]");
  const ctaEl = section.querySelector("[data-stairs-cta]");
  const hintEl = section.querySelector("[data-stairs-hint]");

  const pad2 = n => String(n).padStart(2, "0");
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);

  /* 1. 始终渲染移动端与减少动态效果的语义化备用列表 */
  if (fallbackList) {
    fallbackList.innerHTML = works.map((work, index) => {
      const tags = Array.isArray(work.tags) ? work.tags.join(" · ") : "";
      const meta = [work.year, tags].filter(Boolean).join(" · ");
      return (
        '<article class="stairs-m-card">' +
          '<a class="stairs-m-cover" href="' + esc(work.link || "/works") + '">' +
            '<img src="' + esc(work.cover) + '" alt="' + esc(work.title) + '" loading="lazy" decoding="async">' +
          "</a>" +
          '<div class="stairs-m-body">' +
            '<span class="stairs-m-num">' + pad2(index + 1) + " / " + pad2(works.length) + (meta ? " · " + esc(meta) : "") + "</span>" +
            "<h3>" + esc(work.title) + "</h3>" +
            "<p>" + esc(work.summary) + "</p>" +
            '<a class="stairs-cta" href="' + esc(work.link || "/works") + '">查看作品</a>' +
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

  /* 2. 桌面端：渲染高清 DOM 卡片层与右侧刻度点 */
  let cardNodes = [];
  let dotNodes = [];
  if (cardsLayer) {
    cardsLayer.innerHTML = works.map((work, index) => (
      '<article class="stairs-card' + (index === 0 ? " is-active" : "") + '" data-index="' + index + '">' +
        '<a href="' + esc(work.link || "/works") + '" tabindex="' + (index === 0 ? "0" : "-1") + '">' +
          '<img src="' + esc(work.cover) + '" alt="' + esc(work.title) + '" decoding="async"' + (index === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + ">" +
        "</a>" +
      "</article>"
    )).join("");
    cardNodes = Array.from(cardsLayer.querySelectorAll(".stairs-card"));
  }

  if (railEl) {
    railEl.innerHTML = works.map((work, index) => (
      '<button type="button" class="stairs-dot' + (index === 0 ? " is-active" : "") + '" data-dot="' + index + '" aria-label="查看第 ' + (index + 1) + ' 个作品：' + esc(work.title) + '"></button>'
    )).join("");
    dotNodes = Array.from(railEl.querySelectorAll(".stairs-dot"));
  }

  if (counterTotal) counterTotal.textContent = pad2(works.length);

  let activeIndex = -1;
  let switchTimer = 0;

  function renderInfo(index, instant) {
    const clamped = Math.max(0, Math.min(works.length - 1, index));
    if (clamped === activeIndex) return;
    activeIndex = clamped;
    const work = works[clamped];

    const apply = () => {
      if (counterCurrent) counterCurrent.textContent = pad2(clamped + 1);
      if (titleEl) titleEl.textContent = work.title || "";
      if (summaryEl) summaryEl.textContent = work.summary || "";
      if (metaEl) {
        const parts = [];
        if (work.year) parts.push("<span>" + esc(work.year) + "</span>");
        if (Array.isArray(work.tags)) {
          work.tags.forEach(tag => parts.push("<span>" + esc(tag) + "</span>"));
        }
        metaEl.innerHTML = parts.join("");
      }
      if (ctaEl) {
        ctaEl.href = work.link || "/works";
        ctaEl.setAttribute("aria-label", "查看作品：" + (work.title || ""));
      }
      dotNodes.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === clamped);
        dot.setAttribute("aria-current", i === clamped ? "true" : "false");
      });
      cardNodes.forEach((card, i) => {
        const isCurrent = i === clamped;
        card.classList.toggle("is-active", isCurrent);
        const link = card.querySelector("a");
        if (link) link.tabIndex = isCurrent ? 0 : -1;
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
    }, 95);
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

  /* 3. Three.js 弧形玻璃螺旋楼梯 + 香槟金扶手 + 漂浮光点 + GSAP ScrollTrigger */
  let engine = null;
  let scrollTriggerInstance = null;

  bindHeroScroll(() => {
    if (scrollTriggerInstance) return scrollTriggerInstance.start;
    return section.getBoundingClientRect().top + window.scrollY;
  });

  function updateDomCards(workFloat, stageW, stageH) {
    if (!cardNodes.length) return;
    const cardW = cardNodes[0].offsetWidth || Math.min(520, Math.max(320, stageW * 0.34));
    const cardH = cardW * (2 / 3);
    const anchorX = stageW * 0.655;
    const anchorY = stageH * 0.5;
    const arcRadiusX = Math.min(180, stageW * 0.13);
    const verticalSpan = Math.min(340, stageH * 0.39);

    for (let i = 0; i < cardNodes.length; i++) {
      const card = cardNodes[i];
      const delta = i - workFloat;
      const absD = Math.abs(delta);

      if (absD > 2.2) {
        card.style.opacity = "0";
        card.style.visibility = "hidden";
        continue;
      }

      /* 沿螺旋曲线排布：当前作品正对观众居中偏右，前后作品沿弧线缩小变暗 */
      const curveAngle = delta * 0.78;
      const x = anchorX - Math.sin(absD * 0.85) * arcRadiusX * 0.75 + Math.sin(curveAngle) * 26 - cardW * 0.5;
      const y = anchorY + delta * verticalSpan - cardH * 0.5;
      const z = -absD * 140;
      const scale = Math.max(0.56, 1 - absD * 0.22);
      const rotY = -delta * 14;
      const rotX = delta * 5;
      const opacity = Math.max(0, Math.min(1, 1 - Math.pow(absD / 1.9, 1.45)));
      const brightness = Math.max(0.32, 1 - absD * 0.42);

      card.style.visibility = "visible";
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(20 - Math.round(absD * 6));
      card.style.filter = absD < 0.04 ? "none" : "brightness(" + brightness.toFixed(2) + ")";
      card.style.transform =
        "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + z.toFixed(1) + "px) " +
        "rotateY(" + rotY.toFixed(2) + "deg) rotateX(" + rotX.toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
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
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050002);
    scene.fog = new THREE.FogExp2(0x050002, 0.064);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(-0.35, 1.55, 9.6);
    camera.lookAt(0.85, -0.35, 0);

    /* 灯光：酒红氛围光 + 香槟金轮廓高光，让深色玻璃踏面呈现通透折射感 */
    const ambient = new THREE.AmbientLight(0x3a0c19, 1.5);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xD9BC8C, 2.2);
    keyLight.position.set(5.5, 9.0, 6.8);
    scene.add(keyLight);

    const wineLight = new THREE.PointLight(0xC8102E, 18, 20, 1.5);
    wineLight.position.set(2.4, 1.2, 4.2);
    scene.add(wineLight);

    const deepWineLight = new THREE.PointLight(0x8B0A1A, 14, 22, 1.4);
    deepWineLight.position.set(-2.2, -3.2, 2.6);
    scene.add(deepWineLight);

    const rimLight = new THREE.DirectionalLight(0xEDE6DA, 1.1);
    rimLight.position.set(-3.5, 5.0, -4.5);
    scene.add(rimLight);

    /* 螺旋楼梯组：根据 works.length 自动计算台阶总数与螺旋圈数 */
    const stairGroup = new THREE.Group();
    stairGroup.position.set(0.65, 0.15, -0.4);
    scene.add(stairGroup);

    const count = works.length;
    const stepsPerWork = 11;
    const leadIn = 22;
    const leadOut = 22;
    const totalSteps = leadIn + Math.max(0, count - 1) * stepsPerWork + leadOut + 1;
    const anglePerWork = 0.94;
    const dropPerWork = 2.15;
    const baseAngle = 0.42;

    const innerR = 1.22;
    const outerR = 3.68;
    const halfArc = 0.068;

    /* 单级弧形深色玻璃踏面几何体 */
    const treadShape = new THREE.Shape();
    treadShape.moveTo(Math.cos(-halfArc) * innerR, Math.sin(-halfArc) * innerR);
    treadShape.lineTo(Math.cos(-halfArc) * outerR, Math.sin(-halfArc) * outerR);
    treadShape.absarc(0, 0, outerR, -halfArc, halfArc, false);
    treadShape.lineTo(Math.cos(halfArc) * innerR, Math.sin(halfArc) * innerR);
    treadShape.absarc(0, 0, innerR, halfArc, -halfArc, true);

    const treadGeo = new THREE.ExtrudeGeometry(treadShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 10
    });
    treadGeo.rotateX(Math.PI / 2);

    const treadMat = new THREE.MeshPhysicalMaterial({
      color: 0x260812,
      emissive: 0x3b0714,
      emissiveIntensity: 0.58,
      roughness: 0.13,
      metalness: 0.24,
      transmission: 0.24,
      transparent: true,
      opacity: 0.74,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12
    });

    /* 踏面前缘 + 外缘酒红色微光轮廓条 */
    const edgeShape = new THREE.Shape();
    const edgeInner = outerR - 0.055;
    const edgeOuter = outerR + 0.02;
    edgeShape.moveTo(Math.cos(-halfArc) * edgeInner, Math.sin(-halfArc) * edgeInner);
    edgeShape.lineTo(Math.cos(-halfArc) * edgeOuter, Math.sin(-halfArc) * edgeOuter);
    edgeShape.absarc(0, 0, edgeOuter, -halfArc, halfArc, false);
    edgeShape.lineTo(Math.cos(halfArc) * edgeInner, Math.sin(halfArc) * edgeInner);
    edgeShape.absarc(0, 0, edgeInner, halfArc, -halfArc, true);

    const edgeGeo = new THREE.ExtrudeGeometry(edgeShape, {
      depth: 0.024,
      bevelEnabled: false,
      curveSegments: 10
    });
    edgeGeo.rotateX(Math.PI / 2);

    const edgeMat = new THREE.MeshBasicMaterial({
      color: 0xC8102E,
      transparent: true,
      opacity: 0.9
    });

    /* 踏面径向前缘细微酒红光边 */
    const frontRimGeo = new THREE.BoxGeometry(outerR - innerR, 0.014, 0.022);
    const frontRimMat = new THREE.MeshBasicMaterial({
      color: 0x9e0f25,
      transparent: true,
      opacity: 0.72
    });

    const treadMesh = new THREE.InstancedMesh(treadGeo, treadMat, totalSteps);
    const edgeMesh = new THREE.InstancedMesh(edgeGeo, edgeMat, totalSteps);
    const frontRimMesh = new THREE.InstancedMesh(frontRimGeo, frontRimMat, totalSteps);

    /* 细长香槟金栏杆立柱 */
    const balusterCount = Math.ceil(totalSteps / 3);
    const balusterGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.86, 8);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xD9BC8C,
      emissive: 0x4b3516,
      emissiveIntensity: 0.58,
      metalness: 0.88,
      roughness: 0.22
    });
    const balusterMesh = new THREE.InstancedMesh(balusterGeo, goldMat, balusterCount);

    const dummy = new THREE.Object3D();
    const railPoints = [];
    const stringerPoints = [];
    const innerPoints = [];
    const midR = (innerR + outerR) * 0.5;
    let bIndex = 0;

    for (let s = 0; s < totalSteps; s++) {
      const u = (s - leadIn) / stepsPerWork;
      const theta = baseAngle + u * anglePerWork;
      const y = -u * dropPerWork;

      dummy.position.set(0, y, 0);
      dummy.rotation.set(0, -theta, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      treadMesh.setMatrixAt(s, dummy.matrix);

      dummy.position.set(0, y - 0.018, 0);
      dummy.updateMatrix();
      edgeMesh.setMatrixAt(s, dummy.matrix);

      const frontAngle = theta + halfArc;
      dummy.position.set(Math.cos(frontAngle) * midR, y - 0.012, Math.sin(frontAngle) * midR);
      dummy.rotation.set(0, -frontAngle, 0);
      dummy.updateMatrix();
      frontRimMesh.setMatrixAt(s, dummy.matrix);

      const railR = outerR + 0.04;
      const rx = Math.cos(theta) * railR;
      const rz = Math.sin(theta) * railR;
      railPoints.push(new THREE.Vector3(rx, y + 0.86, rz));
      stringerPoints.push(new THREE.Vector3(Math.cos(theta) * (outerR + 0.01), y - 0.03, Math.sin(theta) * (outerR + 0.01)));
      innerPoints.push(new THREE.Vector3(Math.cos(theta) * innerR, y - 0.02, Math.sin(theta) * innerR));

      if (s % 3 === 0 && bIndex < balusterCount) {
        dummy.position.set(rx, y + 0.43, rz);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        balusterMesh.setMatrixAt(bIndex++, dummy.matrix);
      }
    }

    treadMesh.instanceMatrix.needsUpdate = true;
    edgeMesh.instanceMatrix.needsUpdate = true;
    frontRimMesh.instanceMatrix.needsUpdate = true;
    balusterMesh.count = bIndex;
    balusterMesh.instanceMatrix.needsUpdate = true;
    stairGroup.add(treadMesh, edgeMesh, frontRimMesh, balusterMesh);

    /* 香槟金纤细螺旋扶手曲线 */
    const railCurve = new THREE.CatmullRomCurve3(railPoints);
    const railSegments = Math.min(420, Math.max(160, totalSteps * 3));
    const railGeo = new THREE.TubeGeometry(railCurve, railSegments, 0.026, 10, false);
    const railMesh = new THREE.Mesh(railGeo, goldMat);
    stairGroup.add(railMesh);

    /* 踏面外缘与内缘的酒红/香槟流线光带 */
    const stringerCurve = new THREE.CatmullRomCurve3(stringerPoints);
    const stringerGeo = new THREE.TubeGeometry(stringerCurve, railSegments, 0.014, 6, false);
    const wineRibbonMat = new THREE.MeshBasicMaterial({
      color: 0x8B0A1A,
      transparent: true,
      opacity: 0.78
    });
    const stringerMesh = new THREE.Mesh(stringerGeo, wineRibbonMat);
    stairGroup.add(stringerMesh);

    const innerCurve = new THREE.CatmullRomCurve3(innerPoints);
    const innerGeo = new THREE.TubeGeometry(innerCurve, railSegments, 0.012, 6, false);
    const innerRibbonMat = new THREE.MeshBasicMaterial({
      color: 0xD9BC8C,
      transparent: true,
      opacity: 0.36
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerRibbonMat);
    stairGroup.add(innerMesh);

    /* 漂浮微小光点（延续首屏红酒金粒质感） */
    const particleCount = 110;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    const pPhases = new Float32Array(particleCount);
    const colGold = new THREE.Color(0xD9BC8C);
    const colRed = new THREE.Color(0xC8102E);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      pPositions[i3] = (Math.random() - 0.5) * 14 + 0.5;
      pPositions[i3 + 1] = (Math.random() - 0.5) * 11;
      pPositions[i3 + 2] = (Math.random() - 0.5) * 9 - 0.5;
      const c = Math.random() < 0.58 ? colGold : colRed;
      pColors[i3] = c.r;
      pColors[i3 + 1] = c.g;
      pColors[i3 + 2] = c.b;
      pSpeeds[i] = 0.0022 + Math.random() * 0.0042;
      pPhases[i] = Math.random() * Math.PI * 2;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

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

    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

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
      stairGroup.rotation.y = f * anglePerWork;
      stairGroup.position.y = 0.15 + f * dropPerWork;
      updateDomCards(f, state.stageW, state.stageH);
    }

    function resize() {
      if (state.disposed) return;
      const rect = stage.getBoundingClientRect();
      state.stageW = Math.max(1, rect.width);
      state.stageH = Math.max(1, rect.height);
      camera.aspect = state.stageW / state.stageH;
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
      if (Math.abs(diff) > 1.5) {
        state.currentWorkFloat = state.targetWorkFloat;
      } else if (Math.abs(diff) < 0.0008) {
        state.currentWorkFloat = state.targetWorkFloat;
      } else {
        state.currentWorkFloat += diff * 0.24;
      }

      const t = time * 0.00045;
      camera.position.x = -0.35 + Math.sin(t) * 0.14;
      camera.position.y = 1.55 + Math.cos(t * 0.8) * 0.09;
      camera.lookAt(0.85, -0.35, 0);

      const posAttr = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        let y = posAttr.array[i3 + 1] + pSpeeds[i];
        if (y > 5.5) y = -5.5;
        posAttr.array[i3 + 1] = y;
        posAttr.array[i3] += Math.sin(t * 2.2 + pPhases[i]) * 0.0014;
      }
      posAttr.needsUpdate = true;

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
      treadGeo.dispose();
      treadMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      frontRimGeo.dispose();
      frontRimMat.dispose();
      balusterGeo.dispose();
      goldMat.dispose();
      railGeo.dispose();
      stringerGeo.dispose();
      wineRibbonMat.dispose();
      innerGeo.dispose();
      innerRibbonMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      spriteTex.dispose();
      renderer.dispose();
    }

    resize();
    return { resize, setWorkFloat, setVisible, dispose };
  }

  function setupScrollTrigger() {
    if (!window.gsap || !window.ScrollTrigger || !stage) return;
    window.gsap.registerPlugin(window.ScrollTrigger);

    const n = works.length;
    const scrollDistance = Math.max(120, n * 88);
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
