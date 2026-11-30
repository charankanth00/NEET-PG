"""Repeatable Phase 1 verification. Runs from project root with Python 3.10+.

Usage: python verify_phase1.py            # offline checks
       python verify_phase1.py --full     # also npm install/build and browser persistence
"""
from pathlib import Path
import subprocess, sys, shutil
ROOT = Path(__file__).resolve().parent
FULL = '--full' in sys.argv
results=[]
def run(label, command, cwd=ROOT, optional=False):
    print(f'\n[{label}] $ {" ".join(command)}',flush=True)
    try:
        proc=subprocess.run(command,cwd=cwd,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=120)
        print(proc.stdout[-2600:])
        results.append((label,proc.returncode==0,optional))
    except (OSError,subprocess.TimeoutExpired) as error:
        print(f'Could not run: {error}')
        results.append((label,False,optional))
run('Python backend tests',[sys.executable,'-m','unittest','discover','-s','backend/tests','-v'])
run('Curriculum structural check',['node','app/scripts/verify-content.mjs'])
run('Frontend/backend catalog contract',['node','app/scripts/test-catalog-contract.cjs'])
try:
    import playwright
except ImportError:
    print('\n[Browser preview] SKIPPED: Python playwright not installed (optional)')
else:
    run('Offline-preview browser interactions',[sys.executable,'app/scripts/test-preview-browser.py'],optional=True)
if FULL:
    app=ROOT/'app'
    if not (app/'node_modules'/'vite').is_dir():
        run('Install frontend dependencies',['npm','install','--no-audit','--no-fund'],app)
    if (app/'node_modules'/'vite').is_dir():
        run('React TypeScript and production build',['npm','run','build'],app)
    else:
        print('\n[React build] BLOCKED: frontend packages are not installed')
        results.append(('React production build',False,False))
    if (ROOT/'app'/'preview'/'index.html').exists() and shutil.which('chromium'):
        run('Browser reload persistence',[sys.executable,'app/scripts/test-preview-persistence.py'],optional=True)
print('\nPHASE 1 VERIFICATION SUMMARY')
for label,passed,optional in results:
    print(('PASS' if passed else ('WARN' if optional else 'BLOCKED'))+'  '+label)
required_failed=any(not passed and not optional for _,passed,optional in results)
sys.exit(1 if required_failed else 0)
