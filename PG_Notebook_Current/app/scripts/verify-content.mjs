import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../src/data/anatomy-plan.json', import.meta.url), 'utf8'));
assert.equal(data.sections.length, 12, 'Expected 12 sections');
assert.equal(data.chapters.length, 77, 'Expected 77 chapters');
assert.equal(data.units.length, 293, 'Expected 293 units');
for (const [name,items] of [['sections',data.sections],['chapters',data.chapters],['units',data.units]]) {
  assert.equal(new Set(items.map(x=>x.id)).size,items.length,`${name}: duplicate IDs`);
}
const sectionIds=new Set(data.sections.map(x=>x.id));
const chapterIds=new Set(data.chapters.map(x=>x.id));
const unitIds=new Set(data.units.map(x=>x.id));
for (const chapter of data.chapters) {
  assert(sectionIds.has(chapter.sectionId),`Unknown parent for ${chapter.id}`);
  for (const unitId of chapter.unitIds) assert(unitIds.has(unitId),`Unknown unit ${unitId}`);
}
for (const unit of data.units) assert(chapterIds.has(unit.chapterId),`Unknown chapter for ${unit.id}`);
for (const sec of data.sections) for (const chapId of sec.chapterIds) assert(chapterIds.has(chapId),`Unknown chapter ${chapId}`);
assert(data.units.every(u=>u.status==='planning-unverified'));
console.log('PASS: 12 sections, 77 chapters, 293 units; unique identifiers and valid relationships.');
console.log('NOTE: Structural checks only. Medical competency and lesson verification are not complete.');
