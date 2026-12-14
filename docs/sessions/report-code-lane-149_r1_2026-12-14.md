# Report: French gloss fill, lane A (lane 149)

r1, 2026-12-14. Branch `cloud-lane-149`, base `Shane` 430ac8fa (N.308). Brief: `/mnt/project-files/french-glosses/brief-code-french-gloss-fill_r4_2026-12-14.md` (lane A only), with Dann's rulings of 2026-12-14: option A for the sigil (05:59 UTC), its wording and "Manual entry" / « Saisie manuelle » (06:00 to 06:01), and the glossary outranking a machine-translated gloss (06:07, "especially if a French user has ratified the entry").

**Not yet done, by design:** the compact-dictionary lanes (146a, 146b) have not reached `Shane`. When they land, this lane rebases, runs their regeneration command, re-runs the transform (it is idempotent), re-pins the hash, and reports the binary sizes against the plan's 4.7 MB. The compact lane was told of the two new keys (`t`, `T`) before fixing its record format.

## 1. Result

Across the 327 poems of the poem library, measured through the app's own path (`processText` with the real dictionary, gloss tier, homograph tier, singer supplement, and clitic table):

| | Before (86d83340) | After (4c7bb7d8) |
|---|---|---|
| Words where English prints a gloss and French prints a blank | 1,125 words, 1,577 occurrences | **9 words, 10 occurrences**, each listed with a reason |
| Words whose card shows English (EN chip) for want of French | 1,399 words, 1,726 occurrences | **0** |

The gate is a committed test, `apps/web/src/lib/french-gloss-repertoire.test.ts` (about 10 s). The nine exceptions: six spellings whose only French Wiktionnaire entry is a surname's form (синеве, синевой, боевой, кочевой, снеговой, передней), громовая (English Wiktionary points громовый and громовой at each other), откликнуться (points at откликаться, which lane B translates), and б.

Whole dictionary (943,106 forms), printed gloss before and after:
- **French:** 85,477 forms change. 68,037 were blank and now print a gloss; 17,170 change text; 270 that printed a bare grammatical label ("instrumental", "variante") now print nothing. 23,330 forms print a machine-translated gloss (their own or inherited from the headword).
- **English gains too:** 230,865 forms change. 225,090 that printed a pointer stub ("past passive", "alternative form", "Pre-1918 spelling") now print a meaning; 5,499 blanks fill; 276 that printed a bare label ("comparative") now print nothing.
- Forms where English prints and French is blank: 629,259 before, 563,628 after. The rest is lane B.

## 2. What was done

**A0** (`gloss.ts`): `isGrammatical` drops a trailing "…" before testing, so "instrumental…", "accusatif…", and "present active…" reach the lemma fallback. Unit-tested in both languages. A side effect, fixed in the same place: with the "…" gone, a bare "passé" or "présent" (прошлый, "past") matched the French tense pattern. A bare tense word now counts as a label only when the cut removed what followed it.

**A1** (transform): 231,786 forms repaired; 222,314 English and 99,447 French values written. Rules used: target's gloss 318,262; the form's own meaning after " : " 3,433; the form's own lexical French 66. 4,815 forms are listed and left: `docs/sessions/lane-149-a1-listed_2026-12-14.tsv`. Biggest labels: past active imperfective participle 71,267; past active perfective participle 61,339; past passive perfective participle 47,185; past passive imperfective participle 15,273; Pre-1918 spelling 4,724; alternative form 3,937. Three departures from the brief, each needed for the result above:
- **Scope widened** beyond "short gloss escapes the pointer test" to forms whose stub the display catches but whose one-step lemma fallback finds nothing (бегущая "participe présent…" whose lemma бегущий is a stub too), and to forms whose short gloss is itself a whole pointer ("variante de холодный").
- **Rule 1 applies in French too** ("variante de весенний : printanier"), guarded against usage notes.
- **"One hop only" became "to a fixed point".** A run that reads only one hop is not idempotent: the second run repairs forms whose target the first run repaired. A1 now repeats until nothing changes (pass 1: 313,746 values; pass 2: 7,913; pass 3: 102) and the transform's second run changes nothing (verified: same hash). A target "prints" what the display would print for it: its curated gloss, else its own short gloss, else its lemma's.

**A2:** 12,851 forms gain a short French gloss from their full one (first lexical sense, cut at a comma or word within 20 characters, no ellipsis, no dangling particle); 467 have no lexical sense and are skipped.

