/**
 * homograph-defaults.mjs — lane 155: make the likelier reading a homograph's default
 *
 * The page prints element 0 of a homograph array: its stress, its IPA, and its
 * gloss. build-homographs.mjs (policy 2) kept element 0 as the entry the build
 * first shipped, so no stress would move. For a few spellings that entry is the
 * rare reading, and the page sang the wrong word: горе́ (dative of гора́,
 * mountain) in 30 repertoire places that mean го́ре, grief.
 *
 * RULING (Dann, 2026-12-14 19:50 UTC, decision card): where poems mean the
 * reading with another stress, the stress and the gloss switch together. The
 * singer can still tap the other reading; the word card lists it.
 *
 * What this script does, for each word in DEFAULTS:
 *  1. Moves the chosen reading to element 0 of data/homographs.json.
 *  2. Rewrites the word's shard entry (s, e, f, p, l) and gloss-tier line (E, F)
 *     from that reading. The French was already the likelier reading's: the
 *     French Wiktionnaire row is keyed by spelling, so it named го́ре « peine,
 *     chagrin » while the English and the stress named the mountain.
 *  3. Gives the demoted reading its own full English (from the gloss tier) and a
 *     reviewed French short gloss, so the word card shows it in both languages.
 *  4. Writes a new hash generation (same hash rule as
 *     french-gloss-fill-transform.mjs), patches the manifest, removes the old
 *     generation. Then run `pnpm dict:compact`, update the .gitignore whitelist,
 *     and re-pin the hash.
 *
 * Idempotent: a word whose element 0 already is the chosen reading is skipped.
 * Run it AFTER french-gloss-fill-transform.mjs whenever the transform is rerun.
 *
 * USAGE  node scripts/homograph-defaults.mjs [--dry]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

/**
 * word -> the reading to promote (matched on s and l), its page glosses, and a
 * French short for the reading it demotes. Glosses reviewed in both languages.
 */
export const DEFAULTS = {
  горе: { s: 0, l: 'горе', e: 'grief, sorrow', f: 'peine, chagrin', demotedF: 'montagne' },
  мало: { s: 0, l: 'мало', p: 'adv', e: 'little, few', f: 'peu', demotedF: 'petit' },
  сорока: { s: 1, l: 'сорока', e: 'magpie', f: 'pie', demotedF: 'quarante' },
  кружка: { s: 0, l: 'кружка', e: 'mug, tankard', f: 'chope, tasse', demotedF: 'cercle, anneau' },
  ворон: { s: 0, l: 'ворон', e: 'raven', f: 'corbeau', demotedF: 'corneille' },
  село: { s: 1, l: 'село', e: 'village', f: 'village, bourg', demotedF: 's’asseoir' },
  дорогой: { s: 2, l: 'дорогой', e: 'dear, precious', f: 'cher, précieux', demotedF: 'route, chemin' },
  // Lane 169 (Grayson 2012): по́лка, a shelf (p. 195); на́чал, he began (p. 271); старины́ in Pushkin's line (p. 302).
  полка: { s: 0, l: 'полка', e: 'shelf', f: 'étagère', demotedF: 'régiment (génitif)' },
  начал: { s: 0, l: 'начать', p: 'verb', e: 'began', f: 'commença', demotedF: 'commencements (génitif pluriel)' },
  старины: { s: 2, l: 'старина', e: 'of olden times', f: 'du temps jadis', demotedF: 'temps jadis' },
};

function readNDJSON(file, onEntry) {
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const t = line.trim();
    if (t) onEntry(JSON.parse(t));
  }
}

