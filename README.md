# 苏州草莓计划网络有限公司 · 官网

纯静态网站：只有 HTML / CSS / JavaScript，**没有数据库、没有后端程序**。  
把文件上传到服务器就能访问，速度只取决于服务器带宽。

普通页面（首页、工具页、信息中心列表、关于我们）是手写的 HTML；  
「文章」由 Markdown 生成成 HTML，生成器是一个 Python 脚本。

---

## 一、30 秒上手

| 想做什么                  | 改哪里 / 敲什么                                                            |
| --------------------- | -------------------------------------------------------------------- |
| 改电话、地址、导航、页脚、工具卡片、广告位 | `assets/config/site-config.js` —— 全站只有这一个配置文件                        |
| 加一篇文章（md 在本地）         | 写 `info/md/xxx.md` → 执行 `python3 tools/build.py`                     |
| 文章在 NAS 上             | 执行 `./tools/nasbuild.sh`（Windows：`python tools\nasbuild.py`）         |
| 本地先看看效果               | 站点根目录执行 `python3 -m http.server 8088`，浏览器打开 `http://127.0.0.1:8088/` |
| 上线                    | 把整个目录传到服务器，1Panel 建一个静态网站指过来                                         |

> ⚠️ 改了 `.md` 但没跑构建命令，网站**不会变**。文章列表、首页资讯读的是  
> `assets/js/posts-data.js`，这个文件由构建脚本生成。

---

## 二、目录结构（按用途分类）

```
caomei-site/
│
├─ index.html               首页（手写）
├─ info.html                信息中心 · 文章列表页（手写，列表由 JS 渲染）
├─ tools.html               在线工具 · 瀑布流（手写，卡片来自配置）
├─ about.html               关于我们（手写静态页，直接改 HTML 即可）
├─ license.html             资质与授权（营业执照 / 品牌授权，手写静态页）
├─ sitemap.xml              站点地图（构建时自动生成）
│
├─ info/                    ★ 文章专区：md 进来，html 出去，全在这一个目录
│  ├─ <slug>.html           文章正文页（构建生成，别手改）
│  ├─ md/                   从 NAS 同步下来的 .md（构建源）
│  ├─ img/<slug>/           文章配图（构建时自动下载）
│  ├─ .build/               构建缓存：manifest.json + 临时下载区（可删，会自动重建）
│  └─ .nasignore            不构建的文件清单（一行一个文件名）
│
├─ assets/                  ★ 网站运行需要的资源，必须上传
│  ├─ config/
│  │  └─ site-config.js     ★ 全站唯一配置：品牌、联系方式、导航、页脚、广告位、工具卡片
│  ├─ css/
│  │  ├─ base.css           变量、头部、底部、按钮、色带等通用样式
│  │  ├─ pages.css          首页 / 列表 / 工具页 / 文章页 / 信息页版式
│  │  └─ promo.css          广告位模块（可整块删）
│  ├─ js/
│  │  ├─ site.js            渲染头部 / 底部、主题切换、站内搜索、动效、图标库
│  │  ├─ posts.js           文章列表、首页最新资讯
│  │  ├─ posts-data.js      文章索引（构建生成，别手改）
│  │  ├─ tools.js           工具页瀑布流
│  │  └─ promo.js           广告位模块（可整块删）
│  ├─ fonts/
│  │  └─ caomei-brand.woff2 LOGO 字体子集（仅 caomei.IT 这几个字符，约 1KB）
│  └─ img/
│     └─ license/           资质页证照图片（按页面顺序编号 01～08，目录里有说明）
│
├─ tools/                   构建脚本（要留在服务器上定时构建，就必须传）
│  ├─ build.py              md → info/*.html + posts-data.js + sitemap.xml
│  ├─ nasbuild.py           从 NAS 拉 md 和图片，再调用 build.py
│  └─ nasbuild.sh           Linux 包装脚本：给 cron / 双击用（要有执行权限）
│
└─ README.md                本文件
```

