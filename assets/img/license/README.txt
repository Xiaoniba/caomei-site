资质页（license.html）证照图片放置说明
====================================================

图片全部统一为 JPEG（.jpeg），文件名按「页面上出现的先后顺序」编号，
编号顺序 = 页面顺序，往里丢文件即可，不用改代码：

  01-business-license-caomei.jpeg      主体资质 · 苏州草莓计划网络有限公司 营业执照
  02-business-license-mogui.jpeg       主体资质 · 苏州蘑菇计划网络有限公司 营业执照

  03-ruijie-sne-cert.jpeg              品牌授权 · 锐捷 Ruijie（Reyee 高级网络工程师 SNE）
  04-lenovo-authorization.jpeg         品牌授权 · 联想 Lenovo（服务器 / 工作站 / 笔记本）
  05-hikvision-dealer-cert.jpeg        品牌授权 · 海康威视 Hikvision（区域认证二级专营店）
  06-tencent-authorization.jpeg        品牌授权 · 腾讯 Tencent（iOA 零信任 / 终端安全）
  07-huorong-authorization.jpeg        品牌授权 · 火绒 Huorong（终端安全管理企业版）
  08-tianrui-lvdun-authorization.jpeg  品牌授权 · 天锐绿盾（数据防泄密 / 上网行为管理）

当前已放入：01、02、03、05。
04、06、07、08 号位暂空，页面会显示「证照图片待上传」的灰色占位，不会出现破图。

替换 / 新增
------------
· 换图：用同名文件覆盖即可，扩展名固定 .jpeg（JPEG 格式，别把 png 直接改名）。
  PNG 转 JPEG 的命令行写法：
  python -c "from PIL import Image; Image.open('x.png').convert('RGB').save('x.jpeg','JPEG',quality=88,optimize=True)"
· 加位：复制一段 <figure class="cert"> 结构，src 改成新编号（09-…、10-…）即可，
  新文件同样放在本目录，命名继续按页面顺序往后排。

图片规格
------------
· 长边 2000px 足够了，单张建议控制在 500KB 以内（现在这批 220～550KB）。
· 手机拍的证件若是侧着的，先在图片工具里转正再放，页面不会自动旋转。
· 横版、竖版都行：页面按 contain 居中显示，不拉伸变形。
· 证件上的身份证号、银行账号等敏感信息，请先打码再上传。