**A3:** 1,210 repertoire headwords machine-translated (920 short, 1,210 full; 236 gloss-tier lines created), in six batches, each in a fresh context from the committed prompt `scripts/french-gloss-fill/prompt.md` alone (hash `1d58149589f4`). Model: `claude-opus-5-5` through fresh-context subagents (no API key in the cloud container, so not the Batch API). Each candidate line records model, prompt hash, batch, and date; inputs and outputs are committed in `scripts/french-gloss-fill/candidates/`. Automatic checks: no Cyrillic, length, sense count. One sense-count exception was accepted: калитка, whose English holds a video-game title containing ";". The headwords translated are the ones the page and card actually reach: a pointer's target (свидание, not свиданье), else the form's lemma.

**A4:** the dangling-particle list gains French se, s’, à, au, aux, en, y, plus a trailing elided word ("d’un"); около and возле now print "près de". явиться is curated: EN "to appear", FR "apparaître". мимолётный is translated (« fugace, passager »), so мимолётное prints it with the T. The sense-disagreement list for the desk is `docs/sessions/lane-149-sense-disagreements_2026-12-14.tsv`: 437 of 3,359 repertoire headwords, drafted by two fresh-context passes, not applied. About 110 are a label against a meaning, about 50 a surname, place, or letter name (холодный prints « kholodny »; любимый « lioubimyï »), about 25 reflexive verbs given non-reflexive French. Dann and the desk decide which join `CURATED_GLOSSES`.

## 3. The sigil and the hand-off

- **Data:** `"t":1` on a core entry whose short `f` is machine-translated (after `l`), `"T":1` on a gloss-tier line whose `F` is. A French value copied by A1 from a machine-translated target carries the flag. The loader composes `g.t`, carries `T` in `mergeGlossTier` and onto homograph element 0.
- **Text path:** `formatGlossWithSource` returns `{ text, machine }` from whichever entry supplied the French (form or lemma); curated and clitic glosses never carry it. `WordStackData.glossMachine`.
- **Page:** one SVG, ring and traced T together (`GlossSigil.svelte`, `gloss-sigil.ts`), 11 px, 2 px after the gloss, in flow (the fit probe measures it), `#78716c`, full opacity, `aria-hidden`. French only, dictionary gloss only. A song edit or a glossary gloss shows the torso in the same slot, in both languages.
- **Legend:** `buildProvenanceLegend` takes the page's resolved glosses at both `Paper.svelte` call sites; the predicate is the one the stack draws with. Entries: « Traduction automatique : vérifiez-la, modifiez-la » / "Machine translation: check it, edit it", drawn with the same SVG at 16 px; the torso's label is now "Manual entry" / « Saisie manuelle » (it reads true on the TEMPO receipt too).
- **Word card:** the ruled line, led by the T, directly above the gloss field, tied to it with `aria-describedby`; the torso beside the field when her gloss stands; each machine-translated full gloss carries its own T before the senses. The card now takes the lemma's full gloss in the interface language before falling back to the other language (brought forward from lane B, because the A gate needs it), and follows a pointer at most two steps ("dated form of свида́ние").
- **Glossary over machine** (06:07 ruling): `glossFor` lets a glossary entry outrank a machine-translated gloss; `glossLine` offers to keep a correction typed over a T; blanking a glossary-filled field over a T writes her "no gloss here".