function main() {
  const dry = process.argv.includes('--dry');
  const root = process.cwd();
  const dataDir = path.join(root, 'data');
  const manifestPath = path.join(dataDir, 'dictionary-manifest.json');
  const oldManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const fail = (msg) => { throw new Error(`${msg} Aborting; nothing written.`); };

  const order = [];
  const cores = new Map();
  for (const f of oldManifest.files) readNDJSON(path.join(dataDir, f), ([w, c]) => { order.push(w); cores.set(w, c); });
  const glosses = new Map();
  for (const f of oldManifest.glossFiles) readNDJSON(path.join(dataDir, f), ([w, g]) => glosses.set(w, g));
  const homographsPath = path.join(dataDir, 'homographs.json');
  const homographs = JSON.parse(fs.readFileSync(homographsPath, 'utf8'));

  let changed = 0;
  for (const [w, d] of Object.entries(DEFAULTS)) {
    const entries = homographs[w];
    const core = cores.get(w);
    if (!Array.isArray(entries) || !core) fail(`${w} is not a homograph in the shards.`);
    const match = (e) => e.s === d.s && e.l === d.l && (!d.p || e.p === d.p);
    if (match(entries[0])) { console.log(`skip     ${w} (already the default)`); continue; }
    const i = entries.findIndex(match);
    if (i < 0) fail(`${w}: no reading with s=${d.s}, l=${d.l}.`);
    const chosen = entries[i];
    const old0 = entries[0];
    const oldGloss = glosses.get(w) ?? {};
    if (oldGloss.T || core.t) fail(`${w} carries a machine flag; review by hand.`);

    // The demoted reading keeps its own senses, now carried on the element.
    const demoted = { s: old0.s, e: old0.e, f: d.demotedF, p: old0.p, l: old0.l };
    if (oldGloss.E) demoted.E = oldGloss.E;
    demoted.F = d.demotedF;

    const newCore = { s: chosen.s, e: d.e, f: d.f, p: chosen.p, l: chosen.l };
    const newGloss = {};
    const E = chosen.E ?? chosen.e;
    if (E) newGloss.E = E;
    const F = oldGloss.F ?? chosen.F;
    if (F) newGloss.F = F;

    const rest = entries.filter((_, j) => j !== 0 && j !== i);
    homographs[w] = [{ ...newCore }, demoted, ...rest];
    cores.set(w, newCore);
    glosses.set(w, newGloss);
    changed++;
    console.log(`default  ${w}: s ${old0.s} (${old0.e}) -> s ${chosen.s} (${d.e} / ${d.f})`);
  }

  const coreLines = order.map((w) => JSON.stringify([w, cores.get(w)]));
  const glossLines = [];
  for (const w of order) if (glosses.has(w)) glossLines.push(JSON.stringify([w, glosses.get(w)]));
  const hash = crypto.createHash('md5').update(coreLines.join('\n')).update('\n').update(glossLines.join('\n')).digest('hex').slice(0, 8);
  console.log(`new content hash: ${hash} (was ${oldManifest.hash}); ${changed} defaults changed`);
  if (dry || hash === oldManifest.hash) return;

  const half = Math.ceil(coreLines.length / 2);
  const glossHalf = Math.ceil(glossLines.length / 2);
  const out = [
    [`dictionary.${hash}-a.json`, coreLines.slice(0, half)],
    [`dictionary.${hash}-b.json`, coreLines.slice(half)],
    [`dictionary.${hash}-gloss-a.json`, glossLines.slice(0, glossHalf)],
    [`dictionary.${hash}-gloss-b.json`, glossLines.slice(glossHalf)],
  ];
  for (const [name, lines] of out) fs.writeFileSync(path.join(dataDir, name), lines.join('\n'), 'utf8');
  fs.writeFileSync(homographsPath, JSON.stringify(homographs), 'utf8');
  const manifest = { ...oldManifest, version: new Date().toISOString().slice(0, 10), hash, files: out.slice(0, 2).map(([n]) => n), glossFiles: out.slice(2).map(([n]) => n) };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  for (const f of [...oldManifest.files, ...oldManifest.glossFiles]) {
    if (!manifest.files.includes(f) && !manifest.glossFiles.includes(f)) fs.rmSync(path.join(dataDir, f), { force: true });
  }
  console.log('written  shards, homographs.json, manifest; old generation removed');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { main(); } catch (err) { console.error(err.message); process.exit(1); }
}
