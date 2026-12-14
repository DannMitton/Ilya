/**
 * Lane 150: split translate-lemmas.ndjson into (a) entries whose English equals
 * the English of the entry their own l names (participles and -ся forms that carry
 * the verb's gloss): these copy that entry's French at export, no translation; and
 * (b) the rest, written as run2 batches of 250 for translation.
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadPayload } from './load.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const W = path.join(ROOT, 'scripts/mt-gloss/work');
const { core, gloss } = loadPayload(path.join(ROOT, 'data'));
const E = (w) => gloss.get(w)?.E || core.get(w)?.e || '';
const rows = fs.readFileSync(path.join(W, 'translate-lemmas.ndjson'), 'utf8').trim().split('\n').map(JSON.parse);
const copy = [], tr = [];
for (const r of rows) {
  const t = core.get(r.w).l, tw = core.has(t) ? t : t.toLowerCase();
  if (tw !== r.w && core.has(tw) && E(tw) === r.E) copy.push({ w: r.w, from: tw }); else tr.push(r);
}
fs.writeFileSync(path.join(W, 'inherit-from-target.ndjson'), copy.map((r) => JSON.stringify(r)).join('\n') + '\n');
fs.mkdirSync(path.join(W, 'run2'), { recursive: true });
for (let b = 0; b * 250 < tr.length; b++)
  fs.writeFileSync(path.join(W, 'run2', `batch-${String(b).padStart(3, '0')}.ndjson`), tr.slice(b * 250, (b + 1) * 250).map((r) => JSON.stringify(r)).join('\n') + '\n');
console.log({ copy: copy.length, translate: tr.length, batches: Math.ceil(tr.length / 250) });
