/**
 * French gloss fill transform (lane 149, lane A of the French gloss fill)
 *
 * Brief: /mnt/project-files/french-glosses/brief-code-french-gloss-fill_r4_2026-12-14.md
 * (ruled by Dann 2026-12-14 05:42 UTC: both steps, before the freeze). Report:
 * docs/sessions/report-code-lane-149_r1_2026-12-14.md.
 *
 * Mould: scripts/frwikt-enrich-transform.mjs (1d617631). It reads the current
 * two-tier payload, applies the steps below in order, refuses to write on any
 * accounting mismatch, hashes over core AND gloss tiers, writes four files under
 * the new hash, PATCHES the manifest (every key it does not own is copied, so
 * poemFiles and poemHash survive), patches homographs.json in step (element 0
 * stays equal to the shard entry), removes the old generation's files, and writes
 * a gitignored build report (scripts/french-gloss-fill-report.json).
 *
 * STEPS, in order (every run applies all of them; each is idempotent):
 *   A0n Proper-noun captures. Wiktionnaire's French rows are keyed by spelling,
 *       so a common word can carry the French of a name spelled the same way
 *       (ванна "génitif singulier de Ванн", the town of Vannes; тонкий "Tonkiï
 *       (nom de famille russe)"; вена "Vienne"). Where the entry is not a name
 *       (part of speech is not "name" and its English first sense starts in
 *       lower case and names no surname, given name, or place), the leading
 *       French senses that are about a name are dropped: a sense that starts with
 *       a capital letter (not an acronym, not a grammatical label), or a pointer
 *       to a capitalised word that is not the form's own lemma. A short f taken from a dropped sense (a
 *       case-blind prefix of it, three letters or more) is blanked, so the later
 *       steps refill it from a real sense, a target, or a lemma. Machine values
 *       (t, T) are never touched.
 *   A2  A form with a full French gloss F and no short f gets an f derived from
 *       the first lexical sense of F (no ellipsis; cut at a sense, comma, or word
 *       boundary within 20 characters; no dangling particle).
 *   MT  Machine-translated candidates (scripts/french-gloss-fill/candidates/*.ndjson,
 *       produced by the committed prompt scripts/french-gloss-fill/prompt.md) are
 *       merged GAP-FILL ONLY: F only where the form has none, f only where the form
 *       has none. Every value written this way carries the machine flag: "T":1 on
 *       the gloss-tier line (full F), "t":1 on the core entry (short f). A candidate
 *       for a form that already has both aborts the run (stale candidates).
 *   A1  Broken pointers, LAST, so a form gains French whenever its target does.
 *       A form is in scope when the first sense of its full gloss (E or F) is a
 *       grammatical pointer ("alternative form of и́ли", "past active participle
 *       of любить") and its short gloss in that language is not recognised as one,
 *       because the 20-character cut removed "of X" ("alternative form…"). For each
 *       language whose short gloss is a stub (empty, grammatical, or a cut of the
 *       pointer), in order: (1) the meaning after " : " in the form's own first
 *       sense in that language ("variante de весенний : printanier"); (2) the target's short gloss in that language, where the
 *       target exists, has the same part of speech, and is not itself a pointer
 *       (one hop only); (3) otherwise the form is listed in the report and left.
 *       A French value copied from a target carries the target's machine flag.
 *       This is a declared overwrite of e and f on these forms only; every
 *       overwritten value goes to the report. s, p, and l are never touched.
 *
 * GATE: s, p, and l are byte-identical for all forms (the transform aborts
 * otherwise), so no stress or IPA baseline can move.
 *
 * Usage: node scripts/french-gloss-fill-transform.mjs [--dry]
 *   --dry  compute and print the accounting, write nothing.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { withShards } from './dictionary-manifest.mjs';

// ── Frozen copies of the display rules (packages/dictionary/src/gloss.ts) ──
// The transform is plain Node and cannot import the TypeScript package. The
// unit test scripts/french-gloss-fill-transform.test.ts holds these equal to
// gloss.ts over every distinct short and first-sense gloss in the payload, so a
// change to gloss.ts that is not copied here fails a gate.

export function isGrammatical(gloss) {
  if (!gloss) return false;
  const cut = /(?:\.{2,}|…)\s*$/.test(gloss);
  gloss = gloss.replace(/\s*(?:\.{2,}|…)\s*$/, '');
  if (!gloss) return false;
  if (
    /^(short|inflection of|nominative|genitive|dative|accusative|instrumental|prepositional|comparative|superlative|alternative (spelling|form) of)(?:\s|$)/i.test(gloss) ||
    /\b(singular|plural)\s+(of|past|present|future)\b/i.test(gloss) ||
    /\b(participle|gerund|transgressive) of\b/i.test(gloss)
  ) return true;
  if (
    /^(forme|flexion|inflexion|nominatif|g[ée]nitif|datif|accusatif|instrumental|pr[ée]positionnel|comparatif|superlatif|variante)(?:\s|$)/i.test(gloss) ||
    (cut
      ? /^(pass[ée]|pr[ée]sent|futur|imparfait|conditionnel|imp[ée]ratif|subjonctif|perfectif|imperfectif|infinitif|aspect)(?:\s|$)/i
      : /^(pass[ée]|pr[ée]sent|futur|imparfait|conditionnel|imp[ée]ratif|subjonctif|perfectif|imperfectif|infinitif|aspect)\s/i
    ).test(gloss) ||
    /^(premi[èe]re|deuxi[èe]me|troisi[èe]me) personne/i.test(gloss) ||
    /^(masculin|f[ée]minin) (singulier|pluriel)/i.test(gloss) ||
    /\b(singulier|pluriel)\s+(de|du|des)\b/i.test(gloss) ||
    /\b(participe|g[ée]rondif) (de|du|pass[ée]|pr[ée]sent)\b/i.test(gloss)
  ) return true;
  if (/\bof\s+[а-яёА-ЯЁ]/i.test(gloss)) return true;
  if (/(?:de|du|d')\s+[а-яёА-ЯЁ]/i.test(gloss)) return true;
  return false;
}

export function extractCleanGloss(gloss) {
  if (!gloss) return '';
  let working = gloss.split(';')[0].trim();
  working = working.replace(/\.\s*$/, '');
  let match = working.match(/translated as ["']?([^"'.,;/]+)/i);
  if (match) return match[1].replace(/["']/g, '').trim();
  match = working.match(/^(?:diminutive|augmentative|pejorative|endearing form) of [^:]+:\s*(.+)$/i);
  if (match) return match[1].trim();
  match = working.match(/^([^(]+)\s*\((?:a |the |first|second|third|singular|plural|subject|object|nominative|genitive|dative|accusative|masculine|feminine|neuter)[^)]*\)$/i);
  if (match) return match[1].trim();
  if (/^(mostly |generic |proximal |distal |demonstrative )/i.test(working)) {
    match = working.match(/\(([a-z][^)]{0,20})\)\s*$/i);
    if (match && !/\d/.test(match[1])) return match[1].trim();
  }
  return working;
}

export function extractLemmaFromGloss(gloss) {
  if (!gloss) return null;
  const match = gloss.match(/(?:of|de|du|d')\s+([а-яёА-ЯЁ́]+)(?:\s*\(|$|\s|,)/i);
  return match ? match[1].normalize('NFC').replace(/́/g, '').toLowerCase() : null;
}

// ── Pure rules (exported for tests) ─────────────────────────────────

export const SHORT_MAX = 20;
const DANGLING = /[,;]\s+(to|a|the|of|in|on|for|and|or|de|du|des|le|la|les|un|une|et|ou|se|s’|s'|à|au|aux|en|y)$/i;
const ELIDED = /[,;]\s+(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)[’'][^\s,;]*$/i;

/** The first sense of a full gloss, as the display reads it (before ";"). */
export function firstSense(full) {
  return (full ?? '').split(';')[0].trim();
}

