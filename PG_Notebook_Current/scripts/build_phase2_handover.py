"""Generate the readable report and a clean, reproducible source archive."""
from pathlib import Path
import html, re, json, zipfile, hashlib
ROOT = Path(__file__).resolve().parents[1]

def inline(s):
    s = html.escape(s)
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    return re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', s)

lines = (ROOT/'README.md').read_text().splitlines()
out=[]; in_code=False; in_list=False; in_table=False
for line in lines:
    if line.startswith('```'):
        if in_list: out.append('</ul>'); in_list=False
        out.append('</code></pre>' if in_code else '<pre><code>'); in_code=not in_code
        continue
    if in_code: out.append(html.escape(line)+'\n'); continue
    if not line.startswith('- ') and in_list: out.append('</ul>'); in_list=False
    if not line.startswith('|') and in_table: out.append('</tbody></table></div>'); in_table=False
    if line.startswith('|'):
        cells=[x.strip() for x in line.strip('|').split('|')]
        if all(re.fullmatch(r'[:\- ]+', c) for c in cells): continue
        if not in_table: out.append('<div class="table-wrap"><table><tbody>'); in_table=True
        out.append('<tr>'+''.join('<td>'+inline(c)+'</td>' for c in cells)+'</tr>'); continue
    match=re.match(r'^(#{1,6}) (.*)',line)
    if match:
        level=len(match[1]); out.append(f'<h{level}>{inline(match[2])}</h{level}>')
    elif line.startswith('- '):
        if not in_list: out.append('<ul>'); in_list=True
        out.append('<li>'+inline(line[2:])+'</li>')
    elif line.strip(): out.append('<p>'+inline(line)+'</p>')
if in_list: out.append('</ul>')
style='''*{box-sizing:border-box}body{overflow-wrap:anywhere;margin:0;background:#edf3f6;color:#173347;font:16px/1.65 system-ui,sans-serif}header{background:#102b40;color:white;padding:48px max(24px,calc((100vw - 1060px)/2))}header p{max-width:800px}header small{color:#6ce0db;font-weight:700;letter-spacing:2px}.metrics{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.metrics span{padding:12px 18px;border:1px solid #4b6c80;border-radius:10px}main{max-width:1108px;margin:32px auto;padding:32px;background:white;border-radius:16px}h1{font-size:32px;line-height:1.2}h2{font-size:24px;border-top:1px solid #dae5e9;padding-top:28px;margin-top:40px}h3{font-size:20px}a{color:#087b80;overflow-wrap:anywhere}code{font-size:.88em;background:#edf4f6;padding:2px 5px;border-radius:4px;overflow-wrap:anywhere}pre{padding:18px;background:#edf4f6;overflow:auto;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere}pre code{padding:0}table{border-collapse:collapse;width:100%;font-size:14px}td{padding:12px;border:1px solid #d9e4e9;vertical-align:top}tr:first-child{background:#e2f4f3;font-weight:700}.table-wrap{overflow:auto}li{margin:8px 0}footer{padding:24px;text-align:center;color:#4b6578}@media(max-width:600px){header{padding:28px 18px}main{padding:20px;margin:16px 8px}h1{font-size:27px}h2{font-size:22px}td{min-width:135px}}@media print{body{background:white}header{color:#173347;background:white;padding:0}main{margin:0;padding:0}h2{break-after:avoid}pre,table{break-inside:avoid}}'''
report='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PG Notebook · Phase 2 Handover</title><style>'+style+'</style><header><small>PG NOTEBOOK · 19 NOVEMBER 2026</small><h1>Phase 2 development handover</h1><p>Software implementation and engineering checks are ready. Full original Phase 2 completion remains pending lesson expansion and qualified medical validation.</p><div class="metrics"><span>23 backend tests passed</span><span>8 core browser checks passed</span><span>18 Phase 2 browser groups passed</span></div></header><main>'+''.join(out)+'</main><footer>Local development report · No medical approval implied by engineering tests</footer></html>'
(ROOT/'Phase_2_Report.html').write_text(report)
gates={'engineering_workflows':'implemented and tested','original_phase_2_complete':False,'lesson_content':'8 referenced draft sessions; expansion and qualified review pending','anatomy_3d':'abstract projected connectivity schematic; anatomically validated spatial model pending','histology':'two locally bundled sourced photographs; qualified interpretation review pending','production_release':'not deployed; device/Safari, security and operational readiness pending'}
(ROOT/'PHASE_2_EXIT_GATES.json').write_text(json.dumps(gates,indent=2)+'\n')
archive=ROOT.parent/'PG_Notebook_Phase_2_Development_Handover.zip'
skip={'.venv','node_modules','dist','__pycache__','.git','.pytest_cache','preview'}
files=[]
for p in sorted(ROOT.rglob('*')):
    rel=p.relative_to(ROOT)
    if any(x in skip for x in rel.parts) or not p.is_file() or p.is_symlink(): continue
    if p.suffix in {'.pyc','.sqlite3','.sqlite','.db','.png'}: continue
    if p.name.startswith('.env') and not p.name.endswith('example'): continue
    files.append(p)
for p in files:
    if p.suffix in {'.py','.ts','.tsx','.js','.mjs','.json','.md','.html','.sh','.bat','.txt'}:
        if re.search(r'(?:AIza[\w-]{30,}|AQ\.[\w-]{25,})',p.read_text(errors='ignore')):
            raise RuntimeError('Potential credential in '+str(p.relative_to(ROOT)))
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
    for p in files: z.write(p,Path('PG_Notebook_Current')/p.relative_to(ROOT))
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
sha=hashlib.sha256(archive.read_bytes()).hexdigest()
archive.with_suffix('.zip.sha256').write_text(sha+'  '+archive.name+'\n')
print(f'Created report and verified archive: {len(files)} files, {archive.stat().st_size:,} bytes. Credential-pattern scan passed.')
