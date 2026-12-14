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
    const short = shortFrom(sense);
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
  for (const t of [isPointer(gloss?.E) ? extractLemmaFromGloss(firstSense(gloss.E)) : null, isPointer(gloss?.F) ? extractLemmaFromGloss(firstSense(gloss.F)) : null, shortTarget(core.e), shortTarget(core.f), (core.l ?? '').toLowerCase()]) {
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
  const count = { a2Written: 0, a2NoLexicalSense: 0, machineShort: 0, machineAlreadyApplied: 0, machineFull: 0, machineFullCreated: 0, a1Forms: 0, a1En: 0, a1Fr: 0, a1Listed: 0, a1ByRule: {}, a1ByPass: {}, a1ByLabel: {} };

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
    cores.set(w, orderCore({ ...c, f }));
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

  // 5. Gates.
  for (const [w, c] of cores) if (JSON.stringify([c.s, c.p, c.l]) !== before.get(w)) fail(`s, p, or l moved on ${w}.`);
  if (cores.size !== order.length) fail(`Core count mismatch: ${order.length} in, ${cores.size} out.`);
  if (glosses.size !== glossLinesIn + count.machineFullCreated) fail(`Gloss count mismatch: expected ${glossLinesIn + count.machineFullCreated}, got ${glosses.size}.`);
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
  const manifest = { ...oldManifest, version: new Date().toISOString().slice(0, 10), hash, files: out.slice(0, 2).map(([n]) => n), glossFiles: out.slice(2).map(([n]) => n) };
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