/** True when the first sense of a full gloss is a grammatical pointer, not a meaning. */
export function isPointer(full) {
  if (!full) return false;
  return isGrammatical(extractCleanGloss(full));
}

/**
 * A short gloss of at most 20 characters, with no ellipsis: the first sense,
 * parentheticals out, cut at the last comma within 20 characters, otherwise at
 * the last word boundary, and never ending on a dangling particle (A2, A4 fix 2).
 */
export function shortFrom(text, max = SHORT_MAX) {
  let s = (text ?? '').split(';')[0];
  s = s.replace(/\s*\([^)]*\)/g, '').replace(/\s*\([^)]*$/, '').replace(/[()]/g, '');
  s = s.replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, '').replace(/\s*(?:\.{2,}|…)\s*$/, '');
  if (s.length > max) {
    const head = s.slice(0, max + 1);
    const comma = head.lastIndexOf(',');
    if (comma > 0) s = s.slice(0, comma);
    else {
      const space = head.lastIndexOf(' ');
      s = space > 0 ? s.slice(0, space) : s.slice(0, max);
    }
  }
  for (let i = 0; i < 3; i++) s = s.replace(DANGLING, '').replace(ELIDED, '').replace(/[,;:\s]+$/, '');
  return s.trim();
}

/** A2: the short French gloss from the first lexical sense of a full one, or '' when none. */
export function shortFromFullFrench(F) {
  for (const raw of (F ?? '').split(';')) {
    const sense = raw.trim().replace(/\.\s*$/, '');
    if (!sense || /[а-яёА-ЯЁ]/.test(sense) || isGrammatical(sense) || /^note d[’']usage/i.test(sense)) continue;
    // Lane 155: a whole sense a few letters over the limit is kept whole («relatif à la montagne»), not cut to a dangling «relatif à la».
    const whole = shortFrom(sense, SHORT_MAX + 4);
    const short = whole && !/\s(?:à|de|du|des|la|le|les|un|une|en|au|aux|et|ou)$/i.test(shortFrom(sense)) ? shortFrom(sense) : whole;
    if (short) return short;
  }
  return '';
}

/**
 * Is this short gloss a stub of a pointer? Empty, grammatical by itself
 * (after A0), or a 20-character cut of the full gloss's pointer sense.
 */
export function isStub(short, full) {
  if (!short) return true;
  if (isGrammatical(extractCleanGloss(short))) return true;
  if (!isPointer(full)) return false;
  const bare = short.replace(/\s*(?:\.{2,}|…)\s*$/, '');
  return firstSense(full).startsWith(bare);
}

/** Rule 1: the meaning after " : " in the form's own first sense, or ''. */
export function ownMeaning(full) {
  const sense = firstSense(full);
  const at = sense.indexOf(' : ');
  if (at < 0) return '';
  // The text before " : " must be the pointer itself, not a usage note ("Note d’usage : …").
  const head = sense.slice(0, at);
  if (/note d[’']usage/i.test(head) || !isGrammatical(extractCleanGloss(head))) return '';
  const meaning = sense.slice(at + 3).replace(/\s*\)+\s*$/, '').trim();
  if (!meaning || /[а-яёА-ЯЁ]/.test(meaning) || isGrammatical(meaning)) return '';
  return shortFrom(meaning);
}

/** The targets a pointer names, in order: in its English pointer, its French pointer, then its lemma. */
export function pointerTargets(word, core, gloss) {
  const out = [];
  const shortTarget = (x) => (x && isGrammatical(extractCleanGloss(x)) ? extractLemmaFromGloss(x) : null);
  const l = (core.l ?? '').toLowerCase();
  // A French pointer to a capitalised word that is not this form's lemma points at
  // a name spelled like it (ванна "génitif singulier de Ванн", the town of Vannes).
  const fPointer = isPointer(gloss?.F) ? firstSense(gloss.F) : '';
  const fTarget = fPointer ? extractLemmaFromGloss(fPointer) : null;
  const fToName = fTarget && fTarget !== l && !isNameEntry(core, gloss) && /(?:\bde|\bdu|d[’'])\s*[А-ЯЁ]/u.test(fPointer);
  for (const t of [isPointer(gloss?.E) ? extractLemmaFromGloss(firstSense(gloss.E)) : null, fToName ? null : fTarget, shortTarget(core.e), shortTarget(core.f), l]) {
    if (t && t !== word && !out.includes(t)) out.push(t);
  }
  return out;
}

/**
 * What a target prints in a language, as one stored short gloss: its curated
 * gloss (curated-glosses.ts), else its own short gloss where that is not a stub,
 * else its lemma's (the display's own lemma fallback, one step). The machine
 * flag comes from whichever entry supplied the French.
 */
export function printed(hit, lang, lookup) {
  const cur = hit.curated;
  if (cur && cur[lang]) return { text: cur[lang], machine: false };
  const own = lang === 'en' ? hit.core.e : hit.core.f;
  const full = lang === 'en' ? hit.gloss?.E : hit.gloss?.F;
  if (own && !isStub(own, full)) return { text: own, machine: lang === 'fr' && !!hit.core.t };
  const l = (hit.core.l ?? '').toLowerCase();
  const lemma = l ? lookup(l) : null;
  if (lemma && lemma !== hit) {
    if (lemma.curated && lemma.curated[lang]) return { text: lemma.curated[lang], machine: false };
    const ls = lang === 'en' ? lemma.core.e : lemma.core.f;
    const lf = lang === 'en' ? lemma.gloss?.E : lemma.gloss?.F;
    if (ls && !isStub(ls, lf)) return { text: ls, machine: lang === 'fr' && !!lemma.core.t };
  }
  return { text: '', machine: false };
}

/** The curated glosses, read from packages/dictionary/src/curated-glosses.ts (one entry per line). */
export function readCurated(file) {
  const out = new Map();
  const re = /^\s*\['([^']+)',\s*\{\s*en:\s*(['"])((?:(?!\2).)*)\2,\s*fr:\s*(['"])((?:(?!\4).)*)\4\s*\}\s*\],?/;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(re);
    if (m) out.set(m[1], { en: m[3], fr: m[5] });
  }
  return out;
}

