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
import { isGrammatical, isNameEntry, isNameSense } from '../french-gloss-fill-transform.mjs';
// Only words the current payload leaves something to fill (no short f, or no full F):
// the transform is gap-fill only, and lane A's A1/A2 already reached the rest.
const { core, gloss } = loadPayload(path.join(ROOT, 'data'));
const open = (w) => !core.get(w)?.f || !gloss.get(w)?.F;
const filled = [];
const taken = new Set();
for (const n of fs.readdirSync(C).filter((n) => n.endsWith('.ndjson') && !/^b[123]-/.test(n))) for (const r of readN(path.join(C, n))) taken.add(r.word);
for (const n of fs.readdirSync(C).filter((n) => n.startsWith('b1-') || n.startsWith('b2-') || n.startsWith('b3-'))) fs.unlinkSync(path.join(C, n));
let skipped = 0;
const keep = (r) => {
  if (taken.has(r.w)) { skipped++; return false; }
  if (!open(r.w)) { filled.push([r.w, core.get(r.w).f, (gloss.get(r.w)?.F || '').slice(0, 80)]); return false; }
  return true;
};
// Stub replacements (select-stubs.mjs): P2 rows and every run3 (P1) word.
const stub = new Set(readN(path.join(W, 'stub-overwrite.ndjson')).map((r) => r.w));
for (const r of readN(path.join(W, 'run3', 'batch-000.ndjson'))) stub.add(r.w);
const keep0 = keep;
const keepS = (r) => (stub.has(r.w) && !taken.has(r.w) ? true : keep0(r));
// WikDict rows: strip its markup (<u>oi</u> marks a stressed vowel), and refuse a
// row whose first French item is a name on a common word (целина "Céline", турне
// "Tournai"): lane A's A0n rule. Refused words go to machine translation (run4).
const wdRefused = [];
const stripTags = (x) => x.replace(/<[^>]+>/g, '');
const wd = readN(path.join(W, 'wikdict-candidates.ndjson'))
  .map((r) => ({ ...r, f: stripTags(r.f), F: stripTags(r.F) }))
  .filter((r) => {
    const c = core.get(r.w);
    if (c && !isNameEntry(c, gloss.get(r.w)) && isNameSense(r.F.split(',')[0], c.l)) { wdRefused.push(r.w); return false; }
    return true;
  })
  .filter(keepS);
fs.writeFileSync(path.join(W, 'wikdict-refused-names.txt'), wdRefused.join('\n') + '\n');
fs.writeFileSync(path.join(C, 'b1-wikdict.ndjson'), wd.map((r) => JSON.stringify({ word: r.w, ...(stub.has(r.w) ? { stub: 1 } : {}), f: r.f, F: r.F, src: 'wikdict', score: r.score })).join('\n') + '\n');
const byBatch = new Map();
for (const r of readN(path.join(W, 'mt-candidates.ndjson'))) {
  if (!keepS(r)) continue;
  if (!byBatch.has(r.batch)) byBatch.set(r.batch, []);
  byBatch.get(r.batch).push({ word: r.w, ...(stub.has(r.w) ? { stub: 1 } : {}), f: r.f, F: r.F, model: r.model, prompt: r.prompt, batch: `b2-${r.batch}`, date: r.date });
}
let mt = 0;
for (const [b, rows] of byBatch) { mt += rows.length; fs.writeFileSync(path.join(C, `b2-mt-${b}.ndjson`), rows.map((r) => JSON.stringify(r)).join('\n') + '\n'); }
// Entries whose English equals that of the entry their l names copy that entry's
// French as it stands after this export (its own data, or its candidate here),
// carrying its machine flag. Written as b3-inherit.ndjson.
const cand = new Map();
for (const r of wd) cand.set(r.w, { f: r.f, F: r.F, machine: false });
for (const r of readN(path.join(W, 'mt-candidates.ndjson'))) cand.set(r.w, { f: r.f, F: r.F, machine: true });
const written = new Set([...wd.map((r) => r.w), ...[...byBatch.values()].flat().map((r) => r.word)]);
const inh = [];
let inhNone = 0;
for (const { w, from } of readN(path.join(W, 'inherit-from-target.ndjson'))) {
  // A word written above as its own candidate (run4 translates some) keeps that row.
  if (taken.has(w) || !open(w) || written.has(w)) continue;
  const c = core.get(from), g = gloss.get(from);
  let src = null;
  if (c?.f && g?.F) src = { f: c.f, F: g.F, machine: !!(c.t || g.T) };
  else if (cand.has(from)) src = cand.get(from);
  const lexical = (x) => x && !isGrammatical(x.split(';')[0].trim());
  if (!src || !lexical(src.f) || !lexical(src.F)) { inhNone++; continue; }
  inh.push({ word: w, f: src.f, F: src.F, from, ...(src.machine ? { batch: 'b3-inherit' } : { src: 'inherit-human' }) });
}
fs.writeFileSync(path.join(C, 'b3-inherit.ndjson'), inh.map((r) => JSON.stringify(r)).join('\n') + '\n');
console.log({ inherit: inh.length, inheritNoSource: inhNone });
fs.writeFileSync(path.join(W, 'already-filled-by-lane-a.tsv'), 'word\tf\tF\n' + filled.map((r) => r.join('\t')).join('\n') + '\n');
console.log({ wikdictRefusedNames: wdRefused.length, alreadyFilled: filled.length, wikdict: wd.length, mt, skippedLaneA: skipped, files: byBatch.size + 1 });
