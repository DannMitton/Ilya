/**
 * Lane 150: Dann's spot-check sample (brief section 4, B2 "After").
 * 100 lane-B machine-translated headwords drawn without replacement, weighted by
 * how often the poem library prints them (a form counts toward the headword whose
 * French it shows), plus 50 drawn uniformly from those the library never prints.
 * Usage: node scripts/mt-gloss/dann-sample.mjs <out.csv>
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadPayload, rng } from './load.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const W = path.join(ROOT, 'scripts/mt-gloss/work');
const { manifest, core, gloss } = loadPayload(path.join(ROOT, 'data'));
const mt = new Map(fs.readFileSync(path.join(W, 'mt-candidates.ndjson'), 'utf8').trim().split('\n').map((l) => { const r = JSON.parse(l); return [r.w, r]; }));
const inp = new Map();
for (const f of ['translate-b2.ndjson', 'run3/batch-000.ndjson']) for (const l of fs.readFileSync(path.join(W, f), 'utf8').trim().split('\n')) { const r = JSON.parse(l); inp.set(r.w, r); }
for (const f of fs.readdirSync(path.join(W, 'run2')).filter((f) => f.startsWith('batch-'))) for (const l of fs.readFileSync(path.join(W, 'run2', f), 'utf8').trim().split('\n')) { const r = JSON.parse(l); inp.set(r.w, r); }
// Only words whose machine French actually stands in the shipped data (T flag).
const live = [...mt.keys()].filter((w) => gloss.get(w)?.T || core.get(w)?.t);
const poems = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', manifest.poemFiles[0]), 'utf8'));
const freq = new Map();
for (const p of poems.entries) for (const tok of (p.textModern || '').toLowerCase().normalize('NFC').match(/[а-яё]+(?:-[а-яё]+)*/g) || []) {
  const e = core.get(tok); if (!e) continue;
  const h = mt.has(tok) ? tok : mt.has(e.l) ? e.l : null;
  if (h) freq.set(h, (freq.get(h) || 0) + 1);
}
const R = rng(150);
const rep = live.filter((w) => freq.has(w));
const pick = [];
const pool = rep.map((w) => [w, freq.get(w)]);
while (pick.length < 100 && pool.length) {
  const tot = pool.reduce((a, [, n]) => a + n, 0);
  let x = R() * tot, i = 0;
  for (; i < pool.length - 1; i++) { x -= pool[i][1]; if (x < 0) break; }
  pick.push({ w: pool[i][0], set: 'repertoire', n: pool[i][1] });
  pool.splice(i, 1);
}
const tail = live.filter((w) => !freq.has(w));
for (let i = tail.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [tail[i], tail[j]] = [tail[j], tail[i]]; }
for (const w of tail.slice(0, 50)) pick.push({ w, set: 'tail', n: 0 });
const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
const rows = [['#', 'set', 'times in poem library', 'Russian', 'part of speech', 'English (Wiktionary)', 'French under the word', 'French on the word card', 'Your verdict: right / awkward / wrong', 'Your better French (optional)'].map(q).join(',')];
pick.forEach((p, i) => { const r = mt.get(p.w); rows.push([i + 1, p.set, p.n, p.w, inp.get(p.w)?.p, inp.get(p.w)?.E, r.f, r.F, '', ''].map(q).join(',')); });
fs.writeFileSync(process.argv[2], '﻿' + rows.join('\n') + '\n');
console.log({ liveMachine: live.length, inRepertoire: rep.length, tail: tail.length, sample: pick.length });