/**
 * A1 for one form. `lookup(word)` gives { core, gloss } for a target. Returns
 * { changes: [{lang, from, to, rule, target, machine}], listed: [{lang, reason}] }.
 * Pure: the caller applies the changes.
 */
export function resolvePointer(word, core, gloss, lookup) {
  const changes = [];
  const listed = [];
  // A pointer form: its full gloss points at another word, or its short gloss does whole
  // ("variante de холодный", where the full French is only a surname).
  const shortPoints = [core.e, core.f].some((x) => x && isGrammatical(extractCleanGloss(x)) && extractLemmaFromGloss(x));
  if (!isPointer(gloss?.E) && !isPointer(gloss?.F) && !shortPoints) return { changes, listed };
  // In scope where a short gloss escapes the display's own pointer test (the brief's scope), or where
  // the display catches a stub and its one-step lemma fallback finds nothing (the lemma is the form
  // itself, or the lemma's own short gloss is a stub too: бегущая "participe présent…" → бегущий).
  const enEscapes = isPointer(gloss?.E) && core.e && !isGrammatical(extractCleanGloss(core.e));
  const frEscapes = isPointer(gloss?.F) && core.f && !isGrammatical(extractCleanGloss(core.f));
  const l = (core.l ?? '').toLowerCase();
  const lemmaHit = l && l !== word ? lookup(l) : null;
  const runtimeHas = (lang) => {
    if (!lemmaHit) return false;
    if (lemmaHit.curated && lemmaHit.curated[lang]) return true;
    const s = lang === 'en' ? lemmaHit.core.e : lemmaHit.core.f;
    return !!s && !isGrammatical(extractCleanGloss(s));
  };
  const blankEn = !!core.e && isGrammatical(extractCleanGloss(core.e)) && !runtimeHas('en');
  const blankFr = !!core.f && isGrammatical(extractCleanGloss(core.f)) && !runtimeHas('fr');
  if (!enEscapes && !frEscapes && !blankEn && !blankFr) return { changes, listed };

  const targets = pointerTargets(word, core, gloss);
  let target = null;
  for (const t of targets) {
    const hit = lookup(t);
    if (!hit) continue;
    // Same part of speech, except where the target is this word's own ё spelling ("alternative spelling of днём").
    if (hit.core.p !== core.p && t.replace(/ё/g, 'е') !== word) continue;
    const en = printed(hit, 'en', lookup);
    if (!en.text) continue;
    target = { word: t, ...hit };
    break;
  }

  for (const [lang, short, full] of [['en', core.e, gloss?.E], ['fr', core.f, gloss?.F]]) {
    // A language is repaired where its short gloss is a stub: empty, grammatical, or a cut of its pointer.
    if (!isStub(short, full)) continue;
    {
      const meaning = ownMeaning(full);
      if (meaning) {
        if (meaning !== short) changes.push({ lang, from: short ?? '', to: meaning, rule: 'own-meaning', target: '', machine: false });
        continue;
      }
    }
    if (target) {
      let { text: to, machine } = printed(target, lang, lookup);
      let rule = 'target';
      // Where the target prints no French, the form's own lexical French (A2's rule) stands, so a
      // later run's A2 finds nothing new to write.
      if (lang === 'fr' && !to) {
        to = shortFromFullFrench(gloss?.F);
        machine = false;
        if (to) rule = 'own-french';
      }
      if (to !== (short ?? '') || (lang === 'fr' && machine !== !!core.t)) changes.push({ lang, from: short ?? '', to, rule, target: target.word, machine });
      continue;
    }
    if (short) listed.push({ lang, reason: targets.length ? 'no target of the same part of speech that prints a meaning' : 'no target', target: targets.join(',') });
  }
  return { changes, listed };
}

