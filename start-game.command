#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=4173

echo "=============================================================="
echo "  寶0夢 2D 全世代大對決｜離線本機遊戲伺服器啟動中..."
echo "=============================================================="

if command -v node >/dev/null 2>&1; then
  (sleep 1 && (open "http://localhost:$PORT/" 2>/dev/null || xdg-open "http://localhost:$PORT/" 2>/dev/null || true)) &
  exec node "$DIR/scripts/serve-local.mjs" "$PORT"
elif command -v python3 >/dev/null 2>&1; then
  echo "  本機遊玩網址： http://localhost:$PORT/"
  (sleep 1 && (open "http://localhost:$PORT/" 2>/dev/null || xdg-open "http://localhost:$PORT/" 2>/dev/null || true)) &
  exec python3 -m http.server "$PORT" --directory "$DIR/dist" --bind 0.0.0.0
else
  echo "[錯誤] 找不到 node 或 python3，請安裝任一執行環境後再試。"
  exit 1
fi
