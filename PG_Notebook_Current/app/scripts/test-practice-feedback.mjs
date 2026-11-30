import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const require = createRequire(import.meta.url);
function compile(file) {
  let code = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  for (const name of ['react', 'react/jsx-runtime']) {
    const url = pathToFileURL(require.resolve(name)).href;
    code = code.replaceAll(`"${name}"`, JSON.stringify(url)).replaceAll(`'${name}'`, JSON.stringify(url));
  }
  return `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
}
const { QuestionOptions } = await import(compile('../src/features/practice/PracticeCards.tsx'));
const question = { question: 'Test question', options: ['Alpha', 'Beta', 'Gamma', 'Delta'], answerIndex: 1 };
const render = choice => renderToStaticMarkup(createElement(QuestionOptions, { question, choice, select() {} }));
assert.doesNotMatch(render(null), /answer-correct|answer-incorrect|disabled/);
assert.match(render(1), /answer-correct/);
assert.match(render(1), /Correct answer.*Your choice/);
assert.doesNotMatch(render(1), /answer-incorrect/);
assert.match(render(0), /answer-incorrect/);
assert.match(render(0), /answer-correct/);
assert.match(render(0), /Your choice · Incorrect/);
assert.equal((render(0).match(/disabled=""/g) || []).length, 4);
const { readRoute } = await import(compile('../src/lib/routes.ts'));
for (const page of ['mcqs', 'flashcards']) {
  globalThis.window = { location: { hash: `#/${page}/ANAT-S02-C02-U04` } };
  assert.deepEqual(readRoute(), { page, unitId: 'ANAT-S02-C02-U04' });
  window.location.hash = `#/${page}`;
  assert.deepEqual(readRoute(), { page, unitId: null });
  window.location.hash = `#/${page}/%bad`;
  assert.deepEqual(readRoute(), { page, unitId: null });
}
console.log('PASS: unanswered/correct/incorrect rendering, answer locking, topic practice routes, generic routes and malformed-link recovery.');
