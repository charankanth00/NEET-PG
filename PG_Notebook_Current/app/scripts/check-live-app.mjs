/** Verify a running Vite site belongs to PG Notebook and serves the catalog.
 * Run: npm run test:live -- http://127.0.0.1:5173
 * Node 18+; does not require Playwright. The backend must be running.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const site = (process.argv[2] ?? 'http://127.0.0.1:5173').replace(/\/$/, '');
const expected = JSON.parse(readFileSync(resolve('src/data/anatomy-plan.json'), 'utf8'));
let failed = false;
function result(ok, title, details = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${title}${details ? ` — ${details}` : ''}`);
  if (!ok) failed = true;
}
async function request(path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try { return await fetch(`${site}${path}`, { signal: controller.signal }); }
  finally { clearTimeout(timeout); }
}
try {
  const page = await request('/');
  const html = await page.text();
  result(page.ok, 'Frontend reachable', `HTTP ${page.status}`);
  result(/<title>[^<]*PG Notebook/i.test(html) && /src\/main\.tsx/.test(html),
    'Correct PG Notebook React development page',
    'Prevents confusing another project on the same port');
} catch (error) {
  result(false, 'Frontend reachable', String(error.message || error));
}
try {
  const response = await request('/api/catalog');
  result(response.ok, 'Backend catalog endpoint reachable', `HTTP ${response.status}`);
  const data = await response.json();
  result(Array.isArray(data.sections) && Array.isArray(data.chapters) && Array.isArray(data.units)
    && data.sections.length === expected.sections.length
    && data.chapters.length === expected.chapters.length
    && data.units.length === expected.units.length,
    'Catalog has the complete planned inventory',
    `${data.sections?.length ?? '?'} sections / ${data.chapters?.length ?? '?'} chapters / ${data.units?.length ?? '?'} units`);
  result(data.units?.every(unit => unit.status === 'planning-unverified') === true,
    'Medical content remains clearly marked unverified');
} catch (error) {
  result(false, 'Backend catalog response', String(error.message || error));
}
console.log(failed ? '\nCHECK FAILED: see the failed line(s) above.' : '\nLIVE SITE CHECKS PASSED.');
process.exitCode = failed ? 1 : 0;
