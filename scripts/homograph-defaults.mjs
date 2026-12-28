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

  // LANE 181. RULING (Dann, 2026-12-22): "literary or poetic meaning for most", the everyday meaning "for the most common
  // words". Each word was read in every line of the poem library where it occurs (docs/sessions/table-lane-181-*.md).
  // `t: 1` marks French that is a machine translation in the data, so it keeps its circled T. An empty demotedF means
  // the data holds no French for that reading: the card then shows its English, marked EN, instead of another word's French.
  // `ownF` keeps the spelling's full French off both readings where it names a third (вина́, « culpabilité »).
  // Dann ruled five new French glosses on 2026-12-22: воле, порой, самой and самом, теплишь and теплит, стрелкам.
  душе: { s: 1, l: 'душа', e: 'soul', f: 'âme', demotedF: 'esprit' },
  молю: { s: 1, l: 'молить', e: 'to implore, to pray', f: 'implorer', t: 1, demotedF: 'mite' },
  моли: { s: 1, l: 'молить', e: 'to implore, to pray', f: 'implorer', t: 1, demotedF: 'mite' },
  воле: { s: 0, l: 'воля', e: 'will, freedom', f: 'volonté, liberté', demotedF: 'bœuf' },
  венец: { s: 1, l: 'венец', e: 'crown', f: 'couronne', demotedF: '' },
  венцы: { s: 1, l: 'венец', e: 'crown', f: 'couronne', demotedF: '' },
  венце: { s: 1, l: 'венец', e: 'crown', f: 'couronne', demotedF: '' },
  милей: { s: 1, l: 'милый', e: 'dear, sweet', f: 'gentil, agréable', demotedF: 'mile' },
  мука: { s: 0, l: 'мука', e: 'pain, anguish', f: 'supplice', demotedF: 'farine' },
  муки: { s: 0, l: 'мука', e: 'pain, anguish', f: 'supplice', demotedF: 'farine' },
  муке: { s: 0, l: 'мука', e: 'pain, anguish', f: 'supplice', demotedF: 'farine' },
  муку: { s: 0, l: 'мука', e: 'pain, anguish', f: 'supplice', demotedF: 'farine' },
  мукой: { s: 0, l: 'мука', e: 'pain, anguish', f: 'supplice', demotedF: 'farine' },
  мукою: { s: 0, l: 'мука', e: 'pain, anguish', f: 'supplice', demotedF: 'farine' },
  голубка: { s: 1, l: 'голубка', e: 'dove', f: 'colombe', demotedF: 'pigeon' },
  голубки: { s: 1, l: 'голубка', e: 'dove', f: 'colombe', demotedF: 'pigeon' },
  голубке: { s: 1, l: 'голубка', e: 'dove', f: 'colombe', demotedF: 'pigeon' },
  голубку: { s: 1, l: 'голубка', e: 'dove', f: 'colombe', demotedF: 'pigeon' },
  голубкам: { s: 1, l: 'голубка', e: 'dove', f: 'colombe', demotedF: 'pigeon' },
  голубками: { s: 1, l: 'голубка', e: 'dove', f: 'colombe', demotedF: 'pigeon' },
  голубках: { s: 1, l: 'голубка', e: 'dove', f: 'colombe', demotedF: 'pigeon' },
  ау: { s: 1, l: 'ау', e: 'hello?', f: 'hé !', demotedF: '' },
  вина: { s: 1, l: 'вино', e: 'wine', f: 'vin', demotedF: 'vin', ownF: true },
  минет: { s: 0, l: 'минуть', e: 'to pass, to elapse', f: 'passer', demotedF: 'fellation' },
  еду: { s: 0, l: 'ехать', e: 'to go, to ride', f: 'aller', demotedF: 'nourriture' },
  дорог: { s: 0, l: 'дорогой', e: 'dear, precious', f: 'cher, précieux', demotedF: 'route, chemin' },
  мести: { s: 0, l: 'месть', e: 'revenge, vengeance', f: 'vengeance', demotedF: 'balayer' },
  дымке: { s: 0, l: 'дымка', e: 'haze, mist', f: 'brume', demotedF: 'fumée' },
  дымку: { s: 0, l: 'дымка', e: 'haze, mist', f: 'brume', demotedF: 'fumée' },
  тверди: { s: 0, l: 'твердь', e: 'firmament', f: 'firmament', t: 1, demotedF: 'répéter' },
  теплишь: { s: 0, l: 'теплить', e: 'to burn', f: 'faire brûler', demotedF: 'adoucir' },
  теплит: { s: 0, l: 'теплить', e: 'to burn', f: 'faire brûler', demotedF: 'adoucir' },
  горю: { s: 1, l: 'гореть', e: 'to burn', f: 'bruler', demotedF: 'peine, chagrin' },
  таю: { s: 1, l: 'таить', e: 'to hide, to conceal', f: 'cacher', demotedF: 'fondre' },
  замком: { s: 1, l: 'замок', e: 'lock', f: 'serrure', demotedF: '' },
  порой: { s: 1, l: 'порой', p: 'adv', e: 'at times', f: 'parfois', demotedF: 'temps' },
  здорово: { s: 1, l: 'здорово', p: 'intj', e: 'hi!, hello!', f: 'salut !', demotedF: '' },
  проклятый: { s: 1, l: 'проклятый', e: 'damned, cursed', f: 'maudit', demotedF: '' },
  пугала: { s: 1, l: 'пугать', e: 'to frighten', f: 'effrayer', demotedF: 'épouvantail' },
  стрелкам: { s: 1, l: 'стрелок', e: 'shooter, archer', f: 'tireur, archer', demotedF: 'aiguille' },
  паря: { s: 1, l: 'парить', e: 'to soar, to glide', f: 'planer', demotedF: 'cuire à la vapeur' },
  парить: { s: 1, l: 'парить', e: 'to soar, to glide', f: 'planer', demotedF: 'cuire à la vapeur' },
  семью: { s: 1, l: 'семья', e: 'family', f: 'famille', demotedF: 'sept' },
  богаче: { s: 1, l: 'богатый', e: 'rich, wealthy', f: 'riche', demotedF: 'homme riche' },
  дохни: { s: 1, l: 'дохнуть', e: 'to breathe', f: 'respirer', demotedF: 'mourir' },
  валит: { s: 1, l: 'валить', e: 'to fall thickly', f: 'tomber', demotedF: 'renverser' },
  самой: { s: 0, l: 'самый', e: 'the very', f: 'même', demotedF: 'soi-même' },
  самом: { s: 0, l: 'самый', e: 'the very', f: 'même', demotedF: 'soi-même' },
  запою: { s: 2, l: 'запеть', e: 'to start singing', f: 'se mettre à chanter', t: 1, demotedF: 'beuverie' },
  узнаю: { s: 2, l: 'узнавать', e: 'to recognize', f: 'reconnaître', demotedF: 'reconnaître' },
  признаю: { s: 2, l: 'признавать', e: 'to recognize', f: 'reconnaître', t: 1, demotedF: 'reconnaître' },
  проводите: { s: 2, l: 'проводить', e: 'to lead, to guide', f: 'mener, conduire', demotedF: 'mener, conduire' },
  набегает: { s: 2, l: 'набегать', e: 'to run, to dash', f: 'courir sur', demotedF: 'courir sur' },
  подходите: { s: 2, l: 'подходить', e: 'to approach', f: 'approcher', demotedF: 'approcher' },
  // One word, two of its own forms: only the stress moves.
  земли: { s: 1, l: 'земля', e: 'earth', f: 'terre', demotedF: 'terre' },
  моря: { s: 0, l: 'море', e: 'sea', f: 'mer', demotedF: 'mer' },
  сердца: { s: 0, l: 'сердце', e: 'heart', f: 'cœur', demotedF: 'cœur' },
  красоты: { s: 2, l: 'красота', e: 'beauty', f: 'beauté', demotedF: 'beauté' },
  высоты: { s: 2, l: 'высота', e: 'height', f: 'altitude, hauteur', demotedF: 'altitude, hauteur' },
  глубины: { s: 2, l: 'глубина', e: 'depth', f: 'profondeur', demotedF: 'profondeur' },
  пустоты: { s: 2, l: 'пустота', e: 'emptiness, void', f: 'vide, néant', demotedF: 'vide, néant' },
  стороны: { s: 2, l: 'сторона', e: 'side', f: 'côté', demotedF: 'côté' },
  поры: { s: 1, l: 'пора', e: 'time', f: 'temps', demotedF: 'temps' },
  толпы: { s: 1, l: 'толпа', e: 'crowd, throng', f: 'foule', demotedF: 'foule' },
  крыльца: { s: 1, l: 'крыльцо', e: 'porch, stoop', f: 'porche', demotedF: 'porche' },
  луны: { s: 1, l: 'луна', e: 'moon', f: 'lune', demotedF: 'lune' },
  войны: { s: 1, l: 'война', e: 'war, warfare', f: 'guerre', demotedF: 'guerre' },
  тюрьмы: { s: 1, l: 'тюрьма', e: 'prison, jail', f: 'prison', demotedF: 'prison' },
  страны: { s: 1, l: 'страна', e: 'country', f: 'pays', demotedF: 'pays' },
  росы: { s: 1, l: 'роса', e: 'dew', f: 'rosée', demotedF: 'rosée' },
  зимы: { s: 1, l: 'зима', e: 'winter', f: 'hiver', demotedF: 'hiver' },
  узды: { s: 1, l: 'узда', e: 'bridle', f: 'bride', demotedF: 'bride' },
  тела: { s: 0, l: 'тело', e: 'body', f: 'corps', demotedF: 'corps' },
  грома: { s: 0, l: 'гром', e: 'thunder', f: 'tonnerre', demotedF: 'tonnerre' },
  ловите: { s: 1, l: 'ловить', e: 'to catch', f: 'attraper', demotedF: 'attraper' },
  судите: { s: 1, l: 'судить', e: 'to judge', f: 'juger', demotedF: 'juger' },
  пустите: { s: 1, l: 'пустить', e: 'to let', f: 'laisser', demotedF: 'laisser' },
  научите: { s: 2, l: 'научить', e: 'to teach', f: 'enseigner', demotedF: 'enseigner' },
  научитесь: { s: 2, l: 'научиться', e: 'to learn', f: 'apprendre', demotedF: 'apprendre' },
  // SONG TRIAL (2026-12-24), under the same ruling. Verse metre over the 327 poems: души́, of the soul, in 16 of 16
  // places with a settled metre (of all 31 places, 5 in three poems mean the plural ду́ши); виде́ние, an apparition, in 7 of 7
  // («Как мимолётное виденье»); провиде́ние, Providence. The spellings in -ье follow, since they are looked up under -ие.
  души: { s: 1, l: 'душа', e: 'soul', f: 'âme', demotedF: 'âmes' },
  видение: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видения: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видений: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видению: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видением: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видении: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видениям: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видениями: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  видениях: { s: 1, l: 'видение', e: 'apparition, vision', f: 'apparition, vision', demotedF: 'vue' },
  провидение: { s: 2, l: 'провидение', e: 'Providence', f: 'Providence', demotedF: 'prévoyance' },
  провидения: { s: 2, l: 'провидение', e: 'Providence', f: 'Providence', demotedF: 'prévoyance' },
  провидению: { s: 2, l: 'провидение', e: 'Providence', f: 'Providence', demotedF: 'prévoyance' },
  провидением: { s: 2, l: 'провидение', e: 'Providence', f: 'Providence', demotedF: 'prévoyance' },
  провидении: { s: 2, l: 'провидение', e: 'Providence', f: 'Providence', demotedF: 'prévoyance' },
};