**Centring, measured** (Chromium, deviceScaleFactor 2, ink box of the mark against the ring's ink box, screen and print media, at 11 px and 16 px): offset 0.000 px in both axes for the T and for the torso, at every size and medium. Resolution of the measure: 0.25 CSS px. By construction the T's ink box is x 4.6 to 11.4, y 4.4 to 11.6 in a 16-unit box, centred on (8, 8).

Pictures (2x not used; these are checks): `/mnt/project-files/french-glosses/lane-149/`.

## 4. Wording

Ruled and used as written: the legend line, the card line, the GUIDE paragraph (EN and FR, in "Edit a gloss" / « Modifier une glose », the [T] drawn as the sigil), "Manual entry" / « Saisie manuelle ».

**Not ruled, for Dann before the ship:** the GUIDE's "Edit a gloss" said the glossary fills "wherever the dictionary has none for that word". After the 06:07 ruling that is no longer true, so it now adds "or only a machine translation" / « ou seulement une traduction automatique ». NOTICES.md gains a paragraph naming the translator (section 6 of the brief); Dann rules its wording.

## 5. Gates

All on Node 24.22.1, this tree:
- `apps/web`: 7,579 passed, 5 skipped (one source-text guard in `page-fit.test.ts` updated to the legend's new call). New: `french-gloss-repertoire.test.ts` (4), `components/Paper/gloss-sigil.test.ts` (16), one in `loader.test.ts`.
- `packages/dictionary` 259 (19 new); `phonology` 471; `blurb` 180; `score-parser` 1,004, 5 skipped; integration 176 (new `tests/french-gloss-fill-transform.test.ts`, 13, holds the transform's frozen copies of `isGrammatical`, `extractCleanGloss`, and `extractLemmaFromGloss` equal to `gloss.ts` over 40,000 real glosses, and its curated reader equal to `CURATED_GLOSSES`; 4 new in `gloss-resolve.test.ts`).
- `check`: 0 errors, 3 warnings. Ratchets OK; ceilings lowered: `pipeline.ts` 890 to 875, `InspectorPanel.svelte` 2397 to 2396.
- Byte baselines: the IPA corpus approval and the INSIGHTS blocks pass unchanged (the transform aborts if `s`, `p`, or `l` moves on any form).
- Playwright: new `e2e/french-gloss-sigil.test.ts`, 2 passed (French T, card line, hand-off to the torso and back; English torso and "Manual entry"). `gloss-reuse` relies on мрежа having no French; it still has none. The full chromium suite was not run in this lane; the desk should run it at merge (French page fit moves: wider gloss rows, a longer legend).

Payload (JSON, gzip -9): core 5.63 to 5.82 MB, gloss tier 5.08 to 5.12 MB, about +0.23 MB. Hash 86d83340 became 4c7bb7d8 at r1 and b790ef84 after section 8; 15 test and script files re-pinned (history in `docs/` left alone).

## 6. Open for Dann (via the coordinator, one at a time)

1. Should the 3,495 March (stage 7C) glosses carry the T too?
2. The GUIDE clause "or only a machine translation" and the NOTICES paragraph (section 4).
3. The 437-row sense list: which join the curated glosses.

## 7. How to regenerate

`node scripts/french-gloss-fill-transform.mjs` from the repository root (add `--dry` to see the accounting only). It reads the manifest's current files and the candidates folder, and writes under the new hash; the build report goes to `scripts/french-gloss-fill-report.json` (gitignored). Then re-pin the hash in the files that name it.

## 8. Addendum, 2026-12-14 afternoon: French captured from names

Lane B (cloud-lane-150) found ванна printing « vannes ». Cause: French Wiktionnaire rows are keyed by spelling, so a common word can carry the French of a name spelled the same way. ванна's only French row is « génitif singulier de Ванн » (the town of Vannes), and ванн's is « Vannes (ville française) »; A1 followed that pointer. The same capture was already in the base data, before this lane, on thousands of forms: тонкий « tonkiï », осенний « osenniï », кучер « koutcher », вена's card « Vienne, capitale de l’Autriche ».

**Fix (new transform step A0n, before A2):** on an entry that is not a name (part of speech not "name"; English first sense starts in lower case and names no surname, given name, or place), the leading French senses about a name are dropped: a sense that starts with a capital letter (acronyms and grammatical labels excepted), or a pointer to a capitalised word that is not the form's own lemma. A short French gloss taken from a dropped sense is blanked, so later steps refill it from a real sense, a target, or a lemma. Machine values are never touched. A1 also ignores a French pointer to a capitalised non-lemma word on such entries.

**Counts:** 4,275 forms stripped; 2,004 gloss-tier lines emptied and removed; 3,682 short glosses blanked. Two new machine batches (a3-7, a3-8: 162 headwords, same prompt 1d58149589f4) translate the repertoire words this left blank. Totals now: 1,026 short and 1,372 full machine glosses (275 new gloss lines).

**Repertoire gate:** page gaps 3 words (б, откликнуться, and none else listed; the six surname exceptions from section 5 are now translated), card gaps 0. Idempotent (dry rerun keeps b790ef84). Full `pnpm test` green: dictionary 259, blurb 180, score-parser 1004 + 5 skipped, phonology 471, web 7579 + 5 skipped, integration 182. Payload gzip -9: core 5.80 MB, gloss 5.08 MB.

**Known cost:** the capital-letter test also drops a few correct loanword glosses that French Wiktionnaire capitalised (« Océan » on океан, « Naïade »). In the repertoire these are now machine glosses; elsewhere they fall back to the lemma or to English until lane B fills them. A wrong name under a word costs a singer more than a blank. ванна itself is outside the poem library, so it prints blank until lane B translates it.

**Hash:** 4c7bb7d8 becomes b790ef84; the same 15 files re-pinned.
