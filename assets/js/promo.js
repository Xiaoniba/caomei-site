/* =============================================================
   promo.js · 广告位 / 咨询引导（独立模块）
   -------------------------------------------------------------
   页面里只要放一个挂载点：
     <div data-promo></div>
   内容全部来自 site-config.js 的 promo 段，这里不写死文案。

   以后要推产品 / 活动：改 promo.badge（标签）、promo.title、
   promo.desc、promo.points，再把 promo.meta 置空即可，
   三个页面同时生效，不用一页一页改。

   不依赖 site.js，单独引也能跑；配置读不到时不渲染。
   ============================================================= */
(function () {
  "use strict";

  var CFG = window.SITE || {};
  var script = document.currentScript;
  var BASE = window.SiteBase ||
    (script && script.getAttribute("data-site-base")) || "";

  /* 只带这个模块要用到的几个图标，保持文件独立 */
  var P = {
    phone: '<path d="M7 3.5h2l1.6 4-2 1.4a12 12 0 0 0 5.5 5.5l1.4-2 4 1.6v2a2.5 2.5 0 0 1-2.7 2.5C10.4 18 6 13.6 4.5 6.2A2.5 2.5 0 0 1 7 3.5Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    arrow: '<path d="M5 12h13"/><path d="m12.5 6 6 6-6 6"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20H5.5A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5"/>'
  };

  function icon(name, size) {
    var body = P[name] || P.doc;
    var s = size || 16;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true">' + body + "</svg>";
  }

  function url(p) {
    if (!p) return "#";
    if (/^(https?:)?\/\//i.test(p) || /^(mailto:|tel:|#|javascript:)/i.test(p)) return p;
    return BASE + p;
  }

  /* ---------------- 按钮 ---------------- */
  function actions(list) {
    return (list || []).map(function (a) {
      var href = "#", label = a.label || "";
      var c = CFG.contact || {};

      if (a.contact === "phone") {
        href = c.phone ? "tel:" + c.phone.replace(/\s/g, "") : "#";
        label = label || c.phone || "电话咨询";
      } else if (a.contact === "email") {
        href = c.email ? "mailto:" + c.email : "#";
        label = label || "发送邮件";
      } else {
        href = url(a.href);
      }

      var cls = a.style === "outline" ? "btn-outline"
        : a.style === "tonal" ? "btn-tonal" : "btn-primary";
      var target = a.external ? ' target="_blank" rel="noopener"' : "";

      return '<a class="btn ' + cls + '" href="' + href + '"' + target + ">" +
        (a.icon ? icon(a.icon, 16) : "") + "<span>" + label + "</span>" +
        (a.external ? icon("external", 13) : "") + "</a>";
    }).join("");
  }

  /* ---------------- 联系方式行（从 contact 里取） ----------------
     meta: ["phone", "email", "hours"]，留空数组则不显示这一行。
  ------------------------------------------------------------- */
  function metaLine(keys) {
    var c = CFG.contact || {};
    var out = (keys || []).map(function (k) {
      var v = c[k];
      if (!v) return "";
      if (k === "phone") {
        return '<span>' + icon("phone", 14) +
          '<a href="tel:' + String(v).replace(/\s/g, "") + '">' + v + "</a></span>";
      }
      if (k === "email") {
        return '<span>' + icon("mail", 14) +
          '<a href="mailto:' + v + '">' + v + "</a></span>";
      }
      if (k === "address") return "<span>" + icon("pin", 14) + v + "</span>";
      if (k === "hours") return "<span>" + icon("clock", 14) + v + "</span>";
      return "<span>" + icon("doc", 14) + v + "</span>";
    }).join("");
    return out ? '<div class="promo-meta">' + out + "</div>" : "";
  }

  function points(list) {
    if (!(list || []).length) return "";
    return '<div class="promo-points">' + list.map(function (t) {
      return "<span>" + icon("check", 14) + t + "</span>";
    }).join("") + "</div>";
  }

  /* ---------------- 渲染 ---------------- */
  function render(el) {
    var p = CFG.promo || {};
    if (p.enabled === false) { el.remove(); return; }

    var badge = p.badge ? '<span class="promo-badge">' + p.badge + "</span>" : "";
    var acts = actions(p.actions);
    var meta = metaLine(p.meta);

    el.innerHTML =
      '<div class="cta promo">' +
        '<div class="promo-main">' +
          badge +
          "<h2>" + (p.title || "") + "</h2>" +
          (p.desc ? "<p>" + p.desc + "</p>" : "") +
          points(p.points) +
          meta +
        "</div>" +
        (acts ? '<div class="cta-actions">' + acts + "</div>" : "") +
      "</div>";
  }

  function boot() {
    document.querySelectorAll("[data-promo]").forEach(render);
  }

  window.Promo = { render: render, init: boot };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