/**
 * Lane 181: headwords whose short English names the wrong sense on every form.
 * сучок is a small branch (its own full gloss says so; the short read "bitch",
 * су́чка's); бор in a poem is a pine forest, as its French already says.
 * драгой (dear) printed « drague », a dredge (дра́га): it takes дорогой's French.
 */
export const LEMMA_GLOSSES = {
  сучок: { from: 'bitch', e: 'small branch' },
  бор: { from: 'boron', e: 'pine forest', E: 'pine forest; boron' },
  драгой: { from: 'dear', e: 'dear', f: 'cher, précieux' },
};

/**
 * Lane 183: French for a reading behind the default. Lane 181 took « culpabilité, faute » off ви́но's row and left
 * вина́ (guilt) without any, so choosing it printed a blank. вину́ and вине́ find it through their headword.
 */
export const SIBLING_FRENCH = {
  вина: { s: 1, l: 'вина', f: 'culpabilité, faute' },
  // RULED by Dann 2026-12-28 06:53 UTC: « il faut » under надо, нужно, and до́лжно. This is до́лжно ("it is necessary"), not должно́, "owed".
  должно: { s: 0, l: 'должно', f: 'il faut' },
};

/**
 * French that belongs to another word, on one form of a headword whose other forms are right: the French Wiktionnaire row for «божья» is
 * « maladie », and every other form of божий has « divin ». Applied only while the wrong French is still there.
 */
