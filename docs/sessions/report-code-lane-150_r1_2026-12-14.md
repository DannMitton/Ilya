# Report: French gloss fill, lane B (lane 150)

r1, 2026-12-14. Branch `cloud-lane-150`, built on `cloud-lane-149` (lane A, b6bc39b5) over `Shane` 430ac8fa (N.308). Brief: `/mnt/project-files/french-glosses/brief-code-french-gloss-fill_r4_2026-12-14.md`, lane B only, with Dann's rulings of 2026-12-14: calibration pass mark **85 percent**, set at 06:08 UTC before any result (not changed); a glossary entry outranks a machine-translated gloss (06:07; built by lane A).

**Merge order:** compact-dictionary lanes, then lane A (149), then this lane. This branch already contains lane A, so merging it brings both. When the compact lanes land, rebase, run their regeneration command, re-run `node scripts/mt-gloss/export-candidates.mjs` then `node scripts/french-gloss-fill-transform.mjs` (idempotent: a second run changes nothing, same hash), and re-pin the hash.

## 1. Result

Whole dictionary (943,106 forms), printed gloss, measured with the display code (`formatGlossForDisplay`):

| Forms where English prints and French is blank | Count |
|---|---|
| Before both lanes (86d83340) | 629,259 |
| After lane A (4c7bb7d8) | 563,628 |
| **After lane B (bf8a106f)** | **6,342** (0.7%) |

466,796 forms now print a machine-translated French gloss with the circled T (their own, or inherited from the word they point to). Headwords still English-only on the page: 289 (from 31,711).

Poem library: lane A's gate (`french-gloss-repertoire.test.ts`) passes. Its list of page blanks that stay fell from 9 words to **2** (громовая, б): this lane filled откликнуться, as lane A foresaw, and the stub replacement (section 5) filled синеве, синевой, боевой, кочевой, снеговой, and передней, whose only French Wiktionnaire entry was a surname's form.

## 2. Calibration (before the run)

- 1,000 headwords that already had a French Wiktionnaire gloss, drawn at random (seed 150) from 12,667, excluding every word of the poem library (so no March stage 7C mapping served as truth). The translator saw only the Russian word, its part of speech, and the full English gloss.
- Judged by fresh contexts against the Wiktionnaire gloss, by the ruled rule (agrees when it gives a meaning the Wiktionnaire gloss also gives).
- **Result: 956 of 1,000, 95.6%. Passed at the first round; the prompt was not changed.** By part of speech: noun 609/633 (96.2%), verb 145/150 (96.7%), adjective 154/167 (92.2%), adverb 16/18, numeral 8/8, others 18/18.
- All 44 misses: `docs/sessions/lane-150-calibration-misses_2026-12-14.tsv`. About 25 are reference artefacts: the Wiktionnaire entry is a surname, a place, or another homograph (кучер "Koutcher", вена "Vienne", квас "Kvas (nom de famille)"). About 12 follow an English gloss that differs from the French one (стаж, качка, брак). A few are real slips (покамест "jusqu’à ce que" against "pendant ce temps"; юродивый missed "fol-en-Christ" because the English gloss lacks it).
- Bias, stated: the calibration words are commoner than the run's long tail. The second pass (section 4) measures the run itself.

## 3. Sources, in order

