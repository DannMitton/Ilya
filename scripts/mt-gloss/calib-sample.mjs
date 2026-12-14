/**
 * Draw a calibration round: N headwords from calib-pool.ndjson (seeded),
 * excluding any word used in an earlier round. Writes
 *   work/calib-r<R>/batch-<k>.ndjson   input for the translator (no French)
 *   work/calib-r<R>/answers.ndjson     the Wiktionnaire French, for the judge only
 * Usage: node scripts/mt-gloss/calib-sample.mjs <round> <seed> [n=1000] [batch=250]
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadPayload, rng } from './load.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const [round, seed, n = 1000, bsize = 250] = process.argv.slice(2).map(Number);
const work = path.join(ROOT, 'scripts/mt-gloss/work');
const pool = fs.readFileSync(path.join(work, 'calib-pool.ndjson'), 'utf8').trim().split('\n').map(JSON.parse);
const used = new Set();
for (const d of fs.readdirSync(work).filter((d) => /^calib-r\d+$/.test(d) && d !== `calib-r${round}`)) {
  for (const l of fs.readFileSync(path.join(work, d, 'answers.ndjson'), 'utf8').trim().split('\n')) used.add(JSON.parse(l).w);
}
const cand = pool.filter((r) => !used.has(r.w));
const R = rng(seed);
for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
const pick = cand.slice(0, n);
const { gloss } = loadPayload(path.join(ROOT, 'data'));
const dir = path.join(work, `calib-r${round}`);
fs.mkdirSync(dir, { recursive: true });
const ans = [];
for (let b = 0; b * bsize < pick.length; b++) {
  const rows = pick.slice(b * bsize, (b + 1) * bsize).map((r, i) => ({ id: b * bsize + i + 1, w: r.w, p: r.p, E: r.E }));
  fs.writeFileSync(path.join(dir, `batch-${b + 1}.ndjson`), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  for (const r of rows) ans.push({ id: r.id, w: r.w, p: r.p, F: gloss.get(r.w).F });
}
fs.writeFileSync(path.join(dir, 'answers.ndjson'), ans.map((r) => JSON.stringify(r)).join('\n') + '\n');
const pos = {};
for (const r of pick) pos[r.p] = (pos[r.p] || 0) + 1;
console.log({ round, seed, n: pick.length, available: cand.length, pos });
