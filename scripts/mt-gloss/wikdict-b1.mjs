/**
 * Lane 150, step B1: WikDict ru-fr gap-fill (human-sourced, no T flag).
 * Uses only simple_translation rows with max_score >= 100: a judged sample of
 * 100 such rows agreed with the English gloss 100/100; rows below 100 agreed
 * 79/100 (1-99) and 75/100 (<1), under the 85% mark, so they go to B2 instead.
 * Writes work/wikdict-candidates.ndjson {w,f,F,src} and work/translate-b2.ndjson
 * (the headwords left for machine translation, renumbered).
 * Usage: node scripts/mt-gloss/wikdict-b1.mjs <ru-fr.sqlite3 exported as TSV>
 *   (TSV: written_rep \t trans_list \t max_score, made with the sqlite3 CLI or Python)
 */
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const work = path.join(ROOT, 'scripts/mt-gloss/work');
const norm = (s) => s.normalize('NFD').replace(/́/g, '').normalize('NFC').toLowerCase();
const best = new Map();
for (const line of fs.readFileSync(process.argv[2], 'utf8').split('\n')) {
  if (!line) continue;
  const [w, tl, sc] = line.split('\t');
  const k = norm(w), s = Number(sc) || 0;
  if (!best.has(k) || s > best.get(k).s) best.set(k, { tl, s });
}
const tr = fs.readFileSync(path.join(work, 'translate-all.ndjson'), 'utf8').trim().split('\n').map(JSON.parse);
const cand = [], rest = [];
const fits = (x) => [...x].length <= 20 && x.split(/\s+/).length <= 5 && !/[()…]/.test(x);
for (const r of tr) {
  const b = best.get(r.w);
  if (b && b.s >= 100) {
    const items = b.tl.split(' | ').map((x) => x.trim()).filter(Boolean);
    const f = items.find(fits);
    if (f && !/[а-яё]/i.test(b.tl)) { cand.push({ w: r.w, f, F: items.join(', '), src: 'wikdict', score: b.s }); continue; }
  }
  rest.push(r);
}
fs.writeFileSync(path.join(work, 'wikdict-candidates.ndjson'), cand.map((c) => JSON.stringify(c)).join('\n') + '\n');
fs.writeFileSync(path.join(work, 'translate-b2.ndjson'), rest.map((r, i) => JSON.stringify({ id: i + 1, w: r.w, p: r.p, E: r.E })).join('\n') + '\n');
console.log({ wikdict: cand.length, b2: rest.length });
