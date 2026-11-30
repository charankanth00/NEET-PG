import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const inventory=JSON.parse(read('src/data/anatomy-plan.json'));
const code=read('src/features/learning/prototypeLessons.ts');
for (const id of ['ANAT-S02-C02-U04','ANAT-S10-C05-U01']) {
  if (!inventory.units.some(u=>u.id===id)) throw new Error(`Unknown prototype unit: ${id}`);
  const block=code.split(`unitId: '${id}'`)[1]?.split('  }')[0];
  if (!block) throw new Error(`Prototype missing: ${id}`);
  const sessions=(block.match(/\{ id:/g)||[]).length;
  if (sessions!==4) throw new Error(`${id}: expected four planned sessions, found ${sessions}`);
}
for (const filename of ['src/features/learning/StudyPane.tsx','src/features/learning/RevisionPane.tsx','src/features/learning/MedicalLabPane.tsx','src/pages/LearningPage.tsx']) {
  if (!fs.existsSync(path.join(root,filename))) throw new Error(`Missing separate component: ${filename}`);
}
if (!read('src/lib/routes.ts').includes("hash.startsWith('/study/')")) throw new Error('Study route missing');
if (!read('src/pages/LearningPage.tsx').includes('Not published')) throw new Error('Draft-content disclaimer missing');
console.log('PASS: Two known-unit workspace prototypes, eight draft sessions, three separate modes, routes, and disclaimer.');
console.log('NOTE: Structural checks only. The compiled React page and educational content have not been reviewed.');
