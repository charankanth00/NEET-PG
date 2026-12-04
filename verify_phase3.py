"""Engineering regression runner; medical completion remains separately gated."""
import argparse, subprocess, sys
from pathlib import Path
root=Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('--browser',action='store_true');a=p.parse_args()
commands=[['npm','run','test:data','--prefix','app'],['npm','run','test:contract','--prefix','app'],['npm','run','test:phase2','--prefix','app'],['npm','run','test:phase3','--prefix','app'],['npm','run','build','--prefix','app']]
if a.browser:commands.append([sys.executable,'app/scripts/test-phase3-browser.py'])
for command in commands:
 print('RUN:', ' '.join(command),flush=True);subprocess.run(command,cwd=root,check=True)
print('PASS: requested engineering checks. Full Phase 3 completion is not implied.')
