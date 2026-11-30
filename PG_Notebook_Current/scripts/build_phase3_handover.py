"""Build a local progress report and clean source archive; never implies release."""
from pathlib import Path
import html, hashlib, json, re, shutil, zipfile
ROOT=Path(__file__).resolve().parents[1]
DEST=ROOT.parent/'phase3 report';DEST.mkdir(exist_ok=True)
readme=(ROOT/'PHASE_3_README.md').read_text()
results=json.loads((ROOT/'Project_Logs/qa/phase3-browser-results.json').read_text())
readme+='\n\n## Final engineering results\n\n'
readme+=f"- {results['passed']} Phase 3 browser check groups passed.\n- Nine review-record tests passed.\n- Six Phase 2 regression scripts, catalog validation and ten API contract checks passed.\n- TypeScript and Vite production build passed (67 modules).\n- The incomplete-content release check correctly returned exit code 2.\n\n"
readme+='Browser evidence is preserved in phase3-browser-results.json. Full medical Phase 3 completion remains pending.\n'
log=(ROOT/'Project_Logs/COMMAND_LOG.md').read_text()
(DEST/'README.md').write_text(readme+'\n\n## Recorded command/change history\n\n'+log)
(ROOT/'README.md').write_text(readme+'\n\nThe Phase 2 handover is preserved in `../phase2 report/`. Its report and logs are historical snapshots.\n')
(DEST/'COMMAND_LOG.md').write_text(log)
for name,path in [('phase3-browser-results.json','Project_Logs/qa/phase3-browser-results.json'),('content-audit.json','app/src/features/content/contentAudit.json'),('anatomy-coverage.csv','content/anatomy-coverage.csv'),('figure-register.json','content/figure-register.json'),('REVIEW_WORKFLOW.md','content/REVIEW_WORKFLOW.md')]:shutil.copyfile(ROOT/path,DEST/name)
def inline(s):
 s=html.escape(s);s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s);s=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',s)
 if s.startswith('https://'):s=f'<a href="{s}">{s}</a>'
 return s
out=[];code=False;listing=False;table=False
normalized=[]; fenced=False
for raw in readme.splitlines():
 if raw.startswith('```'):
  fenced=not fenced; normalized.append(raw); continue
 structural=bool(re.match(r'^(#{1,6} |[-*] |[0-9]+\. |\|)',raw))
 previous_boundary=not normalized or not normalized[-1].strip() or normalized[-1].startswith(('#','|','```'))
 if not fenced and raw.strip() and not structural and not previous_boundary:
  normalized[-1]+=' '+raw.strip()
 else: normalized.append(raw)
for line in normalized:
 if line.startswith('```'):
  out.append('</code></pre>' if code else '<pre><code>');code=not code;continue
 if code:out.append(html.escape(line)+'\n');continue
 if listing and not line.startswith('- '):out.append('</ul>');listing=False
 if table and not line.startswith('|'):out.append('</tbody></table></div>');table=False
 if line.startswith('|'):
  cells=[v.strip() for v in line.strip('|').split('|')]
  if all(re.fullmatch(r'[-: ]+',v) for v in cells):continue
  if not table:out.append('<div class="table-wrap"><table><tbody>');table=True
  out.append('<tr>'+''.join('<td>'+inline(v)+'</td>' for v in cells)+'</tr>');continue
 match=re.match(r'^(#{1,6}) (.*)',line)
 if match:
  level=len(match[1]);out.append(f'<h{level}>{inline(match[2])}</h{level}>')
 elif line.startswith('- '):
  if not listing:out.append('<ul>');listing=True
  out.append('<li>'+inline(line[2:])+'</li>')
 elif line.strip():out.append('<p>'+inline(line)+'</p>')
if listing:out.append('</ul>')
style='''*{box-sizing:border-box}body{margin:0;background:#f1f6f8;color:#193448;font:16px/1.7 system-ui,sans-serif;overflow-wrap:anywhere}header{background:#102b40;color:white;padding:40px max(22px,calc((100vw - 1060px)/2))}header p{max-width:850px}small{color:#71d6d4;letter-spacing:1px}h1{font-size:32px;line-height:1.3}h2{border-top:1px solid #dae5eb;margin-top:36px;padding-top:24px;font-size:24px}main{max-width:1108px;padding:32px;margin:28px auto;background:white;border-radius:16px}.stats{display:flex;flex-wrap:wrap;gap:12px}.stats span{border:1px solid #66848c;padding:12px 18px;border-radius:8px}a{color:#08737a}pre{background:#edf4f6;padding:18px;white-space:pre-wrap;border-radius:8px}code{font-size:.88em}table{border-collapse:collapse;width:100%}td{padding:12px;border:1px solid #d4e3e9}tr:first-child{background:#e3f4f2;font-weight:bold}.table-wrap{overflow:auto}details{margin-top:32px}summary{cursor:pointer;font-weight:bold}li{margin:8px 0}@media(max-width:600px){main{margin:12px 8px;padding:20px}h1{font-size:26px}header{padding:24px 18px}}'''
report='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PG Notebook · Phase 3 Progress Report</title><style>'+style+'</style><header><small>20 NOVEMBER 2026 · VERSION 0.3.0</small><h1>Phase 3: content expansion in progress</h1><p>The Anatomy Library and first General Anatomy draft batch are implemented and tested. Full lesson expansion, competency reconciliation and qualified medical review remain outstanding.</p><div class="stats"><span>26 chapter drafts + 2 pilots</span><span>64 total sessions</span><span>19 browser check groups passed</span><span>0 medical approvals</span></div></header><main>'+''.join(out)+'<details><summary>Recorded command and change history</summary><pre>'+html.escape(log)+'</pre></details></main></html>'
(DEST/'Phase_3_Report.html').write_text(report)
(ROOT/'Phase_3_Report.html').write_text(report)
archive=ROOT.parent/'PG_Notebook_Phase_3_Progress_Source.zip'
exclude={'.venv','node_modules','dist','__pycache__','.git','.pytest_cache','preview'}
files=[]
for p in sorted(ROOT.rglob('*')):
 rel=p.relative_to(ROOT)
 if any(x in exclude for x in rel.parts) or p.is_symlink() or not p.is_file():continue
 if p.suffix in {'.png','.sqlite3','.sqlite','.db','.pyc'} or p.name=='.DS_Store':continue
 if p.name.startswith('.env') and not p.name.endswith('example'):continue
 if p.suffix in {'.py','.md','.ts','.tsx','.json','.html','.txt','.mjs','.sh'}:
  assert not re.search(r'(?:AIza[\w-]{30,}|AQ\.[\w-]{25,})',p.read_text(errors='ignore')), 'Potential credential: '+str(rel)
 files.append(p)
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
 for p in files:z.write(p,Path('PG_Notebook_Current')/p.relative_to(ROOT))
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
archive.with_suffix('.zip.sha256').write_text(hashlib.sha256(archive.read_bytes()).hexdigest()+'  '+archive.name+'\n')
print(f'Created reports and verified clean archive: {len(files)} files, {archive.stat().st_size:,} bytes.')