/**
 * Merge one machine-translated candidate. Gap-fill only.
 * Returns { core, gloss, wroteShort, wroteFull }.
 */
export function mergeMachine(core, gloss, cand) {
  // Lane 150: WikDict rows (src "wikdict") are human-sourced Wiktionary text,
  // merged by the same gap-fill rule but never flagged.
  const machine = cand.src !== 'wikdict' && cand.src !== 'inherit-human';
  let wroteShort = false;
  let wroteFull = false;
  const nextCore = { ...core };
  let nextGloss = gloss ? { ...gloss } : null;
  // Lane 150: a candidate marked stub:1 replaces a French value that is only a
  // grammatical pointer at another word (белена "génitif singulier de Белен"),
  // which the page cannot print. A declared overwrite; the build report lists it.
  const stubF = cand.stub && core.f && core.f !== cand.f && isGrammatical(core.f);
  const stubFull = cand.stub && gloss?.F && gloss.F !== cand.F && isGrammatical(gloss.F.split(';')[0].trim());
  if ((!core.f || stubF) && cand.f) {
    nextCore.f = cand.f;
    if (machine) nextCore.t = 1;
    wroteShort = true;
  }
  if ((!(gloss && gloss.F) || stubFull) && cand.F) {
    const g = {};
    if (gloss?.E !== undefined) g.E = gloss.E;
    g.F = cand.F;
    if (machine) g.T = 1;
    nextGloss = g;
    wroteFull = true;
  }
  return { core: orderCore(nextCore), gloss: nextGloss, wroteShort, wroteFull };
}

/** Core key order: the source's own order, with t last. */
export function orderCore(core) {
  const out = {};
  for (const k of Object.keys(core)) if (k !== 't') out[k] = core[k];
  if (core.t) out.t = 1;
  return out;
}

// ── A0n: proper-noun captures ───────────────────────────────────────

const NAME_EN = /\b(?:surname|given name|patronymic|placename|place name|city|town|river|country|capital|village|region|island|lake)\b/i;

/** Is this entry a name in its own right (so a capitalised French gloss is right)? */
export function isNameEntry(core, gloss) {
  if (core.p === 'name') return true;
  const e = firstSense(gloss?.E || core.e || '');
  if (!e) return false; // no English yet (A1 fills it later): the part of speech decides
  if (!/^\p{Ll}/u.test(e)) return true;
  return NAME_EN.test(e);
}

/**
 * Is this French sense about a proper noun, not the common word? A sense that
 * starts with a capital letter, unless it is an acronym or a grammatical label.
 * A pointer to a capitalised Russian word is one only when that word is not the
 * form's own lemma: Wiktionnaire capitalises many ordinary targets ("datif
 * singulier de Жеребёнок" on жеребёнку), but ванна "génitif singulier de Ванн"
 * points at the town of Vannes.
 */
