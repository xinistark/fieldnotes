/* Knowledge v22 · lightweight lab interactions.
   No particle canvas, no cursor trail, no scroll repaint loop. */
(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const desktop = matchMedia("(min-width: 821px)");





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



  const tabbar = document.createElement("nav");
  tabbar.className = "ios-tabbar";
  tabbar.setAttribute("aria-label", "主要导航");
  const page = location.pathname.split("/").pop() || "index.html";
  const tabs = [
    ["index.html", "首页", '<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10v9h11v-9"/>'],
    ["blog.html", "博客", '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/>'],
    ["works.html", "作品", '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="m7 16 3.2-3.2 2.3 2.3L15 12l2 2"/><circle cx="9" cy="9" r="1.2"/>'],
    ["about.html", "关于", '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.2 3.6-4.8 7-4.8s5.8 1.6 7 4.8"/>'],
    ["workspace.html", "工作台", '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>']
  ];
  tabbar.innerHTML = tabs.map(([href, label, icon]) =>
    `<a href="${href}"${page === href ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span>${label}</span></a>`
  ).join("");
  document.body.append(tabbar);

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}), { once: true });
  }
})();
