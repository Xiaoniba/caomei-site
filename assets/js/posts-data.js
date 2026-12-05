/* 本文件由 tools/build.py 自动生成，请勿手改。
   新增文章：把 .md 放进 info/md/，然后执行 python3 tools/build.py
   走 NAS 的话直接跑 python3 tools/nasbuild.py，它会自动同步再构建 */
window.POSTS = [
  {
    "slug": "ruijie-firewall-selection",
    "title": "锐捷防火墙怎么选、怎么配：先把三件事定下来",
    "summary": "防火墙买错，多半不是型号不够大，而是买之前没算清楚出口带宽、要开的功能和要不要双机。这篇按选型、部署位置、策略顺序三步走，附一张报价清单该写什么。",
    "date": "2026-12-05",
    "category": "安全",
    "tags": [
      "锐捷",
      "防火墙",
      "选型",
      "出口"
    ],
    "minutes": 8,
    "url": "info/ruijie-firewall-selection.html"
  },
  {
    "slug": "static-site-notes",
    "title": "公司动态：官网换成纯静态页面，文章用 Markdown 写",
    "summary": "这次改版没有上 CMS，也没有数据库。整站是几个 HTML 文件加一份 Markdown 目录，备份等于复制文件夹，改文章就是改文本。",
    "date": "2026-12-05",
    "category": "动态",
    "tags": [
      "官网",
      "静态站点",
      "Markdown"
    ],
    "minutes": 5,
    "url": "info/static-site-notes.html"
  },
  {
    "slug": "huorong-edr-deploy",
    "title": "火绒企业版上线：从试点到全量，六步不折腾",
    "summary": "换杀毒软件最怕两件事：装完电脑变卡，以及老设备跑不动。火绒的优点是轻，但上线顺序错了照样出问题。这篇是我们在客户现场用的六步流程。",
    "date": "2026-12-04",
    "category": "安全",
    "tags": [
      "火绒",
      "杀毒软件",
      "终端安全",
      "部署"
    ],
    "minutes": 7,
    "url": "info/huorong-edr-deploy.html"
  },
  {
    "slug": "tencent-ioa-zerotrust",
    "title": "腾讯 iOA 零信任落地：别一上来就全员切换",
    "summary": "零信任听着像概念，落地其实是一件很具体的事：先把要发布的应用理出来，再把身份、设备、权限三件事对齐。顺序错了，员工会绕回 VPN，项目就黄了。",
    "date": "2026-12-03",
    "category": "安全",
    "tags": [
      "零信任",
      "腾讯iOA",
      "远程办公",
      "准入"
    ],
    "minutes": 8,
    "url": "info/tencent-ioa-zerotrust.html"
  },
  {
    "slug": "server-purchase-guide",
    "title": "采购服务器时，这几个参数比 CPU 更值得看",
    "summary": "只看 CPU 核数和内存大小，很容易买回一台「参数好看但不好用」的机器。硬盘背板、RAID 卡、网卡、电源和带外管理，才是决定后期好不好维护的地方。",
    "date": "2026-12-02",
    "category": "设备",
    "tags": [
      "服务器",
      "选型",
      "采购"
    ],
    "minutes": 8,
    "url": "info/server-purchase-guide.html"
  },
  {
    "slug": "lvdun-dlp",
    "title": "图纸和报价单总外流？绿盾这类防泄密软件该怎么上",
    "summary": "防泄密不是把 U 盘全禁了。真正难的是「内部正常用、外部带不走」。这类软件上线前有四件事必须定下来，定不下来就别装，装完只会被员工想办法绕过。",
    "date": "2026-12-01",
    "category": "安全",
    "tags": [
      "绿盾",
      "数据防泄密",
      "加密",
      "制造业"
    ],
    "minutes": 9,
    "url": "info/lvdun-dlp.html"
  },
  {
    "slug": "cordys-crm-deploy",
    "title": "把 CRM 装进自己机房：Cordys 私有化落地手记",
    "summary": "客户名单、报价、回款这些数据，很多老板不愿意放在别人的云上。Cordys 这类可私有化部署的 CRM，装起来不难，难的是字段怎么设计、历史数据怎么搬、销售为什么愿意用。",
    "date": "2026-11-30",
    "category": "软件",
    "tags": [
      "CRM",
      "Cordys",
      "私有化",
      "销售管理"
    ],
    "minutes": 9,
    "url": "info/cordys-crm-deploy.html"
  },
  {
    "slug": "smb-security-stack",
    "title": "20 人、50 人、200 人的公司，安全该买什么",
    "summary": "安全产品最容易的买法是「别人买什么我买什么」。其实不同规模该补的短板完全不同：20 人缺的是备份和账号管理，200 人缺的才是边界和审计。",
    "date": "2026-11-29",
    "category": "方案",
    "tags": [
      "方案",
      "预算",
      "中小企业",
      "选型"
    ],
    "minutes": 7,
    "url": "info/smb-security-stack.html"
  },
  {
    "slug": "dengbao-2-0-checklist",
    "title": "等保 2.0 到底要准备什么？一份给中小企业的落地清单",
    "summary": "第一次做等保的单位，十有八九卡在「不知道该准备什么」。这份清单按定级、制度、技术、留痕四块拆开，照着一条条打勾就行。",
    "date": "2026-11-28",
    "category": "安全",
    "tags": [
      "等保",
      "合规",
      "落地清单"
    ],
    "minutes": 9,
    "url": "info/dengbao-2-0-checklist.html"
  },
  {
    "slug": "wifi-troubleshooting",
    "title": "企业无线总是卡？按这 6 个顺序排查，八成能定位",
    "summary": "无线慢不等于宽带不够。从信道、功率、终端、认证、上联到干扰源，按这个顺序查，能避免在错误的方向上换设备。",
    "date": "2026-11-16",
    "category": "网络",
    "tags": [
      "无线",
      "排障",
      "Wi-Fi"
    ],
    "minutes": 7,
    "url": "info/wifi-troubleshooting.html"
  }
];
