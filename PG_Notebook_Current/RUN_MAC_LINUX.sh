#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi
command -v python3 >/dev/null || { echo 'Install Python 3 first.'; exit 1; }
command -v npm >/dev/null || { echo 'Install Node.js LTS first.'; exit 1; }
python3 -m backend.db.seed
python3 -m backend.api.server &
API_PID=$!
trap 'kill "$API_PID" 2>/dev/null || true' EXIT
PORT="$(python3 scripts/pick_port.py)"
cd app
npm install
npm run build
echo "PG Notebook will run at http://127.0.0.1:$PORT"
echo 'Open the address printed above, not a previously opened browser tab.'
npm run dev -- --port "$PORT" --strictPort