1. **WikDict ru-fr (B1, human-sourced, no T).** The desk fetched `ru-fr.sqlite3` (SHA-256 c5a96edf…3db98). WikDict's data comes from Wiktionary through DBnary, under CC BY-SA (wikdict.com/page/about, read 2026-12-14). Its rows were judged against English Wiktionary on 300 headwords from the run's own set: score ≥ 100, **100/100**; score 1 to 99, 79/100; score < 1, 75/100. The two lower bands fall below the 85% mark, so only rows scored ≥ 100 were used: **5,882 headwords**. Gap-fill only.
2. **Machine translation (B2, T).** 26,357 entries in 110 batches of at most 250, each in a fresh context from the committed prompt alone (`scripts/mt-gloss/prompt-ru-fr.md`, hash `e5452526c25a`). Model `claude-opus-5-5` through fresh-context subagents: the cloud container has no API key, so not the Batch API. Every candidate line records model, prompt hash, batch, and date (`scripts/mt-gloss/work/mt-candidates.ndjson`); every batch's input and output is committed (`work/run`, `work/run2`, `work/run3`).
3. **Inherited copies.** 16,191 entries whose English gloss is identical to that of the entry their own lemma names (participles and -ся forms that carry the verb's gloss) copy that entry's French and its flag: T if the source is machine-translated, none if it is Wiktionnaire's.

**Automatic rejects** (`scripts/mt-gloss/validate.mjs`): Cyrillic, English residue, sense count, verb not an infinitive, short gloss over 20 characters or 5 words, dangling particle. 11 flagged of 26,357; 4 were false alarms (French "are"; game titles kept as names); 7 were re-translated in a fresh context with a retry note (`scripts/mt-gloss/retry-note.md`) and then passed.

## 4. After the run

- **Second pass:** 1,000 random machine-translated headwords (seed 2026), each reviewed by a fresh context that first writes its own French gloss and then compares. **932 right, 61 awkward, 7 wrong** (wrong 0.7%, 95% interval about 0.3 to 1.4%; wrong or awkward 6.8%, interval about 5.3 to 8.5%). List: `docs/sessions/lane-150-second-pass-flags_2026-12-14.tsv`. Of the 7 wrong, 2 inherit an English gloss that is itself off (теплить, отхуячить); 3 are false friends (amble, gymnase, rebuter).
- A first attempt at the second pass was discarded: two of its reviewers wrote "all agree" by script, without a per-line reason. The redesign requires each reviewer to write its own gloss first.
- **Dann's sample:** `/mnt/project-files/french-glosses/lane-150/dann-sample-150_2026-12-14.csv`. 100 headwords drawn by how often the poem library prints them, and 50 from the tail. Verdict columns are blank for Dann. The error rate and its interval follow from his verdicts.

## 5. Scope: what the first measure missed

The brief's "about 31,700 headwords" counted entries whose `l` names themselves. After the first merge, 119,132 forms still printed a French blank. Their lemma entries name another entry: reflexive verbs whose `l` is the plain verb (ссориться → ссорить, with its own English "to quarrel"), participles, and place names whose `l` differs only in case (смолян → Смолян). A second selection (`scripts/mt-gloss/select-lemmas.mjs`) took every entry some form inherits from: 20,546. Of these, 16,859 carry the same English as their own target and copy its French (section 3); 3,687 were translated. A third selection (`select-stubs.mjs`) took 84 headwords whose English was a pointer that lane A resolved to a meaning in English only (химчистка "dry cleaning"), and 71 whose only French was a pointer at another word (белена "génitif singulier de Белен"), replaced by a declared overwrite listed in the build report. Same prompt, same checks, same model. The pass mark and the calibration were not changed.

## 6. Changes to lane A's transform

`scripts/french-gloss-fill-transform.mjs`:
- **WikDict rows (`src: "wikdict"`) and inherited Wiktionnaire copies (`src: "inherit-human"`) merge without the T.**
- **`stub: 1` candidates** replace a French value that is only a grammatical pointer; the build report keeps the replaced value.
- **A1 fixed point:** a form whose English was unchanged but whose `t` flag was set counted as an English change on every pass, so A1 never settled (18 forms of съёбывать). The flag comparison now applies to French only.

## 7. Gates (Node 24.22.1, this tree)

- `apps/web`: 7,579 passed, 5 skipped (only change: two edits to lane A's exception list, below). `packages/dictionary` 259; `phonology` 471; `blurb` 180; `score-parser` 1,004 + 5 skipped; integration 176.
- `check`: 0 errors, 3 warnings. Ratchets: OK (MarkupPane.svelte could be lowered 1193 to 1191; left for the desk).
- Byte baselines: `s`, `p`, and `l` are byte-identical for every form (the transform aborts otherwise); the IPA corpus approval and INSIGHTS blocks pass unchanged.
- Playwright: `french-gloss-sigil` 2 passed; `gloss-reuse` 3 passed after a fixture change: its test word мрежа now has French (« filet », T), so the test uses катерка / катерку, which still have none (comment in the file). The full chromium suite was not run in this lane; the desk should run it at merge, because French page fit moves (more glosses, more T sigils, the legend line).
- Hash 4c7bb7d8 becomes **bf8a106f**; 15 test and script files re-pinned.

**Payload** (JSON, gzip -9), against lane A: core 5.82 to 6.30 MB, gloss tier 5.12 to 5.88 MB, about +1.24 MB. The compact lanes' plan names 4.7 MB; the compact binary stores each string once, so its growth should be smaller than the JSON's. Measure after their regeneration.

## 8. Seen, not fixed (for the desk)

- **ванна prints « vannes »** in French. Its only Wiktionnaire French is "génitif singulier de Ванн" (the town Vannes); lane A's resolver followed it. Lane B did not overwrite it (gap-fill rule); its candidate « bain » is ready.
- `isGrammatical` treats French "forme" and English "short" as labels, so форма (« forme ») and шорты (« short ») print nothing in French. A gloss.ts rule change, outside this lane.
- 232 pointer headwords name no meaning in either language (уст. "abbreviation of устаревший"): listed by `select-stubs.mjs`, not translated.

## 9. Open for Dann (one at a time, via the coordinator)

1. His verdicts on the 150-word sample.
2. NOTICES.md gains a WikDict credit paragraph and one sentence pointing at `scripts/mt-gloss/`; he rules the wording.
3. Lane A's open items stand (March 7C glosses and the T, GUIDE clause, the 437-row sense list).

## 10. Cost

About 145 fresh-context subagent runs: 110 translation batches (about 77,000 tokens each, prompt and input read and output written), 4 calibration batches, 13 judge and review runs, 1 retry. Roughly 10 million tokens in all, estimated from the per-run counts. The run paused once from 06:33 to 10:10 UTC on a usage limit and resumed without loss (each batch's output is committed).
