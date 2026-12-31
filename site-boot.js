(function () {
  "use strict";

  document.querySelectorAll("[data-copy-email]").forEach(button => {
    button.addEventListener("click", async () => {
      const email = button.dataset.copyEmail;
      const status = document.querySelector("[data-copy-status]");
      try {
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = "邮箱已复制：" + email;
      } catch (_) {
        if (status) status.textContent = "复制失败，请手动复制：" + email;
      }
    });
  });

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadController || refreshing) return;
        refreshing = true;
        location.reload();
      });
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then(registration => {
        registration.update().catch(() => {});
      }).catch(() => {});
    }, { once: true });
  }

  const loader = document.querySelector(".site-loader");
  if (loader) {
    const hide = () => {
      loader.classList.add("is-done");
      window.setTimeout(() => loader.remove(), 400);
    };
    if (document.readyState === "complete") hide();
    else window.addEventListener("load", hide, { once: true });
    window.setTimeout(hide, 1800);
  }

  const homeWorks = document.getElementById("home-works");
  const worksGrid = document.getElementById("works-grid");
  const works = Array.isArray(window.KNOWLEDGE_WORKS) ? window.KNOWLEDGE_WORKS : [];
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  if (homeWorks && works.length) {
    homeWorks.innerHTML = works.map(work =>
      '<article class="pf-work-card pf-reveal">' +
      '<div class="pf-work-cover"><img decoding="async" data-fallback src="' + esc(work.preview) +
      '" alt="' + esc(work.previewAlt) + '" loading="lazy"><span class="pf-cover-tag">' + esc(work.kicker) + "</span></div>" +
      '<div class="pf-work-body"><h3>' + esc(work.title) + "</h3><p>" + esc(work.summary) + "</p>" +
      '<p class="pf-work-outcome">' + esc(work.outcome) + "</p>" +
      '<p class="pf-work-meta">' + esc(work.meta) + "</p>" +
      '<a class="pf-work-link" href="' + esc(work.href) + '">' + esc(work.linkLabel) + ' <span aria-hidden="true">↗</span></a>' +
      "</div></article>"
    ).join("");
  }
  if (worksGrid && works.length) {
    worksGrid.innerHTML = works.map(work =>
      '<article class="side-card"><span class="kicker">' + esc(work.kicker) + "</span>" +
      '<img decoding="async" data-fallback class="work-preview" src="' + esc(work.preview) +
      '" alt="' + esc(work.previewAlt) + '" loading="lazy"><h3>' + esc(work.title) + "</h3>" +
      "<p>" + esc(work.summary) + "</p>" +
      '<p class="work-outcome">' + esc(work.outcome) + "</p>" +
      '<p class="post-meta">' + esc(work.meta) + "</p>" +
      '<a class="read-more" href="' + esc(work.href) + '">' + esc(work.linkLabel) + " ↗</a></article>"
    ).join("");
  }
})();
/* Shared back-to-top control */
(function () {
  "use strict";
  function init() {
    if (document.querySelector(".back-to-top")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top";
    button.setAttribute("aria-label", "回到顶部");
    button.title = "回到顶部";
    button.setAttribute("aria-hidden", "true");
    button.tabIndex = -1;
    button.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 14 6-6 6 6"/></svg>';
    document.body.appendChild(button);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ticking = false;
    let shown = false;
    function update() {
      ticking = false;
      const show = window.scrollY >= window.innerHeight * 0.95;
      if (show === shown) return;
      shown = show;
      button.classList.toggle("is-visible", show);
      button.setAttribute("aria-hidden", show ? "false" : "true");
      button.tabIndex = show ? 0 : -1;
      if (!show && document.activeElement === button) button.blur();
    }
    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    button.addEventListener("click", function () {
      if (reduced.matches) {
        const root = document.documentElement;
        const previous = root.style.getPropertyValue("scroll-behavior");
        root.style.setProperty("scroll-behavior", "auto");
        window.scrollTo(0, 0);
        if (previous) root.style.setProperty("scroll-behavior", previous);
        else root.style.removeProperty("scroll-behavior");
      } else {
        window.scrollTo({ top: 0, left: window.scrollX, behavior: "smooth" });
      }
      const main = document.querySelector("main") || document.body;
      const hadTabindex = main.hasAttribute("tabindex");
      if (!hadTabindex) {
        main.setAttribute("tabindex", "-1");
        main.addEventListener("blur", function () { main.removeAttribute("tabindex"); }, { once: true });
      }
      main.focus({ preventScroll: true });
    });
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    window.addEventListener("pageshow", update);
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
