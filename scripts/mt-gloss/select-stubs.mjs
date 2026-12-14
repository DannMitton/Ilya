/**
 * Lane 150, third selection, measured after the first merge (dictionary a41d1487):
 *  P1  headwords whose English was a pointer (left to lane A's A1) that still print
 *      a French blank, where the English names a meaning after " : " (химчистка,
 *      "syllabic abbreviation of химическая чистка : dry cleaning"). Translated from
 *      that meaning: work/run3/batch-000.ndjson.
 *  P2  headwords whose only French is a grammatical stub pointing at another word
 *      (белена "génitif singulier de Белен"), so the page prints nothing. Their
 *      lane-B candidate replaces the stub (a declared overwrite, reported):
 *      work/stub-overwrite.ndjson.
 * Usage: node scripts/mt-gloss/select-stubs.mjs <bundle of packages/dictionary/src/gloss.ts>
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadPayload } from './load.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const G = await import(path.resolve(process.argv[2]));
const W = path.join(ROOT, 'scripts/mt-gloss/work');
const { core, gloss } = loadPayload(path.join(ROOT, 'data'));
const dict = {};
for (const [w, x] of core) { const e = { ...x }; e.g = { en: e.e || '', fr: e.f || '', ...(e.t ? { t: 1 } : {}) }; dict[w] = e; }
G.setGlossDictionary(dict);
const blank = (w) => { const e = dict[w]; return !!G.formatGlossForDisplay(e.g, e.p, e.l, w, 'en') && !G.formatGlossForDisplay(e.g, e.p, e.l, w, 'fr'); };
const rd = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const p1 = [], p1skip = [];
for (const r of rd(path.join(W, 'pointers.ndjson'))) {
  if (!blank(r.w)) continue;
  const E = gloss.get(r.w)?.E || '';
  const senses = E.split(';').map((s) => s.trim()).map((s) => (s.includes(' : ') ? s.split(' : ').slice(1).join(' : ') : s)).filter((s) => s && !G.isGrammatical(s));
  if (!senses.length) { p1skip.push(r.w); continue; }
  p1.push({ id: 60001 + p1.length, w: r.w, p: r.p, E: senses.join('; ') });
}
fs.mkdirSync(path.join(W, 'run3'), { recursive: true });
fs.writeFileSync(path.join(W, 'run3', 'batch-000.ndjson'), p1.map((r) => JSON.stringify(r)).join('\n') + '\n');
const cand = new Map(rd(path.join(W, 'mt-candidates.ndjson')).map((r) => [r.w, r]));
for (const r of rd(path.join(W, 'wikdict-candidates.ndjson'))) cand.set(r.w, { ...r, src: 'wikdict' });
const filled = fs.readFileSync(path.join(W, 'already-filled-by-lane-a.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t')[0]);
const p2 = [], p2skip = [];
for (const w of filled) {
  if (!blank(w)) continue;
  const c = core.get(w), g = gloss.get(w) || {};
  const stubF = !c.f || G.isGrammatical(c.f.replace(/…$/, ''));
  const stubFull = !g.F || G.isGrammatical(g.F.split(';')[0].trim());
  if (!stubF || !stubFull || !cand.has(w)) { p2skip.push(`${w}\t${c.f}\t${(g.F || '').slice(0, 60)}`); continue; }
  p2.push({ w, was: { f: c.f, F: g.F }, f: cand.get(w).f, F: cand.get(w).F, ...(cand.get(w).src ? { src: cand.get(w).src } : {}) });
}
fs.writeFileSync(path.join(W, 'stub-overwrite.ndjson'), p2.map((r) => JSON.stringify(r)).join('\n') + '\n');
fs.writeFileSync(path.join(W, 'stub-left.tsv'), 'word\tf\tF\n' + p2skip.join('\n') + '\n');
console.log({ p1: p1.length, p1NoMeaning: p1skip.length, p2: p2.length, p2Left: p2skip.length });
