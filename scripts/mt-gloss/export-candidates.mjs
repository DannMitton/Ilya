/**
 * Lane 150: export lane B's candidates into the shared transform's folder
 * (scripts/french-gloss-fill/candidates/), in its row format ({word, f, F, ...}).
 *   b1-wikdict.ndjson        WikDict ru-fr, human-sourced: src "wikdict", never flagged
 *   b2-mt-<batch>.ndjson     machine translation, flagged t/T by the transform
 * Words that lane A's candidate files already hold are skipped (lane A wins).
 * Usage: node scripts/mt-gloss/export-candidates.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const W = path.join(ROOT, 'scripts/mt-gloss/work');
const C = path.join(ROOT, 'scripts/french-gloss-fill/candidates');
const readN = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
import { loadPayload } from './load.mjs';
// Only words the current payload leaves something to fill (no short f, or no full F):
// the transform is gap-fill only, and lane A's A1/A2 already reached the rest.
const { core, gloss } = loadPayload(path.join(ROOT, 'data'));
const open = (w) => !core.get(w)?.f || !gloss.get(w)?.F;
const filled = [];
const taken = new Set();
for (const n of fs.readdirSync(C).filter((n) => n.endsWith('.ndjson') && !n.startsWith('b1-') && !n.startsWith('b2-'))) for (const r of readN(path.join(C, n))) taken.add(r.word);
for (const n of fs.readdirSync(C).filter((n) => n.startsWith('b1-') || n.startsWith('b2-'))) fs.unlinkSync(path.join(C, n));
let skipped = 0;
const keep = (r) => {
  if (taken.has(r.w)) { skipped++; return false; }
  if (!open(r.w)) { filled.push([r.w, core.get(r.w).f, (gloss.get(r.w)?.F || '').slice(0, 80)]); return false; }
  return true;
};
const wd = readN(path.join(W, 'wikdict-candidates.ndjson')).filter(keep);
fs.writeFileSync(path.join(C, 'b1-wikdict.ndjson'), wd.map((r) => JSON.stringify({ word: r.w, f: r.f, F: r.F, src: 'wikdict', score: r.score })).join('\n') + '\n');
const byBatch = new Map();
for (const r of readN(path.join(W, 'mt-candidates.ndjson'))) {
  if (!keep(r)) continue;
  if (!byBatch.has(r.batch)) byBatch.set(r.batch, []);
  byBatch.get(r.batch).push({ word: r.w, f: r.f, F: r.F, model: r.model, prompt: r.prompt, batch: `b2-${r.batch}`, date: r.date });
}
let mt = 0;
for (const [b, rows] of byBatch) { mt += rows.length; fs.writeFileSync(path.join(C, `b2-mt-${b}.ndjson`), rows.map((r) => JSON.stringify(r)).join('\n') + '\n'); }
fs.writeFileSync(path.join(W, 'already-filled-by-lane-a.tsv'), 'word\tf\tF\n' + filled.map((r) => r.join('\t')).join('\n') + '\n');
console.log({ alreadyFilled: filled.length, wikdict: wd.length, mt, skippedLaneA: skipped, files: byBatch.size + 1 });
