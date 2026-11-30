"""Run Phase 2 local checks. Add --browser with both dev servers running."""
import argparse
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--browser', action='store_true')
args = parser.parse_args()
commands = [
    [sys.executable, '-m', 'unittest', 'discover', '-s', 'backend/tests', '-v'],
    ['npm', 'run', 'test:data', '--prefix', 'app'],
    ['npm', 'run', 'test:contract', '--prefix', 'app'],
    ['npm', 'run', 'test:phase2', '--prefix', 'app'],
    ['npm', 'run', 'build', '--prefix', 'app'],
]
if args.browser:
    commands.append([sys.executable, 'app/scripts/test-phase2-browser.py'])
for command in commands:
    print('\nRUN:', ' '.join(command), flush=True)
    subprocess.run(command, cwd=ROOT, check=True)
print('\nPASS: requested Phase 2 engineering checks. Medical approval is a separate gate.')