export const FORM_FRENCH = {
  божья: { l: 'божий', from: 'maladie', f: 'divin' },
};

/** The words added in lane 181: their full French is the reviewed short, never the spelling's row. */
const LANE_181 = new Set(Object.keys(DEFAULTS).slice(Object.keys(DEFAULTS).indexOf('душе')));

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

    // The demoted reading keeps its own senses, now carried on the element.
    const demoted = { s: old0.s, e: old0.e, f: d.demotedF, p: old0.p, l: old0.l };
    if (oldGloss.E) demoted.E = oldGloss.E;
    // Two forms of one word share its full French, unless that only describes the form ("nominatif pluriel de море").
    const shared = LANE_181.has(w) && !d.ownF && old0.l === chosen.l && old0.p === chosen.p && d.f === d.demotedF && oldGloss.F && !/[а-яё]/i.test(oldGloss.F) ? oldGloss.F : undefined;
    const machine = d.t || (d.f === d.demotedF && core.t);
    if (shared ?? d.demotedF) demoted.F = shared ?? d.demotedF;
    // The machine flag stays with the French it describes.
    if (core.t && d.demotedF) demoted.t = 1;
    if ((core.t || (shared && oldGloss.T)) && d.demotedF) demoted.T = 1;

    const newCore = { s: chosen.s, e: d.e, f: d.f, p: chosen.p, l: chosen.l, ...(machine ? { t: 1 } : {}) };
    const newGloss = {};
    const E = chosen.E ?? chosen.e;
    if (E) newGloss.E = E;
    // The French row is keyed by spelling. Where it names the demoted reading (молю, "mite"), the reviewed short stands.
    const F = LANE_181.has(w) ? (shared ?? d.f) : (oldGloss.F ?? chosen.F);
    if (F) newGloss.F = F;
    if (machine || (shared && oldGloss.T)) newGloss.T = 1;

    const rest = entries.filter((_, j) => j !== 0 && j !== i);
    homographs[w] = [{ ...newCore }, demoted, ...rest];
    cores.set(w, newCore);
    glosses.set(w, newGloss);
    changed++;
    console.log(`default  ${w}: s ${old0.s} (${old0.e}) -> s ${chosen.s} (${d.e} / ${d.f})`);
  }

  for (const [l, fix] of Object.entries(LEMMA_GLOSSES)) {
    const correct = (entry) => { if (entry.l === l && entry.e === fix.from && (!fix.f || !entry.f)) { entry.e = fix.e; if (fix.f) entry.f = fix.f; changed++; return true; } return false; };
    for (const [w, core] of cores) if (correct(core) && fix.E) glosses.set(w, { E: fix.E, ...glosses.get(w) });
    for (const entries of Object.values(homographs)) if (Array.isArray(entries)) entries.forEach(correct);
  }

  for (const [w, d] of Object.entries(FORM_FRENCH)) {
    const core = cores.get(w);
    if (core?.l !== d.l) fail(`${w}: no entry of ${d.l}.`);
    if (core.f !== d.from) continue;
    core.f = d.f;
    glosses.set(w, { ...glosses.get(w), F: d.f });
    changed++;
  }

  let siblings = 0;
  for (const [w, d] of Object.entries(SIBLING_FRENCH)) {
    const entry = homographs[w]?.find((e, i) => i > 0 && e.s === d.s && e.l === d.l) ?? fail(`${w}: no reading with s=${d.s}, l=${d.l} behind the default.`);
    if (entry.f === d.f && entry.F === d.f) continue;
    Object.assign(entry, { f: d.f, F: d.f });
    siblings++;
  }

  const coreLines = order.map((w) => JSON.stringify([w, cores.get(w)]));
  const glossLines = [];
  for (const w of order) if (glosses.has(w)) glossLines.push(JSON.stringify([w, glosses.get(w)]));
  const hash = crypto.createHash('md5').update(coreLines.join('\n')).update('\n').update(glossLines.join('\n')).digest('hex').slice(0, 8);
  console.log(`new content hash: ${hash} (was ${oldManifest.hash}); ${changed} defaults changed`);
  if (dry) return;
  // A sibling's gloss lives in homographs.json alone, so the shards keep their hash.
  if (hash === oldManifest.hash) {
    if (siblings) fs.writeFileSync(homographsPath, JSON.stringify(homographs), 'utf8');
    console.log(`${siblings} sibling glosses written; shards unchanged`);
    return;
  }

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
