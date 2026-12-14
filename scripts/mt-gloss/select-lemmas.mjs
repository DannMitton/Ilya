/**
 * Lane 150, second selection. The first (select.mjs) took headwords as entries
 * whose l equals the key. Forms inherit from the entry their own l names, and
 * about 9,000 such entries do not name themselves: reflexive verbs whose l is the
 * non-reflexive verb (ссориться → ссорить, with its own English "to quarrel"),
 * and proper names whose l differs only in case (смолян → Смолян). Their forms
 * print a French blank. This selects every entry that some form inherits from,
 * with a lexical English gloss and no lexical French, not already selected or
 * filled by lane A. Writes work/translate-lemmas.ndjson.
 * Usage: node scripts/mt-gloss/select-lemmas.mjs <bundle of packages/dictionary/src/gloss.ts>
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadPayload } from './load.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const G = await import(path.resolve(process.argv[2]));
const W = path.join(ROOT, 'scripts/mt-gloss/work');
const { core, gloss } = loadPayload(path.join(ROOT, 'data'));
const rd = (f) => new Set(fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l).w));
const done = new Set([...rd(path.join(W, 'translate-all.ndjson')), ...rd(path.join(W, 'pointers.ndjson'))]);
const lex = (s) => s && !G.isGrammatical(s.replace(/…$/, '').trim());
const first = (s) => (s || '').split(';')[0].trim();
const targets = new Set();
for (const [, e] of core) if (core.has(e.l)) targets.add(e.l);
for (const [w, e] of core) if (e.l && e.l.toLowerCase() === w) targets.add(w);
const out = [];
for (const w of targets) {
  if (done.has(w)) continue;
  const e = core.get(w), g = gloss.get(w) || {};
  const E = g.E || e.e || '';
  if (!E || !lex(first(E))) continue;
  if (lex(e.f) || (g.F && lex(first(g.F)))) continue;
  out.push({ w, p: e.p, E });
}
out.sort((a, b) => (a.w < b.w ? -1 : 1));
fs.writeFileSync(path.join(W, 'translate-lemmas.ndjson'), out.map((r, i) => JSON.stringify({ id: 30001 + i, ...r })).join('\n') + '\n');
const pos = {}; for (const r of out) pos[r.p] = (pos[r.p] || 0) + 1;
console.log({ n: out.length, pos });
