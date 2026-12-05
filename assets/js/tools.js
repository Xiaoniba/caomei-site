/* =============================================================
   tools.js · 工具页（瀑布流）
   卡片全部来自 site-config.js 的 tools 数组，加一条就多一张卡。
   ============================================================= */
(function () {
  "use strict";

  var CFG = window.SITE || {};
  var LIST = CFG.tools || [];
  var url = window.SiteUrl || function (p) { return p; };
  var ico = window.SiteIcon || function () { return ""; };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function hostOf(href) {
    if (!/^https?:/i.test(href || "")) return "站内页面";
    try { return new URL(href).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
  }

  function boot() {
    var grid = document.getElementById("tool-grid");
    if (!grid) return;

    var chipBox = document.getElementById("tool-cats");
    var input = document.getElementById("tool-search");
    var countEl = document.getElementById("tool-count");
    var state = { cat: "全部", q: "" };

    var cats = ["全部"];
    LIST.forEach(function (t) {
      var c = t.cat || "其它";
      if (cats.indexOf(c) === -1) cats.push(c);
    });

    function card(t) {
      var href = url(t.href);
      var ext = /^https?:/i.test(t.href || "") || t.external;
      return '<a class="tool-card" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
        '<div class="tc-top">' +
          '<span class="tc-icon">' + ico(t.icon || "doc", 19) + "</span>" +
          '<div class="tc-badges">' +
            (t.badge ? '<span class="tc-badge">' + esc(t.badge) + "</span>" : "") +
            '<span class="tc-kind">' + (ext ? "外部" : "站内") + "</span>" +
          "</div>" +
        "</div>" +
        "<h3>" + esc(t.name) + "</h3>" +
        "<p>" + esc(t.desc) + "</p>" +
        '<div class="tc-foot"><span>打开</span><span class="host">' + esc(hostOf(t.href)) + "</span></div>" +
      "</a>";
    }

    function paintChips() {
      if (!chipBox) return;
      chipBox.innerHTML = cats.map(function (c) {
        var n = c === "全部" ? LIST.length : LIST.filter(function (t) { return (t.cat || "其它") === c; }).length;
        return '<button type="button" class="chip' + (state.cat === c ? " is-active" : "") +
          '" data-cat="' + esc(c) + '">' + esc(c) + '<span class="cnt">' + n + "</span></button>";
      }).join("");
    }

    function paint() {
      var items = LIST.filter(function (t) {
        var okCat = state.cat === "全部" || (t.cat || "其它") === state.cat;
        var hay = (t.name + " " + t.desc + " " + (t.cat || "")).toLowerCase();
        var okQ = !state.q || hay.indexOf(state.q.toLowerCase()) > -1;
        return okCat && okQ;
      });

      if (countEl) countEl.textContent = items.length;

      grid.innerHTML = items.length ?
        items.map(card).join("") :
        '<div class="masonry-empty">这个分类下还没有工具。换个关键词，或者直接联系我们。</div>';
    }

    if (chipBox) {
      chipBox.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-cat]");
        if (!btn) return;
        state.cat = btn.getAttribute("data-cat");
        paintChips();
        paint();
      });
    }

    if (input) {
      input.addEventListener("input", function () {
        state.q = input.value.trim();
        paint();
      });
    }

    paintChips();
    paint();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
