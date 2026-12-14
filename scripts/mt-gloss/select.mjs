/**
 * Lane 150 (French gloss fill, lane B): select headwords.
 *
 * Writes, under scripts/mt-gloss/work/:
 *   translate-all.ndjson   headwords to machine-translate (English only today,
 *                          English first sense lexical, not a pointer)
 *   pointers.ndjson        headwords whose English first sense is a pointer
 *                          (left to lane A's A1 resolver; never translated)
 *   calib-pool.ndjson      headwords with a Wiktionnaire French gloss, outside
 *                          the repertoire (so no stage 7C mapping is used as truth)
 * Input lines carry only {id, w, p, E}: never any French.
 *
 * Usage: node scripts/mt-gloss/select.mjs <gloss.mjs bundle of packages/dictionary/src/gloss.ts>
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadPayload } from './load.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const G = await import(path.resolve(process.argv[2]));
const { manifest, core, gloss } = loadPayload(path.join(ROOT, 'data'));

// Repertoire lemmas (stage 7C mapped French onto repertoire words in March 2026;
// those are not Wiktionnaire text and must not serve as calibration truth).
const poems = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', manifest.poemFiles[0]), 'utf8'));
const rep = new Set();
for (const p of poems.entries) {
  for (const tok of (p.textModern || '').toLowerCase().normalize('NFC').match(/[а-яё]+(?:-[а-яё]+)*/g) || []) {
    rep.add(tok);
    const e = core.get(tok);
    if (e) rep.add(e.l);
  }
}

const lex = (s) => s && !G.isGrammatical(s.replace(/…$/, '').trim());
const first = (s) => (s || '').split(';')[0].trim();
const out = { translate: [], pointers: [], pool: [] };
for (const [w, e] of core) {
  if (e.l !== w) continue;
  const g = gloss.get(w) || {};
  const E = g.E || e.e || '';
  const F = g.F || '';
  if (!E) continue;
  const hasFr = lex(e.f) || (F && lex(first(F)));
  const rec = { w, p: e.p, E };
  if (G.isGrammatical(first(E))) { if (!hasFr) out.pointers.push(rec); continue; }
  if (!hasFr) { out.translate.push(rec); continue; }
  if (F && lex(first(F)) && !rep.has(w)) out.pool.push(rec);
}
const dir = path.join(ROOT, 'scripts/mt-gloss/work');
fs.mkdirSync(dir, { recursive: true });
const write = (name, rows) =>
  fs.writeFileSync(path.join(dir, name), rows.map((r, i) => JSON.stringify({ id: i + 1, ...r })).join('\n') + '\n');
write('translate-all.ndjson', out.translate);
write('pointers.ndjson', out.pointers);
write('calib-pool.ndjson', out.pool);
console.log({ translate: out.translate.length, pointers: out.pointers.length, pool: out.pool.length, repertoireTokens: rep.size });