export function isNameSense(sense, lemma = '') {
  const s = (sense ?? '').trim();
  if (!s) return false;
  if (/[а-яёА-ЯЁ]/.test(s)) {
    if (!isGrammatical(extractCleanGloss(s)) || !/(?:\bde|\bdu|d[’'])\s*[А-ЯЁ]/u.test(s)) return false;
    const t = extractLemmaFromGloss(s);
    return !!t && t !== (lemma ?? '').toLowerCase();
  }
  if (isGrammatical(extractCleanGloss(s)) || /^note d[’']usage/i.test(s)) return false;
  if (!/^\p{Lu}/u.test(s)) return false;
  const head = s.split(/[\s,(]/)[0];
  if (/^\p{Lu}{2,}$/u.test(head)) return false; // an acronym: SDF, LSD
  return true;
}

/**
 * Drop the leading name senses of a French full gloss on a common word.
 * Returns null when nothing changes, else { F, dropped } (F '' when no sense is left).
 */
export function stripNameSenses(core, gloss) {
  if (!gloss?.F || gloss.T || isNameEntry(core, gloss)) return null;
  const senses = gloss.F.split(';').map((x) => x.trim());
  let i = 0;
  while (i < senses.length && isNameSense(senses[i], core.l)) i++;
  if (!i) return null;
  return { F: senses.slice(i).filter(Boolean).join('; '), dropped: senses.slice(0, i) };
}

/** Was this short f taken from one of the dropped senses? */
export function shortFromDropped(f, dropped) {
  const bare = (f ?? '').replace(/\s*(?:\.{2,}|…)\s*$/, '').trim().toLowerCase();
  if (bare.length < 3) return false;
  return dropped.some((d) => d.toLowerCase().startsWith(bare) || shortFrom(d).toLowerCase() === bare);
}

// ── A0t: lowercase name captures (lane 155) ─────────────────────────
// A0n finds a name by its capital letter. June's capitalisation fix (46a220e0)
// lowercased most of them on common words, so «tikhiï» (the surname Тихий) sat
// under тихий, « soloveï » under соловей, « louga, fleuve » under луга. A0t finds
// them by their letters instead: a French sense whose first item is one Latin
// word spelled like the Russian word or its lemma transliterated (French or
// English scheme), or a sense that opens by naming a surname or given name.
// A cognate is spared: where the English first word is spelled like the
// Russian too (урна "urn" « urne », царь "tsar"), the French is a real word.

const TR_FR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'io', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'ou', ф: 'f', х: 'kh', ц: 'ts', ч: 'tch', ш: 'ch', щ: 'chtch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'iou', я: 'ia', ѣ: 'e', і: 'i', ѳ: 'f', ѵ: 'i' };
const TR_EN = { ...TR_FR, ё: 'yo', ж: 'zh', й: 'y', у: 'u', х: 'kh', ч: 'ch', ш: 'sh', щ: 'shch', ю: 'yu', я: 'ya' };
const translitOf = (w, m) => [...(w ?? '').toLowerCase()].map((c) => m[c] ?? c).join('');
const latinOnly = (x) => (x ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    prev = cur;
  }
  return prev[b.length];
}
const near = (x, y) => !!x && !!y && editDistance(x, y) / Math.max(x.length, y.length) <= 0.34;
const NAME_OPENING = /^(?:nom de famille|prénom(?:\s+(?:masculin|féminin))?|patronyme)\b/i;
// A name sense on a common word that WikDict does know as a French word (луга
// « louga, fleuve… », чёрная « tchernaïa, fleuve… »): its second item says so.
const NAME_SECOND = /^[^,;(]+[,(]\s*(?:affluent|nom de famille|prénom)\b/i;
const PLACE_SECOND = /^[^,;(]+[,(]\s*(?:fleuve|rivière|ville|village|lac|île)\b/i;
/** The sense names a river, town, or person, and its first item is the Russian word spelled out (луга « louga, fleuve… »). */
function namesAPlace(text, word, lemma) {
  if (NAME_SECOND.test(text)) return true;
  if (!PLACE_SECOND.test(text)) return false;
  const h = latinOnly(text.split(/[,(]/)[0]);
  return [word, lemma].filter(Boolean).some((w) => [TR_FR, TR_EN].some((m) => editDistance(h, latinOnly(translitOf(w, m))) <= 2));
}
let FR_VOCAB = null;
/** Add the words of machine French (lanes 149, 150) to the known French words: the prompt never transliterates a common word. */
export function addKnownFrench(text) {
  for (const t of (text ?? '').toLowerCase().split(/[\s,;()'’:.!?«»"]+/)) if (t) frVocab().add(t);
}
/** French words known to WikDict (scripts/french-gloss-fill/fr-vocab-wikdict.txt): a real French word is not a transliteration. */
function frVocab() {
  if (!FR_VOCAB) {
    const file = new URL('./french-gloss-fill/fr-vocab-wikdict.txt', import.meta.url);
    FR_VOCAB = new Set(fs.readFileSync(file, 'utf8').split('\n').filter((l) => l && !l.startsWith('#')));
  }
  return FR_VOCAB;
}

/** Does this French text open with the Russian word (or its lemma) transliterated, rather than translated? */
export function isTransliteration(text, word, lemma, en) {
  const head = (text ?? '').split(/[,;(:]/)[0].trim().replace(/\s*(?:\.{2,}|…)\s*$/, '');
  if (!head || /\s/.test(head) || /[а-яёА-ЯЁ]/.test(head) || /^-|-$/.test(head)) return false;
  if (/[éèêëàâçôûùœæî]/i.test(head)) return false; // French spelling (bétonné): a romanisation uses no such accent
  const h = latinOnly(head);
  if (h.length < 3) return false;
  const sources = [word, lemma].filter(Boolean).flatMap((w) => [latinOnly(translitOf(w, TR_FR)), latinOnly(translitOf(w, TR_EN))]);
  if (!sources.some((t) => near(h, t))) return false;
  if (!namesAPlace(text, word, lemma)) {
    if (frVocab().has(head.toLowerCase())) return false; // a French word (génial, chantage, tremplin)
    // A romanisation, not a loanword respelt in French: it ends in ï (-ый, -ий, -ой) or is the transliteration to one letter.
    if (!/[iyo]?ï$/i.test(head) && !sources.some((t) => editDistance(h, t) <= 1)) return false;
  }
  // A cognate or loanword (урна "urn" « urne », царь "tsar" « tsar »): the French is at least as close to the English as to the transliteration.
  const enHead = latinOnly(firstSense(en).split(/[,(]/)[0].replace(/^(?:to|a|an|the)\s+/i, '').split(/\s+/)[0]);
  if (enHead.length >= 3 && editDistance(h, enHead) <= 1 + Math.min(...sources.map((t) => editDistance(h, t)))) return false;
  return true;
}

/** A0t: is this French sense a name or a transliteration standing on a common word? */
export function isLowerNameSense(sense, word, lemma, en, capitalised = false) {
  const s = (sense ?? '').trim();
  if (!s || /[а-яёА-ЯЁ]/.test(s) || isGrammatical(extractCleanGloss(s))) return false;
  if (NAME_OPENING.test(s) || namesAPlace(s, word, lemma)) return true;
  // An entry whose English is capitalised (May, Greek) may be a name in its own right: only an
  // inflected form spelled out letter for letter is a capture there (греков « grekov », a surname).
  if (capitalised) return isFormSpelledOut(s, word, lemma);
  return isTransliteration(s, word, lemma, en);
}

/** The French is this inflected form transliterated (to one letter), not its lemma: a surname built on the form. */
function isFormSpelledOut(text, word, lemma) {
  if (!word || !lemma || word === (lemma ?? '').toLowerCase()) return false;
  const head = (text ?? '').split(/[,;(:]/)[0].trim();
  const h = latinOnly(head);
  if (h.length < 3 || /\s|^-|-$/.test(head) || /[éèêëàâçôûùœæî]/i.test(head) || frVocab().has(head.toLowerCase())) return false;
  const form = [TR_FR, TR_EN].map((m) => latinOnly(translitOf(word, m)));
  const lem = [TR_FR, TR_EN].map((m) => latinOnly(translitOf(lemma, m)));
  return form.some((t) => editDistance(h, t) <= 1) && !lem.some((t) => editDistance(h, t) <= 1);
}

/** A0t on one form: the leading lowercase-name senses of F to drop, and whether the short f is one. */
export function lowerNameCapture(word, core, gloss, lemmaEnglish = '') {
  if (gloss?.T && core.t) return null;
  const own = gloss?.E || core.e || '';
  // A form whose English is a pointer ("accusative singular of у́рна") is judged by its lemma's English.
  const pointer = isGrammatical(extractCleanGloss(firstSense(own))) || /^(?:pre-1918|obsolete|archaic|dated|nonstandard|misspelling|synonym)\b/i.test(firstSense(own));
  const en = pointer && lemmaEnglish ? lemmaEnglish : own;
  if (core.p === 'name' || NAME_EN.test(firstSense(en))) return null; // a name: its French is a name too
  // A capitalised English meaning (May, Greek): the entry may be a name in its own right.
  const capitalised = /^\p{Lu}/u.test(firstSense(en)) && !/^(?:pre-1918|obsolete|archaic|alternative|dated)\b/i.test(firstSense(en));
  const out = { F: null, dropped: [], blankShort: false };
  if (gloss?.F && !gloss.T) {
    const senses = gloss.F.split(';').map((x) => x.trim());
    let i = 0;
    while (i < senses.length && isLowerNameSense(senses[i], word, core.l, en, capitalised)) i++;
    if (i) {
      out.F = senses.slice(i).filter(Boolean).join('; ');
      out.dropped = senses.slice(0, i);
    }
  }
  if (core.f && !core.t && (isLowerNameSense(core.f, word, core.l, en, capitalised) || (out.dropped.length && shortFromDropped(core.f, out.dropped)))) out.blankShort = true;
  return out.F === null && !out.blankShort ? null : out;
}

// ── IO helpers ──────────────────────────────────────────────────────

function readNDJSON(file, onEntry) {
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const t = line.trim();
    if (t) onEntry(JSON.parse(t));
  }
}

function readCandidates(dir) {
  const out = new Map();
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith('.ndjson')).sort()) {
    readNDJSON(path.join(dir, name), (row) => {
      const word = row.word;
      if (!word || (!row.f && !row.F)) throw new Error(`Bad candidate in ${name}: ${JSON.stringify(row)}. Aborting; nothing written.`);
      if (out.has(word)) throw new Error(`Duplicate candidate ${word} (${name}). Aborting; nothing written.`);
      out.set(word, { ...row, file: name });
    });
  }
  return out;
}

// ── Main ────────────────────────────────────────────────────────────

function main() {
  const dry = process.argv.includes('--dry');
  const root = process.cwd();
  const dataDir = path.join(root, 'data');
  const manifestPath = path.join(dataDir, 'dictionary-manifest.json');
  const oldManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const fail = (msg) => {
    throw new Error(`${msg} Aborting; nothing written.`);
  };

  // 1. Load.
  const order = [];
  const cores = new Map();
  for (const f of oldManifest.files) readNDJSON(path.join(dataDir, f), ([w, c]) => {
    if (cores.has(w)) fail(`Duplicate core form ${w}.`);
    order.push(w);
    cores.set(w, c);
  });
  const glosses = new Map();
  for (const f of oldManifest.glossFiles) readNDJSON(path.join(dataDir, f), ([w, g]) => {
    if (glosses.has(w)) fail(`Duplicate gloss form ${w}.`);
    glosses.set(w, g);
  });
  const before = new Map();
  for (const [w, c] of cores) before.set(w, JSON.stringify([c.s, c.p, c.l]));
  const glossLinesIn = glosses.size;
  const candidates = readCandidates(path.join(root, 'scripts', 'french-gloss-fill', 'candidates'));

  const report = { generated: new Date().toISOString(), previousHash: oldManifest.hash, a2: [], machine: [], a1: [], a1Listed: [] };
  const count = { nameFormsStripped: 0, nameGlossLinesRemoved: 0, nameShortBlanked: 0, a2Written: 0, a2NoLexicalSense: 0, machineShort: 0, machineAlreadyApplied: 0, machineFull: 0, machineFullCreated: 0, a1Forms: 0, a1En: 0, a1Fr: 0, a1Listed: 0, a1ByRule: {}, a1ByPass: {}, a1ByLabel: {} };

  // Lane 155: the steps repeat until the payload stops changing (at most four rounds), so one run
  // is idempotent. A0t can uncover a capitalised name sense for A0n, and A1 can copy a
  // transliteration from a target that A0t only judges once its form's English is a pointer.
  report.names = [];
  report.lowerNames = [];
  count.lowerNameFormsStripped = 0;
  count.lowerNameShortBlanked = 0;
  for (const g of glosses.values()) if (g.T) addKnownFrench(g.F);
  const signature = () => {
    const h = crypto.createHash('md5');
    for (const w of order) h.update(JSON.stringify([w, cores.get(w), glosses.get(w) ?? null]));
    return h.digest('hex');
  };
  count.rounds = 0;
  for (;;) {
    count.rounds++;
    if (count.rounds > 4) fail('The steps did not reach a fixed point in 4 rounds.');
    const roundStart = signature();
    // 1b. A0n: French senses captured from a name spelled the same way.
    for (const w of order) {
      const g = glosses.get(w);
      const c = cores.get(w);
      const r = stripNameSenses(c, g);
      if (!r) continue;
      count.nameFormsStripped++;
      const ng = { ...g };
      if (r.F) ng.F = r.F;
      else delete ng.F;
      if (Object.keys(ng).length) glosses.set(w, ng);
      else {
        glosses.delete(w);
        count.nameGlossLinesRemoved++;
      }
      let blanked = '';
      if (c.f && !c.t && shortFromDropped(c.f, r.dropped)) {
        blanked = c.f;
        cores.set(w, { ...c, f: '' });
        count.nameShortBlanked++;
      }
      report.names.push([w, r.dropped.join('; '), blanked]);
    }

    // 1c. A0t (lane 155): lowercase names and transliterations on common words.
    const lemmaEnglish = (c) => {
      const l = (c.l ?? '').toLowerCase();
      return l ? glosses.get(l)?.E || cores.get(l)?.e || '' : '';
    };
    for (const w of order) {
      const c = cores.get(w);
      const g = glosses.get(w);
      const r = lowerNameCapture(w, c, g, lemmaEnglish(c));
      if (!r) continue;
      if (r.F !== null) {
        count.lowerNameFormsStripped++;
        const ng = { ...g };
        if (r.F) ng.F = r.F;
        else delete ng.F;
        if (Object.keys(ng).length) glosses.set(w, ng);
        else {
          glosses.delete(w);
          count.nameGlossLinesRemoved++;
        }
      }
      if (r.blankShort) {
        cores.set(w, { ...c, f: '' });
        count.lowerNameShortBlanked++;
      }
      report.lowerNames.push([w, r.dropped.join('; '), r.blankShort ? c.f : '']);
    }

    // 2. A2: June's French that never reached the page.
    for (const w of order) {
      const c = cores.get(w);
      const g = glosses.get(w);
      if (!g?.F || c.f) continue;
      const f = shortFromFullFrench(g.F);
      if (!f) {
        count.a2NoLexicalSense++;
        continue;
      }
      // Lane 155: a short taken from a machine F is machine French too, and shows the Ⓣ.
      cores.set(w, orderCore(g.T ? { ...c, f, t: 1 } : { ...c, f }));
      count.a2Written++;
      report.a2.push([w, f]);
    }

    // 3. Machine-translated candidates, gap-fill only.
    for (const [w, cand] of candidates) {
      const c = cores.get(w);
      if (!c) fail(`Candidate ${w} is not a dictionary form.`);
      const g = glosses.get(w) ?? null;
      const r = mergeMachine(c, g, cand);
      if (!r.wroteShort && !r.wroteFull) {
        // A run after the first finds its own earlier output: that is not staleness.
        const human = cand.src === 'wikdict' || cand.src === 'inherit-human';
        const applied = ((c.t || human) && c.f === cand.f) || ((g?.T || human) && g?.F === cand.F);
        if (!applied) fail(`Candidate ${w} has nothing to fill (stale candidates).`);
        count.machineAlreadyApplied++;
        continue;
      }
      cores.set(w, r.core);
      if (r.gloss) glosses.set(w, r.gloss);
      if (r.wroteShort) count.machineShort++;
      if (r.wroteFull) {
        count.machineFull++;
        if (!g) count.machineFullCreated++;
      }
      report.machine.push({ word: w, src: cand.src ?? 'mt', ...(cand.stub ? { replaced: { f: c.f, F: g?.F ?? null } } : {}), f: r.wroteShort ? r.core.f : null, F: r.wroteFull ? r.gloss.F : null, model: cand.model, prompt: cand.prompt, batch: cand.batch, date: cand.date });
    }

    // 4. A1: broken pointers, last.
    const curated = readCurated(path.join(root, 'packages', 'dictionary', 'src', 'curated-glosses.ts'));
    const hits = new Map();
    const lookup = (t) => {
      if (hits.has(t)) return hits.get(t);
      const c = cores.get(t);
      const hit = c ? { core: c, gloss: glosses.get(t) ?? null, curated: curated.get(t) ?? null } : null;
      hits.set(t, hit);
      return hit;
    };
    // A1 runs to a fixed point: a pass reads targets as they stand, so where a target
    // was itself repaired in an earlier pass, its form follows in the next. Without
    // this a second run of the transform would change more forms, and the transform
    // must be idempotent. Each change records the pass that made it (its hop count).
    const counted = new Set();
    const listedNow = new Map();
    let pass = 0;
    for (;;) {
      pass++;
      if (pass > 8) fail('A1 did not reach a fixed point in 8 passes.');
      hits.clear();
      const a1 = [];
      listedNow.clear();
      for (const w of order) {
        const r = resolvePointer(w, cores.get(w), glosses.get(w) ?? null, lookup);
        if (r.changes.length) a1.push([w, r.changes]);
        if (r.listed.length) listedNow.set(w, r.listed);
      }
      if (!a1.length) break;
      for (const [w, changes] of a1) {
        const c = { ...cores.get(w) };
        if (!counted.has(w)) {
          counted.add(w);
          const label = firstSense(glosses.get(w)?.E || glosses.get(w)?.F).replace(/\s+(of|de)\s.*$/i, '').slice(0, 40);
          count.a1Forms++;
          count.a1ByLabel[label] = (count.a1ByLabel[label] ?? 0) + 1;
        }
        for (const ch of changes) {
          if (ch.lang === 'en') {
            c.e = ch.to;
            count.a1En++;
          } else {
            c.f = ch.to;
            if (ch.machine) c.t = 1;
            else delete c.t;
            count.a1Fr++;
          }
          count.a1ByRule[ch.rule] = (count.a1ByRule[ch.rule] ?? 0) + 1;
          count.a1ByPass[pass] = (count.a1ByPass[pass] ?? 0) + 1;
          report.a1.push([w, ch.lang, ch.from, ch.to, ch.rule, ch.target, pass]);
        }
        cores.set(w, orderCore(c));
      }
    }
    for (const [w, list] of listedNow) for (const l of list) {
      count.a1Listed++;
      report.a1Listed.push([w, l.lang, l.reason, l.target]);
    }
    if (signature() === roundStart) break;
  }

  // 5. Gates.
  for (const [w, c] of cores) if (JSON.stringify([c.s, c.p, c.l]) !== before.get(w)) fail(`s, p, or l moved on ${w}.`);
  if (cores.size !== order.length) fail(`Core count mismatch: ${order.length} in, ${cores.size} out.`);
  const glossExpected = glossLinesIn + count.machineFullCreated - count.nameGlossLinesRemoved;
  if (glosses.size !== glossExpected) fail(`Gloss count mismatch: expected ${glossExpected}, got ${glosses.size}.`);
  for (const [w, g] of glosses) if (g.T && !candidates.has(w)) fail(`T on ${w}, which has no candidate.`);

  // 6. Homographs: element 0 equals the shard entry (core fields); alternates untouched.
  const homographsPath = path.join(dataDir, 'homographs.json');
  const homographs = JSON.parse(fs.readFileSync(homographsPath, 'utf8'));
  let homographsPatched = 0;
  for (const [w, entries] of Object.entries(homographs)) {
    const c = cores.get(w);
    if (!c || !Array.isArray(entries) || !entries.length) continue;
    const e0 = entries[0];
    const next = {};
    for (const k of Object.keys(e0)) if (k !== 't') next[k] = k in c ? c[k] : e0[k];
    for (const k of Object.keys(c)) if (!(k in next) && k !== 't') next[k] = c[k];
    if (c.t) next.t = 1;
    if (JSON.stringify(next) !== JSON.stringify(e0)) homographsPatched++;
    entries[0] = next;
    for (const k of ['s', 'e', 'f', 'p', 'l', 't']) if (JSON.stringify(next[k]) !== JSON.stringify(c[k])) fail(`homographs.json element 0 of ${w} differs from the shard on ${k}.`);
  }

  // 7. Hash over both tiers, then write.
  const coreLines = order.map((w) => JSON.stringify([w, cores.get(w)]));
  const glossLines = [];
  for (const w of order) if (glosses.has(w)) glossLines.push(JSON.stringify([w, glosses.get(w)]));
  if (glossLines.length !== glosses.size) fail(`${glosses.size - glossLines.length} gloss forms absent from core.`);
  const hash = crypto.createHash('md5').update(coreLines.join('\n')).update('\n').update(glossLines.join('\n')).digest('hex').slice(0, 8);

  const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB';
  console.log('── Accounting ──────────────────────────────');
  console.log(JSON.stringify({ ...count, a1ByLabel: Object.entries(count.a1ByLabel).sort((a, b) => b[1] - a[1]).slice(0, 30) }, null, 1));
  console.log(`homographs.json element 0 patched: ${homographsPatched}`);
  console.log(`new content hash: ${hash} (over core + gloss; was ${oldManifest.hash})`);
  if (dry) return;
  if (hash === oldManifest.hash) {
    console.log('Nothing changed.');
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
  for (const [name, lines] of out) {
    fs.writeFileSync(path.join(dataDir, name), lines.join('\n'), 'utf8');
    console.log(`written  ${name}  ${mb(fs.statSync(path.join(dataDir, name)).size)}  (${lines.length.toLocaleString()} lines)`);
  }
  fs.writeFileSync(homographsPath, JSON.stringify(homographs), 'utf8');
  console.log('written  homographs.json');

  // Patch the manifest: copy every key this script does not own.
  const manifest = withShards(oldManifest, { hash, files: out.slice(0, 2).map(([n]) => n), glossFiles: out.slice(2).map(([n]) => n) });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log('written  dictionary-manifest.json');

  // Remove the old generation's files.
  for (const f of [...oldManifest.files, ...oldManifest.glossFiles]) {
    if (!manifest.files.includes(f) && !manifest.glossFiles.includes(f)) {
      fs.rmSync(path.join(dataDir, f), { force: true });
      console.log(`removed  ${f}`);
    }
  }

  report.newHash = hash;
  report.count = count;
  const reportPath = path.join(root, 'scripts', 'french-gloss-fill-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 1) + '\n', 'utf8');
  console.log(`written  ${path.relative(root, reportPath)} (build report, not committed)`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    main();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
