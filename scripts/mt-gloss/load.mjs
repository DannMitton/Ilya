// Shared loader for the lane-150 machine-translation tooling.
// Reads the current dictionary payload (core + gloss tiers) from data/.
import fs from 'node:fs';
import path from 'node:path';

export function readShard(file) {
  const out = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const t = line.trim().replace(/,$/, '');
    if (!t.startsWith('["')) continue;
    out.push(JSON.parse(t));
  }
  return out;
}

export function loadPayload(dataDir) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'dictionary-manifest.json'), 'utf8'));
  const core = new Map();
  for (const f of manifest.files) for (const [w, e] of readShard(path.join(dataDir, f))) core.set(w, e);
  const gloss = new Map();
  for (const f of manifest.glossFiles) for (const [w, g] of readShard(path.join(dataDir, f))) gloss.set(w, g);
  return { manifest, core, gloss };
}

// Deterministic PRNG (mulberry32) so samples are reproducible.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
