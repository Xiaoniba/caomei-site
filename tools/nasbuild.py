#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
nasbuild.py · 从 NAS 的 HTTP 目录构建文章

做什么：
  1. 读 NAS 目录（dufs 的 ?json，拿不到就退化成解析目录页 HTML）
  2. 下载每篇 .md 到 info/md/，顺带把文中引用的图片抓到 info/img/<slug>/
  3. 把 md 里的图片路径改写成站内路径，再交给 build.py 生成
     info/<slug>.html、assets/js/posts-data.js、sitemap.xml

用法（在站点根目录）：
  python tools/nasbuild.py
  python tools/nasbuild.py --url "http://home.caomei.it:15000/105信息中心/"
  python tools/nasbuild.py --refresh        # 图片全部重下，忽略本地缓存
  python tools/nasbuild.py --no-images      # 只同步文字，不碰图片
  python tools/nasbuild.py --dry-run        # 只列出会拉哪些文件，不写盘
  python tools/nasbuild.py --keep-old       # 保留 NAS 上已删除文章的旧页面

说明：
  · NAS 拉不到时直接退出，不会动现有站点文件。
  · 所有构建产物都在 info/ 里：文章页 info/*.html、md 缓存 info/md/、图片 info/img/<slug>/。
  · 清单在 info/.build/nas/manifest.json（构建缓存，随 info/ 一起存放，删了会自动重建）。
  · NAS 上的测试稿 / 草稿，把文件名写进 info/.nasignore（一行一个）即可跳过。
"""

import argparse
import json
import os
import re
import shutil
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))

import build  # 复用 md 解析、模板渲染、sitemap

DEFAULT_URL = "http://home.caomei.it:15000/105信息中心/"

WORK_DIR = os.path.join(ROOT, "info", ".build", "nas")   # 临时目录 + 清单，跟着 info/ 一起走
MD_DIR = os.path.join(ROOT, "info", "md")          # 从 NAS 同步下来的 md（构建源）
STAGE_DIR = os.path.join(WORK_DIR, "stage")        # 先下到这里，全部成功再替换 MD_DIR
MANIFEST = os.path.join(WORK_DIR, "manifest.json")
IGNORE_FILE = os.path.join(ROOT, "info", ".nasignore")   # 每行一个文件名，# 开头是注释

# 图片落在 info/img/<slug>/<文件名>，文章页在 info/<slug>.html，
# 所以正文里写的相对路径就是 img/<slug>/<文件名>（同一层目录，不用 ../）。
IMG_ROOT = os.path.join(ROOT, "info", "img")
IMG_MD_PREFIX = "img"                              # 写进 md 的前缀（相对 info/ 页面）
IMG_SITE_PREFIX = "info/img"                       # 清单里记的前缀（相对站点根）

UA = "caomei-nasbuild/1.0 (+https://www.caomei.it)"

IMG_MD_RE = re.compile(r"!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?\s*(?:\"[^\"]*\")?\s*\)")
IMG_HTML_RE = re.compile(r'(<img\b[^>]*?\bsrc=")([^"]+)(")', re.I)
REMOTE_RE = re.compile(r"^(?:[a-z]+:|//|#)", re.I)


# ---------------------------------------------------------------- 网络

def ascii_url(u):
    """把中文 / 空格等转成 %XX，已编码的 % 不重复编码。"""
    return urllib.parse.quote(u, safe=":/?#[]@!$&'()*+,;=%")


def fetch(url, method="GET", timeout=25, binary=False):
    req = urllib.request.Request(ascii_url(url), headers={"User-Agent": UA}, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        raw = r.read()
        if method == "HEAD" or binary:
            return raw, r.headers
        return raw.decode("utf-8", "replace"), r.headers


def load_ignore():
    """NAS 目录里不想发布到网站的文件（测试稿、草稿）。"""
    if not os.path.isfile(IGNORE_FILE):
        return set()
    out = set()
    with open(IGNORE_FILE, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#"):
                out.add(line)
    return out


def list_files(dir_url, timeout=20):
    """返回 [{name, size, mtime}]，只取文件（含 .md 与图片目录无法列，故只列当前层）。"""
    base = dir_url if dir_url.endswith("/") else dir_url + "/"
    try:
        txt, _ = fetch(base + "?json", timeout=timeout)
        obj = json.loads(txt)
        out = []
        for p in obj.get("paths", []):
            if p.get("path_type") != "File":
                continue
            out.append({
                "name": p.get("name", ""),
                "size": int(p.get("size") or 0),
                "mtime": int(p.get("mtime") or 0),
            })
        return out
    except Exception as e:
        print("  ! JSON 列表不可用（%s），改用目录页解析" % e)
        html, _ = fetch(base, timeout=timeout)
        names = re.findall(r'<a href="([^"]+\.md)"', html, re.I)
        return [{"name": urllib.parse.unquote(n), "size": 0, "mtime": 0} for n in names]


def download(url, dest, expect_size=0, refresh=False):
    """下载到 dest。已存在且大小一致就跳过，返回 'skip' / 'saved'。"""
    if not refresh and os.path.isfile(dest) and expect_size:
        try:
            _, h = fetch(url, method="HEAD", timeout=15)
            remote = int(h.get("Content-Length") or 0)
            if remote and remote == os.path.getsize(dest):
                return "skip"
        except Exception:
            pass
    if not refresh and os.path.isfile(dest) and not expect_size and os.path.getsize(dest) > 0:
        return "skip"

    raw, _ = fetch(url, binary=True)
    os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
    with open(dest, "wb") as f:
        f.write(raw)
    return "saved"


# ---------------------------------------------------------------- 图片

def safe_name(name):
    name = urllib.parse.unquote(name or "")
    name = os.path.basename(name)
    name = re.sub(r'[\\/:*?"<>|\r\n\t]', "_", name).strip(" .")
    return name or "image"


def strip_query(src):
    return urllib.parse.urlsplit(src).path


def grab_image(src, md_url, slug, seen, refresh, stats):
    """下载一张图，返回相对 info/ 页面的路径（如 img/<slug>/x.png）；失败返回 None。"""
    if REMOTE_RE.match(src) or src.startswith("data:"):
        return None

    name = safe_name(strip_query(src))
    # 同一篇文章里两个不同来源重名时，加序号
    key = (slug, name)
    if key in seen and seen[key] != src:
        stem, ext = os.path.splitext(name)
        i = 2
        while (slug, "%s-%d%s" % (stem, i, ext)) in seen:
            i += 1
        name = "%s-%d%s" % (stem, i, ext)
    seen[key] = src

    remote = urllib.parse.urljoin(md_url, src)
    dest = os.path.join(IMG_ROOT, slug, name)
    rel = "%s/%s/%s" % (IMG_MD_PREFIX, slug, name)

    try:
        how = download(remote, dest, refresh=refresh)
        stats[how] = stats.get(how, 0) + 1
        if how == "saved":
            print("    + 图片 %s" % rel)
        return rel
    except Exception as e:
        print("    ! 图片失败 %s（%s）" % (src, e))
        stats["failed"] = stats.get("failed", 0) + 1
        return None


def rewrite_images(text, md_url, slug, seen, refresh, stats):
    def md_repl(m):
        alt, src = m.group(1), m.group(2).strip()
        rel = grab_image(src, md_url, slug, seen, refresh, stats)
        if not rel:
            return m.group(0)
        return "![%s](%s)" % (alt, rel)

    def html_repl(m):
        src = m.group(2).strip()
        rel = grab_image(src, md_url, slug, seen, refresh, stats)
        if not rel:
            return m.group(0)
        return m.group(1) + rel + m.group(3)

    text = IMG_MD_RE.sub(md_repl, text)
    return IMG_HTML_RE.sub(html_repl, text)


# ---------------------------------------------------------------- 清单 / 清理

def load_manifest():
    try:
        with open(MANIFEST, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def save_manifest(data):
    os.makedirs(WORK_DIR, exist_ok=True)
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def prune(old, new_posts, new_images):
    """删除上次生成、这次没有的文章页与图片。"""
    removed = []
    for slug in old.get("posts", []):
        if slug in new_posts:
            continue
        page = os.path.join(build.INFO_DIR, slug + ".html")
        if os.path.isfile(page):
            os.remove(page)
            removed.append("info/%s.html" % slug)

    keep = set(os.path.normpath(os.path.join(ROOT, p)) for p in new_images)
    for p in old.get("images", []):
        full = os.path.normpath(os.path.join(ROOT, p))
        if full in keep or not os.path.isfile(full):
            continue
        os.remove(full)
        removed.append(p)

        # 清掉空目录
        d = os.path.dirname(full)
        try:
            if os.path.isdir(d) and not os.listdir(d):
                os.rmdir(d)
        except OSError:
            pass

    for r in removed:
        print("  - 清理 %s" % r)
    return removed


# ---------------------------------------------------------------- 主流程

def main():
    ap = argparse.ArgumentParser(description="从 NAS 的 HTTP 目录同步文章并构建站点")
    ap.add_argument("--url", default=DEFAULT_URL, help="NAS 上 md 所在目录（以 / 结尾）")
    ap.add_argument("--refresh", action="store_true", help="图片全部重新下载")
    ap.add_argument("--no-images", action="store_true", help="跳过图片下载")
    ap.add_argument("--dry-run", action="store_true", help="只列出清单，不写文件、不构建")
    ap.add_argument("--keep-old", action="store_true", help="不删除 NAS 上已移除文章的旧页面")
    args = ap.parse_args()

    base = args.url if args.url.endswith("/") else args.url + "/"
    print("源目录：%s" % base)

    try:
        files = list_files(base)
    except Exception as e:
        print("× 连不上 NAS：%s" % e)
        print("  站点文件没有改动。检查地址、网络或 dufs 是否在跑。")
        sys.exit(1)

    ignore = load_ignore()
    mds = [f for f in files if f["name"].lower().endswith(".md")]
    skipped = [f["name"] for f in mds if f["name"] in ignore]
    mds = [f for f in mds if f["name"] not in ignore]
    if skipped:
        print("按 .nasignore 跳过：%s" % ", ".join(skipped))
    if not mds:
        print("× 目录里没有 .md 文件，站点文件没有改动。")
        sys.exit(1)

    mds.sort(key=lambda x: x["name"])
    print("找到 %d 篇 md：%s" % (len(mds), ", ".join(f["name"] for f in mds)))

    if args.dry_run:
        for f in mds:
            print("  · %-32s %6.1f KB  %s" % (
                f["name"],
                (f["size"] or 0) / 1024.0,
                datetime.fromtimestamp(f["mtime"] / 1000).strftime("%Y-%m-%d %H:%M") if f["mtime"] else "-",
            ))
        return

    # 先落到临时目录，全部成功再替换，避免拉一半留下残缺站点
    tmp_md = STAGE_DIR
    if os.path.isdir(tmp_md):
        shutil.rmtree(tmp_md)
    os.makedirs(tmp_md)

    stats = {}
    used_images = []
    seen = {}
    slugs = []

    for f in mds:
        name = f["name"]
        md_url = urllib.parse.urljoin(base, urllib.parse.quote(name, safe=""))
        try:
            raw, _ = fetch(md_url)
        except Exception as e:
            print("  ! 下载失败 %s（%s），本次中止，站点未改动" % (name, e))
            shutil.rmtree(tmp_md, ignore_errors=True)
            sys.exit(1)

        meta, _body = build.parse_front_matter(raw)
        slug = str(meta.get("slug") or name[:-3])
        slugs.append(slug)

        text = raw
        if not args.no_images:
            text = rewrite_images(text, md_url, slug, seen, args.refresh, stats)

        with open(os.path.join(tmp_md, name), "w", encoding="utf-8") as f:
            f.write(text)
        print("  · %s → %s" % (name, slug))

    # 汇总本次引用的图片（按文件实际存在），清单里用站点根相对路径
    for (slug, name), _src in seen.items():
        rel = "%s/%s/%s" % (IMG_MD_PREFIX, slug, name)
        if os.path.isfile(os.path.join(IMG_ROOT, slug, name)):
            used_images.append("%s/%s/%s" % (IMG_SITE_PREFIX, slug, name))

    # 用临时目录替换正式缓存目录
    if os.path.isdir(MD_DIR):
        shutil.rmtree(MD_DIR)
    shutil.move(tmp_md, MD_DIR)

    # 交给 build.py
    build.SRC_DIR = MD_DIR
    posts = build.collect()
    build.render(posts)
    build.write_sitemap(posts)

    old = load_manifest()
    if not args.keep_old:
        prune(old, set(slugs), used_images)

    save_manifest({
        "built": datetime.now().isoformat(timespec="seconds"),
        "source": base,
        "posts": slugs,
        "images": used_images,
    })

    print("\n构建完成 · %s" % datetime.now().strftime("%Y-%m-%d %H:%M"))
    print("  文章 %d 篇 → info/" % len(posts))
    print("  图片 新增/更新 %d · 复用 %d · 失败 %d" % (
        stats.get("saved", 0), stats.get("skip", 0), stats.get("failed", 0)))
    print("  索引 assets/js/posts-data.js · 站点地图 sitemap.xml")


if __name__ == "__main__":
    main()