**一句话记法**：`info/` 是文章（源 md、图片、生成的页面、构建缓存都在一起），  
`assets/` 是网站本身，`tools/` 是生产工具（要在服务器上重建文章就必须一起传）。

---

## 三、本地预览

在站点根目录打开终端：

```bash
python3 -m http.server 8088      # Windows 若没装 python3，用 python
```

然后浏览器访问 <http://127.0.0.1:8088/>。

**不要直接双击 html 打开**。`file://` 下浏览器会拦住 `fetch`，  
文章列表、站内搜索都会失效，看到的不是真实效果。

改完文件刷新页面即可；CSS / JS 没更新就按 `Ctrl + F5` 强刷。

---

## 四、改内容：只有一个配置文件

`assets/config/site-config.js`

| 字段               | 作用                                                      |
| ---------------- | ------------------------------------------------------- |
| `brand`          | 头部 LOGO 文字、公司全名、标语。`logo` 填图片路径就换成图片 LOGO               |
| `contact`        | 电话、邮箱、地址、工作时间。广告位、页脚、正文里的联系方式都从这里取                      |
| `nav`            | 顶部导航。`key` 对应页面 `data-page` 用于高亮，`external: true` 新窗口打开 |
| `promo`          | 广告位 / 咨询引导卡片（见第七节）                                      |
| `footer`         | 页脚一行：左边版权，右边 `caomei.IT`                                |
| `tools`          | 在线工具页的卡片，加一条就多一张卡                                       |
| `homePostsLimit` | 首页「一线踩坑记录」显示几条（默认 3）                                    |

### 加一个导航项

```js
nav: [
  { key: "home",  label: "首页",   href: "index.html",  icon: "home" },
  { key: "cases", label: "案例",   href: "cases.html",  icon: "star" },  // 新增
  ...
]
```

`href` 写相对站点根的路径（不带前导 `/`），`site.js` 会自动按页面深度补前缀，  
放在子目录里部署也不会坏。新页面记得给 `<body>` 加上对应的 `data-page="cases"`，才会高亮。

### 加一个工具卡片

```js
{
  name: "网络测速",
  desc: "一句话说清它解决什么问题。",
  href: "https://www.speedtest.cn",
  icon: "gauge",          // 图标名见 site.js 里的 P 对象，写错会退回 doc
  cat: "网络",            // 分类，筛选条会自动归并统计
  external: true,         // 外链自动新窗口打开
  badge: "常用"           // 可选，卡片右上角小标签
}
```

---

## 五、加一篇文章

### 1. 写文件

`info/md/your-slug.md`，文件名就是网址（生成 `info/your-slug.html`），建议用英文。

```markdown
---
title: 标题（必填）
date: 2026-12-05
category: 网络
tags: 无线, 排障
summary: 列表页和搜索结果里显示的一两句话摘要。
minutes: 6
---

正文用 Markdown 写。支持标题、列表、表格、代码块、引用、图片。
```

| 字段         | 必填 | 说明                               |
| ---------- | -- | -------------------------------- |
| `title`    | 是  | 文章标题，也用于网页 title                 |
| `date`     | 是  | `YYYY-MM-DD`，列表按它倒序排，首页取最新几条     |
| `category` | 否  | 分类，默认「笔记」。分类按钮和数量自动统计            |
| `tags`     | 否  | 逗号分隔，显示为 `#标签`                   |
| `summary`  | 否  | 摘要，列表卡片和搜索结果显示                   |
| `minutes`  | 否  | 预计阅读分钟数，默认 5                     |
| `slug`     | 否  | 想改网址时填，默认用文件名                    |
| `listed`   | 否  | 填 `false` 也生成页面，但不进列表 / 首页 / 上下篇 |

### 2. 构建

```bash
python3 tools/build.py
```

一条命令会同时更新：

