import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const require = createRequire(import.meta.url);
const runtime = pathToFileURL(require.resolve('react/jsx-runtime')).href;
function compile(file, imports = {}) {
  const url = new URL(file, import.meta.url);
  const source = readFileSync(url, 'utf8');
  let code = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  for (const match of code.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
    const spec = match[1];
    if (!imports[spec]) {
      const tsx = new URL(spec + '.tsx', url);
      imports[spec] = compile(existsSync(tsx) ? tsx : new URL(spec + '.ts', url));
    }
  }
  for (const [from, to] of Object.entries({ 'react/jsx-runtime': runtime, 'react': pathToFileURL(require.resolve('react')).href, ...imports })) code = code.replaceAll(`"${from}"`, JSON.stringify(to)).replaceAll(`'${from}'`, JSON.stringify(to));
  return `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
}
const pane = compile('../src/features/learning/MedicalLabPane.tsx');
const { SynchronizedLab } = await import(compile('../src/features/learning/SynchronizedLab.tsx', { './MedicalLabPane': pane }));
const sessions = [
  { id: 'first', heading: 'First session', visualPlan: 'First visual plan' },
  { id: 'second', heading: 'Second session', visualPlan: 'Second visual plan' },
];
const prototype = { medium: 'anatomy', sessions };
function render(reading, manual = null) {
  return renderToStaticMarkup(createElement(SynchronizedLab, { prototype, readingSession: sessions[reading], manualSessionId: manual, setManualSessionId() {} }));
}
assert.match(render(0), /Following your lesson/);
assert.match(render(0), /First session<\/h3>/);
assert.match(render(1), /Second session<\/h3>/);
assert.match(render(1, 'first'), /Manual lab focus/);
assert.match(render(1, 'first'), /First session<\/h3>/);
assert.match(render(1, 'first'), /Follow lesson/);
assert.doesNotMatch(render(1), /Manual lab focus/);
assert.match(render(1, 'removed-session'), /Following your lesson/);
assert.match(render(1, 'removed-session'), /Second session<\/h3>/);
assert.match(render(0), /Original connectivity schematic/);
console.log('PASS: rendered lab follows reading, retains manual focus, offers follow control, recovers stale focus, and labels schematic limitations.');
