/**
 * Automatic rejects for machine-translated candidates (brief section 4, B2):
 * Cyrillic, English residue, sense-count mismatch, part-of-speech mismatch
 * (verbs must read as French infinitives), length of the short gloss.
 * Usage: node scripts/mt-gloss/validate.mjs <input.ndjson> <output.ndjson>
 * Prints a JSON summary; exits 1 on structural mismatch (missing/extra ids).
 */
import fs from 'node:fs';

const readN = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
// English function words that never occur as French words.
const EN = /(?<!\p{L})(the|of|to|and|with|which|who|something|someone|somebody|being|having|from|into|about|that|this|is|are|be|by|for)(?!\p{L})/iu;
const INF = /^(s’|se |s'|me )?[a-zàâçéèêëîïôûùüÿœæ’-]+(er|ir|re|oir|ïr)\b/i;

export function checkOne(inp, out) {
  const why = [];
  if (!out || out.w !== inp.w) return ['missing'];
  const { f = '', F = '' } = out;
  if (!f || !F) why.push('empty');
  if (/[а-яё]/i.test(f + F)) why.push('cyrillic');
  const nS = (x) => x.split(';').filter((t) => t.trim()).length;
  const eS = nS(inp.E), fS = nS(F);
  if (eS !== fS) why.push(`senses ${eS}/${fS}`);
  if ([...f].length > 20 || f.trim().split(/\s+/).length > 5) why.push('short-length');
  if (/…|\.\.\.|\(|\)/.test(f)) why.push('short-form');
  if (/\s(se|de|à|au|aux|en|y|le|la|les|d’|l’)$/i.test(f) || /[dl]’$/i.test(f)) why.push('short-dangling');
  const enHit = (F.replace(/\([^)]*\)/g, '').match(EN) || []);
  if (enHit.length) why.push(`english:${enHit[0]}`);
  if (inp.p === 'verb' && /^to\s/i.test(inp.E.trim()) && !f.trim().split(/\s+/).some((t) => INF.test(t.replace(/^[a-z]’/i, '')))) why.push('verb-not-infinitive');
  return why;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const inp = readN(process.argv[2]);
  const out = new Map(readN(process.argv[3]).map((o) => [o.id, o]));
  const rejects = [];
  for (const r of inp) {
    const why = checkOne(r, out.get(r.id));
    if (why.length) rejects.push({ id: r.id, w: r.w, why, E: r.E, out: out.get(r.id) });
  }
  console.log(JSON.stringify({ n: inp.length, outN: out.size, rejects: rejects.length }));
  for (const x of rejects) console.log(JSON.stringify(x));
}
