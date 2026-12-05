#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build.py · 把 info/md/*.md 变成 info/ 下的静态文章页

用法（在站点根目录执行）：
    python3 tools/build.py

做三件事：
  1. info/<slug>.html      每篇文章一个可直接访问的静态页（SEO 友好，任何静态托管都能跑）
  2. assets/js/posts-data.js  文章索引，列表页和首页读它（无需服务器接口）
  3. sitemap.xml           站点地图
  4. 控制台输出一份清单

Markdown 支持：标题、段落、粗体/斜体、行内代码、链接、图片、
有序/无序列表、引用、分隔线、表格、围栏代码块。
文章开头的 --- 之间是元信息（title / date / category / tags / summary / minutes）。
"""

import json
import os
import re
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "info", "md")
INFO_DIR = os.path.join(ROOT, "info")
DATA_FILE = os.path.join(ROOT, "assets", "js", "posts-data.js")

# md 也可以放在别处（内网 NAS 的映射盘、同步盘、任意目录），用 --src 指过去：
#   python tools/build.py --src "Z:/caomei/posts"
#   python tools/build.py --src "//NAS/share/caomei/posts"
# 不传就是默认的 info/md（nasbuild.py 同步下来的那批）。
# 注意：正文里的图片请写成「相对 info/ 页面」的路径，如 ![图](img/<slug>/x.png)，
#       因为文章页固定输出在 info/ 目录下。
for _i, _a in enumerate(sys.argv):
    if _a == "--src" and _i + 1 < len(sys.argv):
        SRC_DIR = os.path.abspath(sys.argv[_i + 1])
    elif _a.startswith("--src="):
        SRC_DIR = os.path.abspath(_a.split("=", 1)[1])

SITE_NAME = "苏州草莓计划网络有限公司"
SITE_TITLE = "信息中心"

# 部署后换成真实域名，sitemap 会用到（不带结尾的 /）
SITE_URL = "https://www.caomei.it"

# 需要进 sitemap 的静态页（文章页与 about 由下方 posts 循环补上）
STATIC_PAGES = [
    ("index.html", "1.0"),
    ("tools.html", "0.8"),
    ("info.html", "0.8"),
    ("about.html", "0.6"),
    ("license.html", "0.6"),
]

# ---------------------------------------------------------------- 模板
PAGE = """<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>@@TITLE@@@@TITLE_SUFFIX@@ | @@SITE_NAME@@</title>
<meta name="description" content="@@DESC@@">
<meta name="theme-color" content="#f1f3f7">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%234f6ef7'/%3E%3Cpath d='M12 7.8c3.1 0 5.3 2.1 5.3 4.6 0 3.1-2.9 6.1-5.3 7.8-2.4-1.7-5.3-4.7-5.3-7.8 0-2.5 2.2-4.6 5.3-4.6Z' fill='white'/%3E%3Cpath d='M9.2 6.4 12 4.9l2.8 1.5' stroke='white' stroke-width='1.4' fill='none' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="stylesheet" href="@@BASE@@assets/css/base.css">
<link rel="stylesheet" href="@@BASE@@assets/css/pages.css">
<script>
(function () {
  try {
    var t = localStorage.getItem("caomei-theme");
    if (!t) t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
  } catch (e) {}
})();
</script>
</head>
<body data-page="@@PAGEKEY@@">

<header id="site-header" class="appbar"></header>

<main>
  <div class="wrap article-wrap">
    <article class="article">
      @@CRUMBS@@

      <header class="article-head">
        <h1>@@TITLE@@</h1>
        <div class="article-meta">
          <span>@@DATE@@</span>
          <span class="sep">·</span>
          <span>@@CAT@@</span>
          <span class="sep">·</span>
          <span>约 @@MINUTES@@ 分钟读完</span>
          @@TAGS@@
        </div>
      </header>

      <div class="prose">
@@CONTENT@@
      </div>
    </article>

    <div class="article-foot">
      @@BACK@@
      <div class="pager">@@PAGER@@</div>
    </div>
  </div>
</main>

<footer id="site-footer" class="footer"></footer>

