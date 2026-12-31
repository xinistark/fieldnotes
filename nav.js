/* Knowledge v19 morphing navigation.
   Hover previews, click pins, second click closes. Keyboard and mobile
   accordions keep focus predictable. */
(function () {
  "use strict";

  const nav = document.querySelector("[data-k-nav]");
  if (!nav) return;

  const panel = nav.querySelector(".k-nav-panel");
  const triggers = [...nav.querySelectorAll("[data-nav-trigger]")];
  const panes = [...nav.querySelectorAll("[data-nav-pane]")];
  const burger = nav.querySelector(".k-nav-burger");
  const mobile = nav.querySelector(".k-nav-mobile");
  let active = "";
  let pinned = false;
  let closeTimer = 0;
  let lastTrigger = null;

  const paneFor = name => panes.find(pane => pane.dataset.navPane === name);
  const triggerFor = name => triggers.find(trigger => trigger.dataset.navTrigger === name);

  function placePanel() {
    if (!panel || !active) return;
    const trigger = triggerFor(active);
    if (!trigger) return;
    const navBox = nav.getBoundingClientRect();
    const box = trigger.getBoundingClientRect();
    const width = Math.min(560, window.innerWidth - 32);
    panel.style.width = width + "px";
    let left = box.left - navBox.left + box.width / 2 - width / 2;
    left = Math.max(16, Math.min(left, window.innerWidth - width - 16));
    panel.style.left = left + "px";
    panel.style.right = "auto";
  }

  function open(name, options) {
    const opts = options || {};
    window.clearTimeout(closeTimer);
    active = name;
    pinned = Boolean(opts.pin);
    lastTrigger = triggerFor(name) || lastTrigger;
    nav.classList.add("is-open");
    triggers.forEach(trigger => {
      trigger.setAttribute("aria-expanded", String(trigger.dataset.navTrigger === name));
    });
    panes.forEach(pane => {
      const selected = pane.dataset.navPane === name;
      pane.classList.toggle("is-active", selected);
      pane.setAttribute("aria-hidden", String(!selected));
      pane.querySelectorAll("a").forEach(link => {
        if (selected) link.removeAttribute("tabindex");
        else link.setAttribute("tabindex", "-1");
      });
    });
    if (panel) panel.setAttribute("aria-hidden", "false");
    placePanel();
  }

  function close(options) {
    const opts = options || {};
    window.clearTimeout(closeTimer);
    active = "";
    pinned = false;
    nav.classList.remove("is-open");
    triggers.forEach(trigger => trigger.setAttribute("aria-expanded", "false"));
    panes.forEach(pane => {
      pane.classList.remove("is-active");
      pane.setAttribute("aria-hidden", "true");
      pane.querySelectorAll("a").forEach(link => link.setAttribute("tabindex", "-1"));
    });
    if (panel) panel.setAttribute("aria-hidden", "true");
    if (opts.restoreFocus && lastTrigger) lastTrigger.focus();
  }

  function scheduleClose() {
    if (pinned) return;
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (!pinned && !nav.contains(document.activeElement)) close();
    }, 190);
  }

  triggers.forEach(trigger => {
    const name = trigger.dataset.navTrigger;
    trigger.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      if (active !== name && panes.some(pane => pane.contains(document.activeElement))) return;
      open(name, { pin: pinned && active === name });
    });
    trigger.addEventListener("click", event => {
      lastTrigger = trigger;
      if (event.pointerType !== "touch" && active === name && !pinned) {
        open(name, { pin: true });
        return;
      }
      if (active === name) close();
      else open(name, { pin: true });
    });
    trigger.addEventListener("keydown", event => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        if (event.key !== "Enter" && event.key !== " ") event.preventDefault();
        if (event.key === "ArrowDown") {
          open(name, { pin: true });
          const first = paneFor(name)?.querySelector("a");
          if (first) first.focus();
        }
      }
    });
  });

  nav.addEventListener("pointerenter", () => window.clearTimeout(closeTimer));
  nav.addEventListener("pointerleave", event => {
    if (event.pointerType !== "touch") scheduleClose();
  });
  nav.addEventListener("focusout", event => {
    if (!nav.contains(event.relatedTarget) && event.relatedTarget) close();
  });
  document.addEventListener("pointerdown", event => {
    if (active && !nav.contains(event.target)) close();
    if (nav.classList.contains("is-mobile-open") && !nav.contains(event.target)) {
      setMobile(false);
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if (nav.classList.contains("is-mobile-open")) {
        setMobile(false);
        if (burger) burger.focus();
      } else if (active) {
        close({ restoreFocus: true });
      }
    }
  });

  panes.forEach(pane => {
    const links = [...pane.querySelectorAll("a")];
    links.forEach((link, index) => {
      link.addEventListener("keydown", event => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          links[(index + 1) % links.length].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          links[(index - 1 + links.length) % links.length].focus();
        } else if (event.key === "Home") {
          event.preventDefault();
          links[0].focus();
        } else if (event.key === "End") {
          event.preventDefault();
          links[links.length - 1].focus();
        }
      });
      link.addEventListener("click", () => close());
    });
  });

  function setMobile(openMobile) {
    nav.classList.toggle("is-mobile-open", openMobile);
    document.documentElement.style.overflow = openMobile ? "hidden" : "";
    if (burger) burger.setAttribute("aria-expanded", String(openMobile));
    if (mobile) {
      mobile.setAttribute("aria-hidden", String(!openMobile));
      mobile.inert = !openMobile;
    }
    if (openMobile) close();
  }
  if (burger) {
    burger.addEventListener("click", () => {
      setMobile(!nav.classList.contains("is-mobile-open"));
    });
  }
  nav.querySelectorAll("[data-mobile-trigger]").forEach(trigger => {
    trigger.addEventListener("click", () => {
      const section = trigger.closest(".k-nav-mobile-section");
      const willOpen = !section.classList.contains("is-open");
      nav.querySelectorAll(".k-nav-mobile-section").forEach(item => {
        item.classList.remove("is-open");
        item.querySelector("[data-mobile-trigger]")
          ?.setAttribute("aria-expanded", "false");
        const links = item.querySelector(".k-nav-mobile-links");
        if (links) links.inert = true;
      });
      section.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
      const links = section.querySelector(".k-nav-mobile-links");
      if (links) links.inert = !willOpen;
    });
  });
  nav.querySelectorAll(".k-nav-mobile a").forEach(link => {
    link.addEventListener("click", () => setMobile(false));
  });

  const syncScrolled = () => {
    const banner = document.querySelector(".nature-hero, .page-banner, .project-hero");
    const pastBanner = banner ? banner.getBoundingClientRect().bottom <= 72 : window.scrollY > 24;
    nav.classList.toggle("is-scrolled", pastBanner);
  };
  window.addEventListener("scroll", syncScrolled, { passive: true });
  window.addEventListener("resize", () => {
    placePanel();
    if (window.innerWidth > 980 && nav.classList.contains("is-mobile-open")) setMobile(false);
  });
  syncScrolled();
  close();
  setMobile(false);
  nav.querySelectorAll(".k-nav-mobile-links").forEach(links => { links.inert = true; });

  /* Image fallback: keep the gradient surface if a local asset ever fails. */
  document.querySelectorAll("img[data-fallback]").forEach(img => {
    const markBroken = () => img.classList.add("is-broken");
    img.addEventListener("error", markBroken);
    if (img.complete && img.naturalWidth === 0) markBroken();
  });
})();