| 位置                 | 变化                      |
| ------------------ | ----------------------- |
| `info/<slug>.html` | 新文章页面（带面包屑、上下篇、JSON-LD） |
| 信息中心 `info.html`   | 多一条，分类按钮与计数自动加          |
| 首页「一线踩坑记录」         | 按日期取前 3 条               |
| 站内搜索（桌面）           | 索引里多一条                  |
| `sitemap.xml`      | 多一条 URL                 |

### 3. 文章里的图片

文章页固定生成在 `info/` 下，图片也放 `info/` 里，所以正文路径**不用往上跳**：

- 本地写：图片放 `info/img/<slug>/`，正文写 `![说明](img/your-slug/pic.png)`。
- 走 NAS 构建：把图片和 md 放同一个目录，正文写相对路径 `![说明](images/pic.png)`，  
  脚本会把图片下到 `info/img/<slug>/` 并把路径改成 `img/<slug>/pic.png`，见下一节。
- 用外链图片也可以，直接写完整 `https://…` 地址（构建不会去下载它）。

---

## 六、文章放在 NAS 上

NAS 用 dufs 之类把目录通过 HTTP 暴露出来（目前默认地址  
`http://home.caomei.it:15000/105信息中心/`），md 和图片都放那里。

```bash
# Linux / macOS
./tools/nasbuild.sh

# Windows
python tools\nasbuild.py
```

它做四件事：

1. 读目录清单（优先 dufs 的 `?json`，拿不到就解析目录页）
2. 下载 md 到 `info/md/`（先写临时目录，**全部成功才替换**）
3. 顺手下载正文引用的图片到 `info/img/<slug>/`，并把路径改成 `img/<slug>/…`
4. 调用 `build.py` 生成页面、索引、sitemap，并清理 NAS 上已删文章的旧页面

| 参数                  | 作用                    |
| ------------------- | --------------------- |
| `--url "http://…/"` | 换一个 NAS 目录            |
| `--dry-run`         | 只列出会拉哪些文件，不写盘、不构建     |
| `--refresh`         | 图片全部重下（默认按大小比对，没变就跳过） |
| `--no-images`       | 只同步文字                 |
| `--keep-old`        | NAS 上删了文章，也保留旧页面不清理   |

**几个要点**

- NAS 连不上 / 目录为空 / 中途某篇下载失败 → 脚本直接退出，**不动现有站点**。
- `info/.nasignore` 里列的文件名会被跳过（测试稿、草稿写这里，一行一个）。
- 图片进站后就是本地资源，NAS 临时离线不影响访客看文章。
- `info/md/` 会随站点一起上传（别人能直接下载 md 原文）。不介意就这样；  
  介意的话在 1Panel 的网站配置里加一句 `location ^~ /info/md/ { deny all; }`。

---

## 七、广告位（首页 / 信息中心 / 工具页共用）

页面里只有一个挂载点 `<div data-promo></div>`，内容来自配置：

```js
promo: {
  enabled: true,
  badge: "",                                  // 小标签，留空不显示
  title: "先说问题，再谈方案",
  desc: "一段说明文字…",
  points: [],                                 // 卖点列表，留空不显示
  meta: ["phone", "email", "hours"],          // 联系方式行，取自 contact
  actions: [
    { label: "拨打电话", contact: "phone", icon: "phone", style: "primary" },
    { label: "发送邮件", contact: "email", icon: "mail", style: "outline" }
  ]
}
```

- 换成产品推广：填 `badge` 和 `points`，把 `meta` 改成 `[]`，卡片自动变成  
  「标签 + 标题 + 卖点列表 + 按钮」。
- 三个页面同时生效，改一处即可。
- 不想要广告位：把 `enabled` 设成 `false`，或把页面里的 `<div data-promo></div>` 删掉。
- 模块由 `assets/js/promo.js` + `assets/css/promo.css` 组成，整块删掉也不影响其它模块。