<script src="@@BASE@@assets/config/site-config.js"></script>
<script src="@@BASE@@assets/js/posts-data.js"></script>
<script src="@@BASE@@assets/js/site.js" data-site-base="@@BASE@@" defer></script>
</body>
</html>
"""

JSONLD = """<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": @@HEADLINE@@,
  "datePublished": "@@DATE@@",
  "author": { "@type": "Organization", "name": "@@SITE_NAME@@" },
  "publisher": { "@type": "Organization", "name": "@@SITE_NAME@@" }
}
</script>
"""


# ---------------------------------------------------------------- Markdown
def esc(s: str) -> str:
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def inline(s: str) -> str:
    s = esc(s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", r'<img src="\2" alt="\1" loading="lazy">', s)
    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", s)
    return s


def split_row(line: str):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c.strip() for c in line.split("|")]


def is_block_start(s: str) -> bool:
    return bool(
        re.match(r"^#{1,4}\s", s)
        or s.startswith("```")
        or s.startswith(">")
        or s.startswith("|")
        or re.match(r"^[-*]\s+", s)
        or re.match(r"^\d+\.\s+", s)
        or re.match(r"^(-{3,}|\*{3,})$", s)
    )


def md_to_html(md: str) -> str:
    lines = md.replace("\r\n", "\n").split("\n")
    out, i = [], 0

    while i < len(lines):
        raw = lines[i]
        s = raw.strip()

        if not s:
            i += 1
            continue

        # 围栏代码块
        if s.startswith("```"):
            lang = s[3:].strip()
            i += 1
            buf = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            cls = ' class="lang-%s"' % lang if lang else ""
            out.append("<pre><code%s>%s</code></pre>" % (cls, esc("\n".join(buf))))
            continue

        # 标题
        m = re.match(r"^(#{1,4})\s+(.*)$", s)
        if m:
            lvl = len(m.group(1))
            lvl = 2 if lvl == 1 else lvl   # 正文不出现第二个 h1
            out.append("<h%d>%s</h%d>" % (lvl, inline(m.group(2)), lvl))
            i += 1
            continue

        # 分隔线
        if re.match(r"^(-{3,}|\*{3,})$", s):
            out.append("<hr>")
            i += 1
            continue

        # 引用
        if s.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1
            out.append("<blockquote><p>%s</p></blockquote>" % inline(" ".join(buf)))
            continue

        # 表格
        if s.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[\s:|-]+\|$", lines[i + 1].strip()):
            head = split_row(s)
            i += 2
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(split_row(lines[i]))
                i += 1
            th = "".join("<th>%s</th>" % inline(c) for c in head)
            body = ""
            for r in rows:
                body += "<tr>" + "".join("<td>%s</td>" % inline(c) for c in r) + "</tr>"
            out.append("<table><thead><tr>%s</tr></thead><tbody>%s</tbody></table>" % (th, body))
            continue

        # 无序列表
        if re.match(r"^[-*]\s+", s):
            items = []
            while i < len(lines) and re.match(r"^[-*]\s+", lines[i].strip()):
                items.append(re.sub(r"^[-*]\s+", "", lines[i].strip()))
                i += 1
            out.append("<ul>" + "".join("<li>%s</li>" % inline(x) for x in items) + "</ul>")
            continue

        # 有序列表
        if re.match(r"^\d+\.\s+", s):
            items = []
            while i < len(lines) and re.match(r"^\d+\.\s+", lines[i].strip()):
                items.append(re.sub(r"^\d+\.\s+", "", lines[i].strip()))
                i += 1
            out.append("<ol>" + "".join("<li>%s</li>" % inline(x) for x in items) + "</ol>")
            continue

        # 段落
        buf = [s]
        i += 1
        while i < len(lines) and lines[i].strip() and not is_block_start(lines[i].strip()):
            buf.append(lines[i].strip())
            i += 1
        out.append("<p>%s</p>" % inline(" ".join(buf)))

    return "\n".join(out)


# ---------------------------------------------------------------- 元信息
def parse_front_matter(text: str):
    meta = {}
    body = text
    if text.lstrip().startswith("---"):
        text = text.lstrip()
        end = text.find("\n---", 3)
        if end != -1:
            block = text[3:end]
            body = text[end + 4:]
            for line in block.split("\n"):
                if ":" in line:
                    k, v = line.split(":", 1)
                    meta[k.strip()] = v.strip()
    tags = meta.get("tags", "")
    meta["tags"] = [t.strip() for t in re.split(r"[,，]", tags) if t.strip()]
    return meta, body.strip()


def collect():
    posts = []
    if not os.path.isdir(SRC_DIR):
        print("找不到文章目录：%s" % SRC_DIR)
        print("  默认是 info/md（由 tools/nasbuild.py 从 NAS 同步）；要用别的目录，加 --src \"路径\"")
        sys.exit(1)
    for name in sorted(os.listdir(SRC_DIR)):
        if not name.endswith(".md"):
            continue
        path = os.path.join(SRC_DIR, name)
        with open(path, encoding="utf-8") as f:
            meta, body = parse_front_matter(f.read())
        slug = meta.get("slug") or name[:-3]
        posts.append({
            "slug": slug,
            "title": meta.get("title", slug),
            "date": meta.get("date", ""),
            "category": meta.get("category", "笔记"),
            "tags": meta["tags"],
            "summary": meta.get("summary", ""),
            "minutes": meta.get("minutes", "5"),
            # listed: false 的页面照样生成，但不进信息中心列表 / 首页资讯 / 上下篇
            "listed": meta.get("listed", "true").lower() not in ("false", "no", "0"),
            "body": body,
            "src": name,
        })
    for p in posts:
        p["url"] = "info/%s.html" % p["slug"]
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def crumbs(p):
    chev = '<span data-icon="chevron" data-icon-size="12"></span>'
    head = '<a href="../index.html">首页</a>' + chev
    tail = '<a href="../info.html">信息中心</a>' + chev + "<span>%s</span>" % esc(p["category"])
    return '<nav class="crumbs" aria-label="面包屑">' + head + tail + "</nav>"


def backlink(p):
    icon = '<span data-icon="arrow" data-icon-size="14" style="transform:rotate(180deg)"></span>'
    return '<a class="btn btn-outline btn-sm" href="../info.html">' + icon + "返回列表</a>"


def render(posts):
    os.makedirs(INFO_DIR, exist_ok=True)
    listed = [p for p in posts if p["listed"]]
    order = [p["slug"] for p in listed]
    for p in posts:
        i = order.index(p["slug"]) if p["slug"] in order else -1
        prev_p = listed[i - 1] if i > 0 else None          # 更新的一篇
        next_p = listed[i + 1] if i > -1 and i + 1 < len(listed) else None

        pager = ""
        if prev_p:
            pager += '<a href="%s.html"><span>← 更新</span>%s</a>' % (prev_p["slug"], prev_p["title"])
        if next_p:
            pager += '<a href="%s.html"><span>更早 →</span>%s</a>' % (next_p["slug"], next_p["title"])

        tags = "".join('<span class="tag">#%s</span>' % t for t in p["tags"])

        html = (PAGE
                .replace("@@BASE@@", "../")
                .replace("@@PAGEKEY@@", "info")
                .replace("@@CRUMBS@@", crumbs(p))
                .replace("@@BACK@@", backlink(p))
                .replace("@@TITLE@@", p["title"])
                .replace("@@DESC@@", p["summary"].replace('"', "&quot;"))
                .replace("@@CAT@@", p["category"])
                .replace("@@DATE@@", p["date"])
                .replace("@@MINUTES@@", str(p["minutes"]))
                .replace("@@TAGS@@", tags)
                .replace("@@CONTENT@@", md_to_html(p["body"]).replace("@@BASE@@", "../"))
                .replace("@@PAGER@@", pager)
                .replace("@@SITE_NAME@@", SITE_NAME)
                .replace("@@TITLE_SUFFIX@@", " · " + SITE_TITLE))

        html = html.replace("</head>", JSONLD
                            .replace("@@HEADLINE@@", json.dumps(p["title"], ensure_ascii=False))
                            .replace("@@DATE@@", p["date"])
                            .replace("@@SITE_NAME@@", SITE_NAME) + "</head>")

        out = os.path.join(INFO_DIR, p["slug"] + ".html")
        with open(out, "w", encoding="utf-8") as f:
            f.write(html)

    data = [{
        "slug": p["slug"],
        "title": p["title"],
        "summary": p["summary"],
        "date": p["date"],
        "category": p["category"],
        "tags": p["tags"],
        "minutes": int(p["minutes"]) if str(p["minutes"]).isdigit() else 5,
        "url": p["url"],
    } for p in listed]

    with open(DATA_FILE, "w", encoding="utf-8") as f:
        f.write("/* 本文件由 tools/build.py 自动生成，请勿手改。\n"
                "   新增文章：把 .md 放进 info/md/，然后执行 python3 tools/build.py\n"
                "   走 NAS 的话直接跑 python3 tools/nasbuild.py，它会自动同步再构建 */\n")
        f.write("window.POSTS = ")
        f.write(json.dumps(data, ensure_ascii=False, indent=2))
        f.write(";\n")


def write_sitemap(posts):
    rows = []
    for path, pri in STATIC_PAGES:
        rows.append("  <url><loc>%s/%s</loc><priority>%s</priority></url>" % (SITE_URL, path, pri))
    for p in posts:
        loc = "%s/info/%s.html" % (SITE_URL, p["slug"])
        rows.append('  <url><loc>%s</loc><lastmod>%s</lastmod><priority>0.6</priority></url>'
                    % (loc, p["date"]))
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + "\n".join(rows) + "\n</urlset>\n")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(xml)


def main():
    posts = collect()
    render(posts)
    write_sitemap(posts)
    print("构建完成 · %s" % date.today())
    print("  来源 %s" % SRC_DIR)
    print("  页面 %d 个 → info/" % len(posts))
    for p in posts:
        print("   · %s  %s  (%s)" % (p["date"], p["title"], p["category"]))
    print("  索引 → assets/js/posts-data.js")
    print("  站点地图 → sitemap.xml")


if __name__ == "__main__":
    main()
