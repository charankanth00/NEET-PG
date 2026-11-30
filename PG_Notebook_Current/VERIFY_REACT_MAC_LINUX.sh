#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
python3 -m pip show playwright >/dev/null 2>&1 || python3 -m pip install playwright
python3 -m playwright install chromium
python3 app/scripts/test-react-browser.py