---

## 八、页面说明

| 页面            | 说明                                          |
| ------------- | ------------------------------------------- |
| `index.html`  | 首页。区块用「浅底 / 白底」交替，过渡是渐变而不是横线                |
| `info.html`   | 信息中心。分类按钮、文章数量、右侧栏分类都从 `posts-data.js` 算出来  |
| `tools.html`  | 在线工具。卡片来自 `site-config.js` 的 `tools`，分类自动归并 |
| `about.html`  | 关于我们。**手写静态页**，直接改 HTML 即可，不由 md 生成         |
| `license.html` | 资质与授权。证照图放 `assets/img/license/`，文件名按页面顺序编号（`01-business-license-caomei.jpeg` 等），全部为 JPEG，对照目录里的 `README.txt`；没放的显示「证照图片待上传」占位，不会破图 |
| `info/*.html` | 文章页。由构建生成，不要手改                              |

**头部 / 底部是 JS 渲染的**：页面里只有 `<header id="site-header">` 和  
`<footer id="site-footer">`，内容由 `assets/js/site.js` 填。所以每个页面都要引  
`site-config.js` + `site.js`，顺序不能反。

**移动端**：宽度 ≤1000px 时导航收进抽屉，只保留「菜单 + 深浅色」两个按钮，  
**不提供站内搜索**（桌面端导航栏里那个搜索框仍在）。

---

## 九、部署到 Ubuntu + 1Panel

### 1. 本地先构建

```bash
python3 tools/nasbuild.py      # 从 NAS 同步 + 构建（文章有任何改动都跑这个）
python3 tools/build.py         # 只把 info/md/ 里已有的 md 重新生成页面
```

确认 `info/` 里有最新文章页、`posts-data.js` 与 `sitemap.xml` 是新的。

### 2. 上传

**整个目录原样上传**，没有必须排除的东西。这个站点是常驻的，留在服务器上以后还要自己重建文章：

| 目录             | 传不传     | 原因                                                   |
| -------------- | ------- | ---------------------------------------------------- |
| `tools/`       | **必须传** | 服务器上的构建脚本；不传就只能在本地构建好再传文件                            |
| `info/.build/` | 传不传都行   | 只有 1 KB 的清单，记录上次生成了哪些文章/图片，删了会自动重建                   |
| 其它             | 全传      | html、`info/`（含 `md/`、`img/`）、`assets/`、`sitemap.xml` |

传完在服务器上补一句，让脚本可执行（`chmod` 丢了的话 cron 会报 permission denied）：

```bash
chmod +x tools/nasbuild.sh
```

### 3. 1Panel 里建站

1. 网站 → 创建网站 → 选「静态网站」，域名填 `www.caomei.it`
2. 根目录指向刚上传的文件夹（`index.html` 所在的那一层）
3. 打开「强制 HTTPS」，用面板自带的证书申请
4. 可选：开启 gzip / brotli 压缩；目录浏览保持**关闭**

静态站不需要 PHP、Node、数据库，也不用配端口。

### 4. 权限（常见 403 原因）

```bash
cd /opt/1panel/apps/openresty/openresty/www/sites/你的站点
find . -type d -exec chmod 755 {} \;
find . -type f -exec chmod 644 {} \;
```

目录必须有执行位（`755`），否则 Nginx 读不进去。

### 5. 可选：让服务器定时从 NAS 拉文章

服务器要能访问 NAS 的 HTTP 地址，且装了 `python3`：

```bash
sudo apt install -y python3
chmod +x tools/nasbuild.sh

# 每小时构建一次
crontab -e
0 * * * * cd /opt/.../你的站点 && ./tools/nasbuild.sh >> /var/log/caomei-build.log 2>&1
```

内网 NAS 的公网地址不可达时，这一步要么放弃（改为本地构建后上传），  
要么先把 NAS 通过内网穿透暴露出来。

---

## 十、常见问题

