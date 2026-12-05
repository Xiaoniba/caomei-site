/* =============================================================
   posts.js · 文章列表 / 首页资讯
   数据来自 assets/js/posts-data.js（由 tools/build.py 生成）
   ============================================================= */
(function () {
  "use strict";

  var RAW = window.POSTS || [];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function dir(el) {
    var d = el.getAttribute("data-post-dir");
    return d === null ? "" : d;
  }

  function link(el, p) {
    return dir(el) + p.slug + ".html";
  }

  /* ---------------- 首页：最新三篇 ---------------- */
  function homeCards() {
    var box = document.getElementById("home-posts");
    if (!box) return;
    if (!RAW.length) { box.parentNode.style.display = "none"; return; }

    // 条数：优先 HTML 上的 data-limit，没写就用 site-config 的 homePostsLimit
    var limit = parseInt(box.getAttribute("data-limit"), 10) ||
      (window.SITE && window.SITE.homePostsLimit) || 3;
    box.innerHTML = RAW.slice(0, limit).map(function (p) {
      return '<a class="post-card" href="' + esc(link(box, p)) + '">' +
        '<div class="pc-meta"><span class="pc-tag">' + esc(p.category) + "</span><span>" + esc(p.date) + "</span></div>" +
        "<h3>" + esc(p.title) + "</h3>" +
        "<p>" + esc(p.summary) + "</p>" +
        '<div class="pc-more"><span class="link-arrow">阅读全文 ' +
          '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m12.5 6 6 6-6 6"/></svg>' +
        "</span></div></a>";
    }).join("");
  }

  /* ---------------- 信息中心：列表 + 筛选 + 搜索 ---------------- */
  function list() {
    var box = document.getElementById("post-list");
    if (!box) return;

    var chipBox = document.getElementById("cat-filter");
    var searchBox = document.getElementById("post-search");
    var countEl = document.getElementById("post-count");
    var state = { cat: "全部", q: "" };

    // 分类统计
    var cats = ["全部"];
    RAW.forEach(function (p) { if (cats.indexOf(p.category) === -1) cats.push(p.category); });

    function paintChips() {
      if (!chipBox) return;
      chipBox.innerHTML = cats.map(function (c) {
        var n = c === "全部" ? RAW.length : RAW.filter(function (p) { return p.category === c; }).length;
        return '<button type="button" class="chip' + (state.cat === c ? " is-active" : "") +
          '" data-cat="' + esc(c) + '">' + esc(c) + '<span class="cnt">' + n + "</span></button>";
      }).join("");
    }

    function paintSidebar() {
      var side = document.getElementById("side-cats");
      if (!side) return;
      side.innerHTML = cats.map(function (c) {
        var n = c === "全部" ? RAW.length : RAW.filter(function (p) { return p.category === c; }).length;
        return '<button type="button" class="' + (state.cat === c ? "is-active" : "") + '" data-cat="' + esc(c) + '">' +
          esc(c) + '<span class="cnt">' + n + "</span></button>";
      }).join("");
    }

    function paint() {
      var items = RAW.filter(function (p) {
        var okCat = state.cat === "全部" || p.category === state.cat;
        var hay = (p.title + " " + p.summary + " " + p.tags.join(" ")).toLowerCase();
        var okQ = !state.q || hay.indexOf(state.q.toLowerCase()) > -1;
        return okCat && okQ;
      });

      if (countEl) countEl.textContent = items.length;

      if (!items.length) {
        box.innerHTML = '<div class="masonry-empty">没有匹配的文章，换个关键词试试。</div>';
        return;
      }

      box.innerHTML = items.map(function (p) {
        var tags = p.tags.map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("");
        var d = p.date ? p.date.split("-") : ["", "", ""];
        return '<a class="post-item" href="' + esc(link(box, p)) + '">' +
          '<div class="pi-date"><b>' + esc(d[2] || "") + "</b>" + esc(d[0] + "-" + d[1]) + "</div>" +
          "<div><h3>" + esc(p.title) + "</h3>" +
          "<p>" + esc(p.summary) + "</p>" +
          '<div class="pi-tags"><span class="tag">' + esc(p.category) + "</span>" + tags + "</div></div></a>";
      }).join("");
    }

    function bindCats(container) {
      if (!container) return;
      container.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-cat]");
        if (!btn) return;
        state.cat = btn.getAttribute("data-cat");
        paintChips(); paintSidebar(); paint();
      });
    }

    if (searchBox) {
      searchBox.addEventListener("input", function () {
        state.q = searchBox.value.trim();
        paint();
      });
    }

    bindCats(chipBox);
    bindCats(document.getElementById("side-cats"));
    paintChips(); paintSidebar(); paint();
  }

  function boot() {
    homeCards();
    list();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
