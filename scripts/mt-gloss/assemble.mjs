/**
 * Assemble the lane-150 machine-translation candidates into one stamped file.
 * Each line: {w, f, F, T:1, model, prompt, batch, date}. Retry outputs replace
 * the first attempt for the same headword. Refuses to write if any input
 * headword lacks a candidate or any candidate still fails validate.mjs.
 * Usage: node scripts/mt-gloss/assemble.mjs <model-id> <date YYYY-MM-DD>
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { checkOne } from './validate.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const W = path.join(ROOT, 'scripts/mt-gloss/work');
const [model, date] = process.argv.slice(2);
const readN = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'scripts/mt-gloss', f))).digest('hex').slice(0, 12);
const pMain = hash('prompt-ru-fr.md'), pRetry = hash('retry-note.md');
// Accepted after review: validator false positives (French "are"; game titles kept as names).
const ACCEPT = new Set(['сотка', 'ваха', 'хойка', 'хойщик']);
const input = readN(path.join(W, 'translate-b2.ndjson'));
for (const f of fs.readdirSync(path.join(W, 'run2')).filter((f) => f.startsWith('batch-')).sort()) input.push(...readN(path.join(W, 'run2', f)));
const got = new Map();
for (const f of fs.readdirSync(path.join(W, 'run')).filter((f) => f.startsWith('out-')).sort()) {
  const batch = f.slice(4, 7);
  for (const o of readN(path.join(W, 'run', f))) got.set(o.id, { ...o, batch, prompt: pMain });
}
for (const f of fs.readdirSync(path.join(W, 'run2')).filter((f) => f.startsWith('out-')).sort()) {
  const batch = `L${f.slice(4, 7)}`;
  for (const o of readN(path.join(W, 'run2', f))) got.set(o.id, { ...o, batch, prompt: pMain });
}
input.push(...readN(path.join(W, 'run3', 'batch-000.ndjson')));
for (const o of readN(path.join(W, 'run3', 'out-000.ndjson'))) got.set(o.id, { ...o, batch: 'P000', prompt: pMain });
// run4: headwords lane A's name-sense strip (A0n) newly blanked, plus WikDict rows refused as names
for (const f of fs.readdirSync(path.join(W, 'run4')).filter((f) => f.startsWith('batch-')).sort()) input.push(...readN(path.join(W, 'run4', f)));
for (const f of fs.readdirSync(path.join(W, 'run4')).filter((f) => f.startsWith('out-')).sort()) {
  const batch = `N${f.slice(4, 7)}`;
  for (const o of readN(path.join(W, 'run4', f))) got.set(o.id, { ...o, batch, prompt: pMain });
}
for (const o of readN(path.join(W, 'retry/out-r1.ndjson'))) got.set(o.id, { ...o, batch: 'r1', prompt: `${pMain}+${pRetry}` });
const out = [], bad = [];
for (const r of input) {
  const o = got.get(r.id);
  const why = checkOne(r, o).filter(() => !ACCEPT.has(r.w));
  if (why.length) { bad.push({ w: r.w, why }); continue; }
  out.push({ w: r.w, f: o.f, F: o.F, T: 1, model, prompt: o.prompt, batch: o.batch, date });
}
if (bad.length) { console.error('REFUSED', bad.length, JSON.stringify(bad.slice(0, 10))); process.exit(1); }
fs.writeFileSync(path.join(W, 'mt-candidates.ndjson'), out.map((o) => JSON.stringify(o)).join('\n') + '\n');
console.log({ written: out.length, promptHash: pMain });
