/* =============================================================
   site-config.js  ·  全站唯一配置区
   -------------------------------------------------------------
   头部导航、底部信息、工具页卡片都在这里改，改完刷新页面即可。
   路径统一写「相对站点根目录」的形式（不要带前导 /），
   由 site.js 自动按当前页面深度补全前缀，放在任何子目录都能跑。
   ============================================================= */

window.SITE = {

  /* ---------------- 品牌 ---------------- */
  brand: {
    name: "caomei.IT",              // 头部文字 LOGO（.IT 会自动用主题色）
    fullName: "苏州草莓计划网络有限公司",
    subtitle: "",                   // LOGO 下方小字，留空则只显示大字 LOGO
    logo: "",                       // 留空=文字 LOGO；填图片路径则显示图片，如 "assets/img/logo.svg"
    slogan: "让企业的网络跑得快，也守得住"
  },

  /* ---------------- 联系方式（页头按钮、页尾、首页 CTA 共用） ---------------- */
  contact: {
    phone: "17505125566",
    email: "tommy.wang@caomei.it",
    address: "江苏省苏州市工业园区（现场服务覆盖苏州大市）",
    hours: "工作日 9:00–18:00，应急 7×24",
    wechat: "17505125566"
  },

  /* ---------------- 头部导航 ----------------
     key     ：用于高亮，对应页面 <body data-page="...">
     label   ：按钮文字
     href    ：相对站点根的地址，也可以是完整网址
     icon    ：内置图标名（home / shield / network / server / tools / doc / mail / star）
     external：true 时新标签页打开
     variant ："filled" 实心主色按钮
  -------------------------------------------- */
  nav: [
    { key: "home",     label: "首页",     href: "index.html",   icon: "home" },
    { key: "info",     label: "信息中心", href: "info.html",    icon: "doc" },
    { key: "about",    label: "关于我们", href: "about.html",   icon: "users" },
    { key: "license", label: "资质", href: "license.html", icon: "shield" },
    { key: "tools",    label: "在线工具", href: "tools.html",   icon: "tools" },
    { key: "download", label: "下载",     href: "http://home.caomei.it:15000/", icon: "download", external: true }
  ],

  // 头部右侧：只有搜索框 + 深浅色切换（原「联系我们」按钮已去掉）

  /* ---------------- 广告位 / 咨询引导 ----------------
     独立模块：assets/js/promo.js + assets/css/promo.css。
     首页、信息中心、在线工具三个页面共用这一处配置，
     页面里只需要一个 <div data-promo></div>。

     现在的内容是第一版（标题 + 一段说明 + 联系方式行 + 两个按钮）。
     以后要推产品、活动：填 badge（小标签）和 points（勾选列表），
     把 meta 改成 [] 即可，卡片会自动换成「产品推广」长相。
       badge  ：标题上方的胶囊标签，留空不显示
       points ：标题下方的勾选列表，可留空（数组）
       meta   ：联系方式行，取值 phone / email / address / hours，
                内容从下面 contact 里取，留空数组则不显示
       actions：按钮；contact 写 phone / email 时自动取联系方式，
                不写 label 就用电话号码 /「发送邮件」
  ---------------------------------------------------------- */
  promo: {
    enabled: true,
    badge: "",
    title: "先说问题，再谈方案",
    desc: "网络卡、被通报、要搬迁、要过等保——把现状告诉我们，工作日 2 小时内给出初步判断。苏州大市范围内可安排免费上门勘查。",
    points: [],
    meta: ["phone", "email", "hours"],
    actions: [
      { label: "拨打电话", contact: "phone", icon: "phone", style: "primary" },
      { label: "发送邮件", contact: "email", icon: "mail", style: "outline" }
    ]
  },

  /* ---------------- 页尾 ----------------
     一行：左版权，右品牌字（字体同 LOGO）。想加备案号就补 icp / police。
  -------------------------------------------- */
  footer: {
    copyright: "© 2026 苏州草莓计划网络有限公司",
    brand: "caomei.IT",
    icp: "",
    police: ""
  },

  /* ---------------- 工具页卡片 ----------------
     想加功能：往数组里 push 一条就行，页面自动重排。
     { name, desc, href, icon, cat, external, badge }
     cat 会出现在筛选条里（自动去重，不用另外配置）
  ---------------------------------------------- */
  tools: [
    {
      name: "蓝屏分析 · BSOD Analyzer",
      desc: "把 Windows 蓝屏留下的 minidump 传上去，直接指出是哪个驱动、哪个错误码出的问题。",
      href: "https://bsod.windowsforum.com/analyzer",
      icon: "bug",
      cat: "故障诊断",
      external: true
    },
    {
      name: "蓝屏分析 · DumpReader",
      desc: "在浏览器里解析 dump 文件，给出调用栈和出错模块。前面分析不出来的疑难蓝屏，换它再试一次。",
      href: "https://dumpreader.com/",
      icon: "cpu",
      cat: "故障诊断",
      external: true
    },    
    {
      name: "EVTX 日志查看",
      desc: "在线打开 Windows 事件日志（.evtx），能看开关机、登录失败、服务崩溃、驱动报错的原始记录。",
      href: "https://www.evtxparser.com/zh",
      icon: "doc",
      cat: "故障诊断",
      external: true,
      badge: "中文"
    },
{
      name: "ToDesk 远程协助",
      desc: "运行 ToDesk，把设备代码和密码发给我们，工程师直接远程接入处理，不用等人上面。",
      href: "https://dl.todesk.com/windows/ToDesk_Lite.exe",
      icon: "monitor",
      cat: "运维协作",
      external: true,
      badge: "常用"
    },
    {
      name: "跳转链接生成",
      desc: "微信拦截的链接可生成一条可在这生成一条跳转的链接。",
      href: "link.html",
      icon: "link",
      cat: "站内",
      badge: "自制"
    },
    {
      name: "网络测速",
      desc: "先分清是「宽带不够」还是「内网有问题」。测速网支持多节点、上下行分别测。",
      href: "https://www.speedtest.cn",
      icon: "gauge",
      cat: "网络",
      external: true
    },
    {
      name: "在线端口检测",
      desc: "外网访问不通？从公网侧探测端口是否开放，快速判断是防火墙策略还是运营商封禁。",
      href: "https://tool.chinaz.com/port",
      icon: "plug",
      cat: "网络",
      external: true
    },
    {
      name: "国家漏洞库 CNVD",
      desc: "国内权威漏洞信息共享平台，设备选型前查一眼有没有高危历史漏洞。",
      href: "https://www.cnvd.org.cn",
      icon: "database",
      cat: "安全",
      external: true
    },
    {
      name: "CVE 漏洞库",
      desc: "国际通用漏洞编号查询，配合厂商公告确认影响版本与修复方案。",
      href: "https://www.cve.org",
      icon: "shield",
      cat: "安全",
      external: true
    },
  ],

  /* ---------------- 首页「最新资讯」拉几条 ---------------- */
  homePostsLimit: 3
};