**Q：改了 md，网站没变化**  
没跑构建。`info.html` 和首页读的是 `assets/js/posts-data.js`，不是直接读 md。  
跑一次 `build.py` / `nasbuild.sh`，再把 `info/` 和 `posts-data.js` 一起传上去。

**Q：文章里的图片打不开**

- 文章页在 `info/` 里，图片路径就直接写 `img/<slug>/pic.png`（不用 `../`，也不用写 `assets/`）。
- NAS 的文章：必须跑构建（图片才会下载到 `info/img/<slug>/`）。  
  若图片换了内容但大小一样，加 `--refresh` 强制重下。

**Q：上传后一片 404 / 样式全丢**  
检查是不是把 `assets/` 漏传了，或者上传层级多了一层（根目录里应该直接是 `index.html`）。  
Linux 区分大小写，别把 `assets` 改成 `Assets`。

**Q：页脚 / 导航没变**  
浏览器缓存。`Ctrl + F5`；服务器上若开了 CDN，也要刷 CDN 缓存。

**Q：文章页内容比导航窄 / 宽**  
`assets/css/pages.css` 里 `.article-wrap` 只写上下 `padding`。  
**别写成 `padding: 40px 0 60px`**，那会把 `.wrap` 的左右 20px 覆盖掉，正文就和顶栏的 logo 对不齐。

**Q：移动端抽屉里的卡片被别的东西盖住**  
侧栏吸顶只加在 `<aside>` 上（`position: sticky`），不要给里面的 `.side-card` 各自加 sticky，  
两张卡同一个 `top` 会在滚动时叠在一起。

**Q：导航滚下去就消失了**  
`.appbar` 需要 `flex: none`，且 `body` 只能是 `min-height: 100%`。  
写成 `height: 100%` 会把 body 盒子压成一屏，sticky 只在那一屏内生效。

**Q：生成的文件能直接改吗**  
`info/*.html`、`assets/js/posts-data.js`、`sitemap.xml` 都是构建产物，下次构建会被覆盖。  
要改内容去改 `.md` 或配置。

---

## 十一、构建链路（给维护者）

```
info/md/*.md ──→ build.collect() ──→ build.render() ──→ info/<slug>.html
                                 └─→ assets/js/posts-data.js、sitemap.xml

nasbuild.py 额外做：读 NAS 目录 → 下 md 到 info/md/ → 下图片到 info/img/<slug>/
                    → 把正文图片路径改成 img/<slug>/… → 按 manifest 清理已删文章
```

- `nasbuild.py` **不是**用子进程调用 `build.py`，而是 `import build` 后直接复用  
  `collect / render / write_sitemap`，并把 `build.SRC_DIR` 指向 `info/md`。  
  两个脚本的模板、md 解析、sitemap 逻辑只有一份，改一处两边都生效。
- 依赖的是模块级全局变量（`build.SRC_DIR`）。若以后把 `SRC_DIR` 改成函数局部变量，  
  `nasbuild` 里那行赋值就失效，需要同步修改。
- 文章页在 `info/` 里，模板里的 `@@BASE@@` 渲染时替换成 `../`，用于引 `assets/`；  
  图片因为也在 `info/` 下，直接写 `img/<slug>/…`，不带占位符。
- `about.html` 已固定为手写页，构建只补 sitemap 里的那条记录，不会再生成它。

---

## 十二、设计约定（改样式前先看）

- 一个主题色 `--primary`，两级表面色 `--bg` / `--surface`，靠边框和间距做层次，不用毛玻璃和花哨渐变。
- 深浅色由 `data-theme` 切换，颜色全部走 CSS 变量，新写样式别硬编码颜色。
- 区块交替：`.section`（页面底色）与 `.section--surface`（白底）交替，白带顶部用 76px 渐变过渡。
- 图标是内置 SVG 字符串（`site.js` 的 `P` 对象），不引第三方图标库。
