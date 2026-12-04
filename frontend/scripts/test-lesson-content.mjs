import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import ts from 'typescript';
async function load(file) {
 const code = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}
const { lessonDrafts, draftMetadata } = await load('../src/features/learning/lessonDrafts.ts');
const { lessonPrototypes } = await load('../src/features/learning/prototypeLessons.ts');
const { plexusNodes, plexusEdges, upstreamPath } = await load('../src/features/learning/plexusGraph.ts');
assert.equal(draftMetadata.reviewer, null);
assert.match(draftMetadata.reviewStatus, /Awaiting/);
const sessions = Object.values(lessonPrototypes).flatMap(p => p.sessions);
assert.equal(sessions.length, 8);
for (const session of sessions) {
 const d = lessonDrafts[session.id];
 assert(d && d.sections.length >= 2 && d.takeaways.length >= 2);
 assert(d.recall.question && d.recall.answer && d.references.length);
 for (const ref of d.references) assert.equal(new URL(ref.url).protocol, 'https:');
}
const ids = new Set(plexusNodes.map(n => n.id));
assert.equal(ids.size, plexusNodes.length);
for (const [a,b] of plexusEdges) assert(ids.has(a) && ids.has(b));
assert.deepEqual([...upstreamPath('ulnar')].filter(n => /^C\d|^T1$/.test(n)).sort(), ['C8','T1']);
assert(upstreamPath('median').has('lateral') && upstreamPath('median').has('medial'));
assert(!upstreamPath('median').has('posterior'));
const manifest=JSON.parse(readFileSync(new URL('../public/medical-assets/ASSET_PROVENANCE.json',import.meta.url)));
for (const asset of manifest) {
 const bytes=readFileSync(new URL(`../public/medical-assets/${asset.file}`,import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);
 assert.equal(asset.medicalReview,'pending');
}
console.log('PASS: all eight draft sessions, review metadata, graph integrity, median/ulnar connections, image provenance checksums. Not a medical approval.');
