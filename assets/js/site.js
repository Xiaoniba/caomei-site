/* =============================================================
   site.js · 公共运行时
   1) 图标库（内置 SVG，不依赖任何图标字体）
   2) 渲染头部（沿用 caomei-dufs 顶部样式）
   3) 渲染底部（基础信息）
   4) 亮/暗主题、移动端菜单、滚动阴影、进入视口动效
   -------------------------------------------------------------
   页面里只需要：
     <header id="site-header" class="appbar"></header>
     <footer id="site-footer" class="footer"></footer>
     <script src="assets/js/site.js" data-site-base="" defer></script>
   ============================================================= */
(function () {
  "use strict";

  var CFG = window.SITE || {};
  var script = document.currentScript || document.querySelector("script[data-site-base]");
  var BASE = (script && script.getAttribute("data-site-base")) || "";

  /* ---------------- 路径补全：站内路径自动带上层级前缀 ---------------- */
  function url(p) {
    if (!p) return "#";
    if (/^(https?:)?\/\//i.test(p) || /^(mailto:|tel:|#|javascript:)/i.test(p)) return p;
    return BASE + p;
  }

  /* ---------------- 图标 ---------------- */
  var P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/>',
    shield: '<path d="M12 3.2 5 6v5.2c0 4.3 2.9 7.6 7 9.6 4.1-2 7-5.3 7-9.6V6l-7-2.8Z"/><path d="m9 12 2.2 2.2L15.4 10"/>',
    tools: '<path d="M14.5 4.5a4 4 0 0 0 5 5l-9 9a2.5 2.5 0 0 1-3.5-3.5l9-9Z"/><path d="M5 19l-1.5 1.5"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    star: '<path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8l6-.8L12 3.5Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    phone: '<path d="M7 3.5h2l1.6 4-2 1.4a12 12 0 0 0 5.5 5.5l1.4-2 4 1.6v2a2.5 2.5 0 0 1-2.7 2.5C10.4 18 6 13.6 4.5 6.2A2.5 2.5 0 0 1 7 3.5Z"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
    arrow: '<path d="M5 12h13"/><path d="m12.5 6 6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    download: '<path d="M12 3.5v10.5"/><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/><path d="M4.5 20h15"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20H5.5A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    monitor: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 13 4-3.5"/><circle cx="12" cy="14" r="1.4"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10" rx="2.5"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"/>',
    plug: '<path d="M9 3v5M15 3v5"/><path d="M6.5 8h11v3a5.5 5.5 0 0 1-11 0V8Z"/><path d="M12 16.5V21"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.4 3.8 5.3 3.8 8.5S14.5 18.1 12 20.5c-2.5-2.4-3.8-5.3-3.8-8.5S9.5 5.9 12 3.5Z"/>',
    network: '<rect x="9.5" y="3.5" width="5" height="4.5" rx="1.2"/><rect x="3" y="16" width="5" height="4.5" rx="1.2"/><rect x="16" y="16" width="5" height="4.5" rx="1.2"/><path d="M12 8v4M12 12H5.5v4M12 12h6.5v4"/>',
    bug: '<rect x="6" y="7" width="12" height="12" rx="5"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7M3.5 11h2.5M18 11h2.5M4 16h2M18 16h2M9 19.5v1.5M15 19.5v1.5"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h8M17.5 12v3M20 12v2.5"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM19 14h1M14 19h1M17.5 19H20v1"/>',
    server: '<rect x="3.5" y="4" width="17" height="6" rx="1.8"/><rect x="3.5" y="14" width="17" height="6" rx="1.8"/><path d="M7 7h.01M7 17h.01"/>',
    cloud: '<path d="M7 18h9.5a3.5 3.5 0 0 0 .4-7 5.5 5.5 0 0 0-10.5-1.2A3.9 3.9 0 0 0 7 18Z"/>',
    wrench: '<path d="M15 4.5a4 4 0 0 0 4.8 4.8L9.5 20.5a2.7 2.7 0 1 1-3.8-3.8L17 5.4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M17.5 20a5.6 5.6 0 0 0-1.6-4"/>',
    cpu: '<rect x="8" y="8" width="8" height="8" rx="1.5"/><path d="M4 10h4M4 14h4M16 10h4M16 14h4M10 4v4M14 4v4M10 16v4M14 16v4"/>',
    layers: '<path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z"/><path d="m4 12 8 4.5 8-4.5M4 16.5 12 21l8-4.5"/>',
    link: '<path d="M9.4 14.6 14.6 9.4"/><path d="M12.9 7.1l1.8-1.8a3.4 3.4 0 0 1 4.8 4.8l-1.8 1.8"/><path d="M11.1 16.9l-1.8 1.8a3.4 3.4 0 0 1-4.8-4.8l1.8-1.8"/>',
    activity: '<path d="M3 12h4l2.6-7 4.4 14 2.6-7H21"/>',
    database: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>'
  };

  function icon(name, size) {
    var body = P[name] || P.doc;
    var s = size || 18;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      body + "</svg>";
  }

  window.SiteIcon = icon;
  window.SiteUrl = url;
  window.SiteBase = BASE;

  /* ---------------- 头部 ---------------- */
  // 文字 LOGO：把域名后缀（.IT）染成主题色
  function brandText(name) {
    var i = (name || "").lastIndexOf(".");
    if (i < 1) return name || "";
    return name.slice(0, i) + '<span class="brand-accent">' + name.slice(i) + "</span>";
  }

  function renderHeader(el) {
    var b = CFG.brand || {};
    var nav = CFG.nav || [];
    var page = document.body.getAttribute("data-page") || "";

    // 有图片就用图片，否则用文字 LOGO（caomei.IT）
    var mark = b.logo ?
      '<span class="brand-logo"><img src="' + url(b.logo) + '" alt=""></span>' : "";

    var navHtml = nav.map(function (n) {
      var cls = n.key === page ? ' class="is-active"' : "";
      var target = n.external ? ' target="_blank" rel="noopener"' : "";
      return '<a href="' + url(n.href) + '"' + cls + target + ">" +
        (n.icon ? icon(n.icon, 16) : "") + "<span>" + n.label + "</span>" +
        (n.external ? '<span class="ext">' + icon("external", 11) + "</span>" : "") + "</a>";
    }).join("");

    el.innerHTML =
      '<div class="appbar-inner">' +
        '<a class="brand" href="' + url("index.html") + '" aria-label="' + (b.fullName || b.name || "") + '">' +
          mark +
          '<span class="brand-text">' +
            '<span class="brand-title">' + brandText(b.name || "") + "</span>" +
            (b.subtitle ? '<span class="brand-sub">' + b.subtitle + "</span>" : "") +
          "</span>" +
        "</a>" +
        '<nav class="nav" aria-label="主导航">' + navHtml + "</nav>" +
        '<div class="appbar-actions">' +
          '<div class="search">' +
            icon("search", 16) +
            '<input type="search" id="site-search" placeholder="搜索文章 / 工具" aria-label="站内搜索" autocomplete="off">' +
            '<button class="clear-btn" type="button" aria-label="清空">' + icon("close", 14) + "</button>" +
          "</div>" +
          '<button class="icon-btn" id="theme-toggle" type="button" aria-label="切换深浅色"></button>' +
          '<button class="icon-btn menu-btn" id="menu-toggle" type="button" aria-label="打开菜单" aria-expanded="false">' +
            icon("menu", 20) +
          "</button>" +
        "</div>" +
      "</div>" +
      '<div class="nav-mobile" id="nav-mobile">' + navHtml + "</div>";
  }

  /* ---------------- 底部（左版权 / 右品牌字） ---------------- */
  function renderFooter(el) {
    var b = CFG.brand || {};
    var f = CFG.footer || {};
    var year = new Date().getFullYear();

    var line = f.copyright || ("© " + year + " " + (b.fullName || b.name || ""));
    var tail = (f.icp || f.police) ?
      '<span class="fb-sep">·</span>' +
      (f.icp ? '<a href="https://beian.miit.gov.cn" target="_blank" rel="noopener">' + f.icp + "</a>" : "") +
      (f.police ? '<span class="fb-sep">·</span><a href="https://beian.mps.gov.cn" target="_blank" rel="noopener">' + f.police + "</a>" : "") :
      "";

    var mark = f.brand === "" ? "" :
      '<a class="footer-brand" href="' + url("index.html") + '">' +
        brandText(f.brand || b.name || "caomei.IT") + "</a>";

    el.innerHTML = '<div class="wrap"><div class="footer-bar">' +
      "<span>" + line + tail + "</span>" + mark +
      "</div></div>";
  }

  /* ---------------- 站内搜索 ----------------
     索引 = 文章（posts-data.js）+ 工具卡片 + 导航页面，全部来自本地数据，
     不需要后端。只在桌面端（>1000px）出现；移动端不提供搜索，抽屉里只有菜单。
  --------------------------------------------- */
  function buildIndex() {
    var out = [];
    (window.POSTS || []).forEach(function (p) {
      out.push({ kind: "文章", title: p.title, desc: p.summary, href: p.url, icon: "doc", cat: p.category });
    });
    (CFG.tools || []).forEach(function (t) {
      out.push({ kind: "工具", title: t.name, desc: t.desc, href: t.href, icon: t.icon || "tools", external: t.external });
    });
    (CFG.nav || []).forEach(function (n) {
      out.push({ kind: "页面", title: n.label, desc: "", href: n.href, icon: n.icon || "doc", external: n.external });
    });
    return out;
  }

  function mountSearch(box, input) {
    if (!box || !input) return;
    var INDEX = buildIndex();
    var pop = document.createElement("div");
    pop.className = "search-pop";
    pop.setAttribute("role", "listbox");
    box.appendChild(pop);

    var active = -1;

    function rank(item, q) {
      var t = item.title.toLowerCase(), d = (item.desc || "").toLowerCase();
      if (t === q) return 0;
      if (t.indexOf(q) === 0) return 1;
      if (t.indexOf(q) > -1) return 2;
      if (d.indexOf(q) > -1) return 3;
      if ((item.cat || "").toLowerCase().indexOf(q) > -1) return 4;
      return -1;
    }

    function row(it, i) {
      var target = it.external ? ' target="_blank" rel="noopener"' : "";
      return '<a class="sp-item" role="option" href="' + url(it.href) + '"' + target + ' data-i="' + i + '">' +
        '<span class="sp-ico">' + icon(it.icon, 16) + "</span>" +
        '<span class="sp-body"><span class="sp-title">' + it.title + "</span>" +
          (it.desc ? '<span class="sp-desc">' + it.desc + "</span>" : "") +
        "</span>" +
        '<span class="sp-kind">' + it.kind + "</span>" +
      "</a>";
    }

    function paint(list, quick) {
      if (quick) {
        pop.innerHTML = '<div class="sp-group">快速前往</div>' + list.map(row).join("");
      } else if (!list.length) {
        pop.innerHTML = '<div class="sp-empty">没有匹配「' + input.value.trim() + '」的内容</div>';
      } else {
        pop.innerHTML = list.map(row).join("") +
          '<div class="sp-foot">Enter 打开第一条 · Esc 关闭</div>';
      }
      active = -1;
      pop.classList.add("is-open");
    }

    function quick() {
      var items = INDEX.filter(function (x) { return x.kind === "页面"; });
      paint(items, true);
    }

    function run() {
      var q = input.value.trim().toLowerCase();
      box.classList.toggle("has-val", !!input.value);
      if (!q) { quick(); return; }
      var hits = INDEX.map(function (x) { return { x: x, s: rank(x, q) }; })
        .filter(function (r) { return r.s > -1; })
        .sort(function (a, b) { return a.s - b.s; });

      // 同一地址只留一条（工具卡片和导航项可能指向同一页）
      var seen = {};
      hits = hits.filter(function (r) {
        if (seen[r.x.href]) return false;
        seen[r.x.href] = 1;
        return true;
      }).slice(0, 8).map(function (r) { return r.x; });

      paint(hits, false);
    }

    function close() {
      pop.classList.remove("is-open");
      active = -1;
      box.classList.remove("is-open");
    }

    input.addEventListener("focus", run);
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) {
      var items = pop.querySelectorAll(".sp-item");
      if (e.key === "Escape") { input.blur(); close(); return; }
      if (!items.length) {
        if (e.key === "Enter") { e.preventDefault(); input.blur(); close(); }
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        active = e.key === "ArrowDown" ?
          (active + 1) % items.length : (active - 1 + items.length) % items.length;
        items.forEach(function (el, i) { el.classList.toggle("is-active", i === active); });
        if (items[active].scrollIntoView) items[active].scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        (items[active] || items[0]).click();
        input.blur();
        close();
      }
    });

    // 清空按钮（桌面）
    var clr = box.querySelector(".clear-btn");
    if (clr) {
      clr.addEventListener("click", function () {
        input.value = "";
        input.focus();
        run();
      });
    }

    // 点击面板里的项后收起
    pop.addEventListener("click", function (e) {
      if (e.target.closest(".sp-item")) close();
    });

    document.addEventListener("click", function (e) {
      if (!box.contains(e.target)) close();
    });

    // 移动端抽屉里点搜索时不要被抽屉的“点外部关闭”误伤
    input.addEventListener("click", function (e) { e.stopPropagation(); });
    input.addEventListener("mousedown", function (e) { e.stopPropagation(); });

    var form = box.closest("form");
    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  function initSearch() {
    // 只有桌面端渲染搜索框；移动端没有这个节点，mountSearch 会直接返回
    mountSearch(document.querySelector(".appbar .search"), document.getElementById("site-search"));
  }

  /* ---------------- 主题 ---------------- */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }

  function paintThemeBtn(btn) {
    if (!btn) return;
    var dark = currentTheme() === "dark";
    btn.innerHTML = icon(dark ? "sun" : "moon", 19);
    btn.setAttribute("aria-label", dark ? "切换到浅色" : "切换到深色");
  }

  function initTheme() {
    var btn = document.getElementById("theme-toggle");
    paintThemeBtn(btn);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("caomei-theme", next); } catch (e) {}
      paintThemeBtn(btn);
    });
  }

  /* ---------------- 移动端菜单 ---------------- */
  function initMenu() {
    var btn = document.getElementById("menu-toggle");
    var panel = document.getElementById("nav-mobile");
    if (!btn || !panel) return;

    function close() {
      panel.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      btn.innerHTML = icon("menu", 20);
    }

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = panel.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      btn.innerHTML = icon(open ? "close" : "menu", 20);
    });

    document.addEventListener("click", function (e) {
      if (!panel.contains(e.target) && e.target !== btn) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1000) close();
    });
  }

  /* ---------------- 滚动阴影 ---------------- */
  function initScroll() {
    var bar = document.querySelector(".appbar");
    if (!bar) return;
    var onScroll = function () {
      bar.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- 进入视口动效 ---------------- */
  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var d = el.getAttribute("data-reveal-delay");
        if (d) el.style.transitionDelay = d + "ms";
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- 图标占位 & 联系信息填充 ----------------
     页面里写 <span data-icon="shield" data-icon-size="22"></span> 即可出图标；
     写 <span data-contact="phone"></span> 自动填配置里的电话（<a> 会补 tel: / mailto:）。
  ---------------------------------------------------------- */
  function hydrate() {
    document.querySelectorAll("[data-icon]").forEach(function (el) {
      el.innerHTML = icon(el.getAttribute("data-icon"), parseInt(el.getAttribute("data-icon-size"), 10) || 18);
    });

    var c = CFG.contact || {};
    document.querySelectorAll("[data-contact]").forEach(function (el) {
      var k = el.getAttribute("data-contact");
      var v = c[k];
      if (!v) return;
      if (el.tagName === "A") {
        if (k === "phone") el.setAttribute("href", "tel:" + v.replace(/\s/g, ""));
        if (k === "email") el.setAttribute("href", "mailto:" + v);
      }
      el.textContent = v;
    });

    // 只改链接、保留内部图标：<a data-contact-href="phone">…</a>
    document.querySelectorAll("[data-contact-href]").forEach(function (el) {
      var k = el.getAttribute("data-contact-href");
      var v = c[k];
      if (!v) return;
      if (k === "phone") el.setAttribute("href", "tel:" + v.replace(/\s/g, ""));
      else if (k === "email") el.setAttribute("href", "mailto:" + v);
      else el.setAttribute("href", v);
    });

    document.querySelectorAll("[data-brand]").forEach(function (el) {
      var k = el.getAttribute("data-brand");
      var b = CFG.brand || {};
      if (b[k]) el.textContent = b[k];
    });
  }

  /* ---------------- 装载 ---------------- */
  function boot() {
    var head = document.getElementById("site-header");
    var foot = document.getElementById("site-footer");
    if (head) renderHeader(head);
    if (foot) renderFooter(foot);
    hydrate();
    initTheme();
    initSearch();
    initMenu();
    initScroll();
    initReveal();

    // 高亮当前页首屏的导航外链（比如首页锚点滚动时）
    document.dispatchEvent(new CustomEvent("site:ready"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
