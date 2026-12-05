#!/usr/bin/env bash
# =============================================================
# nasbuild.sh · 从 NAS(HTTP) 同步文章并构建站点
#
# 用法（在站点根目录）：
#   ./tools/nasbuild.sh                # 正常构建
#   ./tools/nasbuild.sh --dry-run      # 只看会拉哪些文件
#   ./tools/nasbuild.sh --refresh      # 图片全部重新下载
#
# 定时任务（每小时一次）：
#   crontab -e
#   0 * * * * cd /opt/caomei-site && ./tools/nasbuild.sh >> /var/log/caomei-build.log 2>&1
# =============================================================
set -euo pipefail

cd "$(dirname "$0")/.."

# 服务器上一般是 python3；个别系统只有 python
if command -v python3 >/dev/null 2>&1; then
  PY=python3
elif command -v python >/dev/null 2>&1; then
  PY=python
else
  echo "找不到 python3，先安装：sudo apt install -y python3" >&2
  exit 1
fi

exec "$PY" tools/nasbuild.py "$@"
