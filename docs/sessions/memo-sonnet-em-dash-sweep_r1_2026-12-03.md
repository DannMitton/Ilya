# Em dash sweep, `apps/web/src`, .svelte and .ts (r1, 2026-12-03)

A measurement. No source file changed. Method: a purpose-built tokenizer (state machine for `//`, `/* */`, `<!-- -->`, string and template literals, regex literals, markup text, tag attributes, `{}` expressions, `<script>` and `<style>`) classified every U+2014 character, then I read the non-comment hits by hand. It was cross-checked against a second, line-prefix heuristic. The two disagreed on three occurrences, which I resolved by reading the lines (see the notes under the totals). Every character was accounted for (391 U+2014 characters in 153 files).

## Totals

| Kind | Occurrences |
|---|---|
| PROSE | 48 |
| MARKER | 54 |
| COMMENT | 213 |
| CODE | 76 |
| All | 391 |

Plain statement: of 391 U+2014 characters, 48 are PROSE, 54 are MARKER, 213 are COMMENT, and 76 are CODE. All 48 PROSE occurrences sit in files a singer reads (the Guide, the Learn page, the install banner, and the page's screen-reader heading).

Note on the desk's earlier figure: `grep -c` counts lines (376 lines, 153 files). Counting characters gives 391, because some lines carry several (for example `LearnContent.svelte:907` carries four).

Reclassifications made by hand after the tokenizer ran (it lost sync on these):
- `lib/voice/NotePicker.svelte:200`: an HTML comment, so COMMENT.
- `lib/voice/NotePicker.svelte:296`: `<span class="np-name np-name-empty" aria-hidden="true">—</span>`, a standalone none marker, so MARKER.
- `routes/+page.svelte:4382`: inside an HTML comment (lines 4381 to 4384), so COMMENT.

### What I counted as CODE
- Regular expression character classes: `pipeline.ts` 57, 58, 59, 559, 662, 685, 701; `boundaries.ts` 46; `old-spelling.ts` 30; `typed-hyphens.ts` 38, 132; `yo-swap.ts` 10; `score/pairings.ts` 224; `text/poem-source.ts` 145, 146, 191; `omr/underlay-words.ts` 52, 53, 54; `omr/underlay-seat.ts` 162; `omr/vowels-per-note.ts` 45; and test regexes.
- Test fixtures of Russian text, score data, and tokens (every `*.test.ts` hit that is not a comment), including `describe('... — ...')` test titles in `watchlist.test.ts` and `advice-resolver.test.ts` (not shown to anyone but the test runner).
- `lib/voice/engine/live.ts:339`: `dbg('fail:', error.code, '—', error.message, ...)`. `dbg` (live.ts:176 to 178) is `console.info('[voice-live]', ...)` behind a `DEBUG = true` constant, so it reaches the browser console, not the interface.

## Counts per file

Only files with at least one occurrence are listed (153). Columns: PROSE, MARKER, COMMENT, CODE.

| File | PROSE | MARKER | COMMENT | CODE |
|---|---|---|---|---|
| `lib/analysis/advice-resolver.test.ts` | 0 | 0 | 0 | 3 |
| `lib/analysis/performance-order-seam.test.ts` | 0 | 0 | 2 | 0 |
| `lib/analysis/watchlist.test.ts` | 0 | 0 | 0 | 4 |
| `lib/analysis/watchlist.ts` | 0 | 0 | 18 | 0 |
| `lib/approval/ipa-corpus.approval.test.ts` | 0 | 0 | 0 | 2 |
| `lib/boundaries.ts` | 0 | 0 | 0 | 1 |
| `lib/components/DeskHead.svelte` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/IntakePanel.svelte` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/MetadataFields.svelte` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/SongList.svelte` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/bandState.ts` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/drawer-width.ts` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/gesture.ts` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/layout.ts` | 0 | 0 | 1 | 0 |
| `lib/components/Drawer/sections.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/components/InstallPrompt.svelte` | 2 | 0 | 0 | 0 |
| `lib/components/Paper/WordStack.svelte` | 0 | 0 | 3 | 0 |
| `lib/components/Paper/shown-ipa.test.ts` | 0 | 0 | 0 | 1 |
| `lib/components/Paper/verify-words.test.ts` | 0 | 0 | 0 | 1 |
| `lib/components/Reading/GuideContent.svelte` | 16 | 0 | 0 | 0 |
| `lib/components/Reading/LearnContent.svelte` | 28 | 52 | 0 | 0 |
| `lib/components/Reading/learn-cursive-glyphs.test.ts` | 0 | 0 | 0 | 1 |
| `lib/composers-poets.ts` | 0 | 0 | 1 | 0 |
| `lib/i18n.ts` | 2 | 0 | 2 | 0 |
| `lib/insights/comments.test.ts` | 0 | 0 | 0 | 1 |
| `lib/insights/draft-strings.test.ts` | 0 | 0 | 0 | 1 |
| `lib/insights/key-lines.test.ts` | 0 | 0 | 0 | 1 |
| `lib/insights/phonation-headline.ts` | 0 | 0 | 1 | 0 |
| `lib/insights/ratified-lines.test.ts` | 0 | 0 | 0 | 1 |
| `lib/insights/tessituragram-layout.ts` | 0 | 0 | 1 | 0 |
| `lib/insights/text-parts.ts` | 0 | 0 | 1 | 0 |
| `lib/latin.test.ts` | 0 | 0 | 0 | 2 |
| `lib/learn-letter-names.test.ts` | 0 | 0 | 0 | 1 |
| `lib/library/binder.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/binder.ts` | 0 | 0 | 1 | 0 |
| `lib/library/channel.ts` | 0 | 0 | 1 | 0 |
| `lib/library/document.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/library/driver.idb.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/driver.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/driver.ts` | 0 | 0 | 1 | 0 |
| `lib/library/exchange.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/exchange.ts` | 0 | 0 | 1 | 0 |
| `lib/library/fingerprint.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/fingerprint.ts` | 0 | 0 | 1 | 0 |
| `lib/library/idb.ts` | 0 | 0 | 1 | 0 |
| `lib/library/index.ts` | 0 | 0 | 1 | 0 |
| `lib/library/library.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/library.ts` | 0 | 0 | 1 | 0 |
| `lib/library/migration.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/migration.ts` | 0 | 0 | 1 | 0 |
| `lib/library/notices.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/notices.ts` | 0 | 0 | 1 | 0 |
| `lib/library/positive-control.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/quota.ts` | 0 | 0 | 1 | 0 |
| `lib/library/remote-write.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/salvage.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/songs.test.ts` | 0 | 0 | 1 | 0 |
| `lib/library/songs.ts` | 0 | 0 | 1 | 0 |
| `lib/library/types.ts` | 0 | 0 | 1 | 0 |
| `lib/library/zip-writer.ts` | 0 | 0 | 1 | 0 |
| `lib/loader.ts` | 0 | 0 | 22 | 0 |
| `lib/melody/MarkupPane.svelte` | 0 | 0 | 9 | 0 |
| `lib/melody/profile-status.ts` | 0 | 0 | 1 | 0 |
| `lib/melody/transposition-ruler-state.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/melody/transposition-ruler.ts` | 0 | 0 | 1 | 0 |
| `lib/old-spelling.ts` | 0 | 0 | 0 | 1 |
| `lib/omr/carried-words-shape.test.ts` | 0 | 0 | 0 | 1 |
| `lib/omr/underlay-extender.test.ts` | 0 | 0 | 0 | 3 |
| `lib/omr/underlay-page.test.ts` | 0 | 0 | 0 | 3 |
| `lib/omr/underlay-seat.ts` | 0 | 0 | 0 | 1 |
| `lib/omr/underlay-tokens.test.ts` | 0 | 0 | 0 | 6 |
| `lib/omr/underlay-words.ts` | 0 | 0 | 0 | 4 |
| `lib/omr/vowels-per-note.ts` | 0 | 0 | 0 | 1 |
| `lib/pipeline.ts` | 0 | 0 | 1 | 7 |
| `lib/reader/page-image.ts` | 0 | 0 | 1 | 0 |
| `lib/reader/page-pdf.ts` | 0 | 0 | 1 | 0 |
| `lib/reader/score-reader.worker.ts` | 0 | 0 | 1 | 0 |
| `lib/reader/staff-detect.test.ts` | 0 | 0 | 1 | 0 |
| `lib/reader/staff-detect.ts` | 0 | 0 | 1 | 0 |
| `lib/score/CorrectionSurface.svelte` | 0 | 0 | 4 | 0 |
| `lib/score/Loupe.svelte` | 0 | 0 | 5 | 0 |
| `lib/score/ScoreUploader.svelte` | 0 | 0 | 1 | 0 |
| `lib/score/bar-layer.ts` | 0 | 0 | 1 | 0 |
| `lib/score/barline-marks.ts` | 0 | 0 | 1 | 0 |
| `lib/score/barline-ui.ts` | 0 | 0 | 1 | 0 |
| `lib/score/correction-cursor.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/correction-keys.ts` | 0 | 0 | 1 | 0 |
| `lib/score/correction-verbs.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/correction.test.ts` | 0 | 0 | 1 | 0 |
| `lib/score/correction.ts` | 0 | 0 | 1 | 0 |
| `lib/score/crossing-ring.ts` | 0 | 0 | 1 | 0 |
| `lib/score/entry-marks.ts` | 0 | 0 | 1 | 0 |
| `lib/score/entry.test.ts` | 0 | 0 | 1 | 0 |
| `lib/score/entry.ts` | 0 | 0 | 1 | 0 |
| `lib/score/first-seat.ts` | 0 | 0 | 2 | 0 |
| `lib/score/ingestion/ocr-guard.test.ts` | 0 | 0 | 1 | 0 |
| `lib/score/ingestion/ocr-guard.ts` | 0 | 0 | 1 | 0 |
| `lib/score/ingestion/poem-or-score.test.ts` | 0 | 0 | 1 | 0 |
| `lib/score/ingestion/poem-or-score.ts` | 0 | 0 | 1 | 0 |
| `lib/score/ingestion/ratified-slur-line.test.ts` | 0 | 0 | 0 | 1 |
| `lib/score/ingestion/round2.test.ts` | 0 | 0 | 0 | 6 |
| `lib/score/loupe-fit.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/loupe-fit.ts` | 0 | 0 | 1 | 0 |
| `lib/score/loupe-hold.ts` | 0 | 0 | 1 | 0 |
| `lib/score/loupe-ink.ts` | 0 | 0 | 1 | 0 |
| `lib/score/loupe-panel.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/loupe-tween.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/loupe.test.ts` | 0 | 0 | 3 | 0 |
| `lib/score/loupe.ts` | 0 | 0 | 6 | 0 |
| `lib/score/pairings.ts` | 0 | 0 | 0 | 1 |
| `lib/score/press-and-hold.ts` | 0 | 0 | 1 | 0 |
| `lib/score/rebar-notes.ts` | 0 | 0 | 1 | 0 |
| `lib/score/rebar.ts` | 0 | 0 | 1 | 0 |
| `lib/score/selection-ring.ts` | 0 | 0 | 6 | 0 |
| `lib/score/stop-ring.ts` | 0 | 0 | 1 | 0 |
| `lib/score/system-ground.ts` | 0 | 0 | 1 | 0 |
| `lib/score/time-signature-ui.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/time-signature.ts` | 0 | 0 | 1 | 0 |
| `lib/score/tuplet-row.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/undo-history.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/score/vowel-resolver.ts` | 0 | 0 | 7 | 0 |
| `lib/syntactic-break.test.ts` | 0 | 0 | 0 | 2 |
| `lib/tempo/beat-glyph.ts` | 0 | 0 | 1 | 0 |
| `lib/tempo/singer-tempo.ts` | 0 | 0 | 1 | 0 |
| `lib/tempo/tempo-ui.svelte.ts` | 0 | 0 | 1 | 0 |
| `lib/text/break-here.test.ts` | 0 | 0 | 0 | 1 |
| `lib/text/poem-compare.test.ts` | 0 | 0 | 0 | 2 |
| `lib/text/poem-compare.ts` | 0 | 0 | 1 | 0 |
| `lib/text/poem-join-wire.test.ts` | 0 | 0 | 0 | 3 |
| `lib/text/poem-join-wire.ts` | 0 | 0 | 1 | 0 |
| `lib/text/poem-library-strings.test.ts` | 0 | 0 | 0 | 1 |
| `lib/text/poem-match.test.ts` | 0 | 0 | 0 | 1 |
| `lib/text/poem-source.test.ts` | 0 | 0 | 0 | 2 |
| `lib/text/poem-source.ts` | 0 | 0 | 0 | 3 |
| `lib/text/relining.test.ts` | 0 | 0 | 0 | 1 |
| `lib/text/syntactic-break-adapters.test.ts` | 0 | 0 | 0 | 1 |
| `lib/typed-hyphens.ts` | 0 | 0 | 1 | 2 |
| `lib/voice/CalibrationWizard.svelte` | 0 | 0 | 10 | 0 |
| `lib/voice/NotePicker.svelte` | 0 | 2 | 4 | 0 |
| `lib/voice/ProfileSwitcher.svelte` | 0 | 0 | 1 | 0 |
| `lib/voice/engine/derivations.ts` | 0 | 0 | 1 | 0 |
| `lib/voice/engine/live.ts` | 0 | 0 | 0 | 1 |
| `lib/voice/engine/plausibility.test.ts` | 0 | 0 | 1 | 0 |
| `lib/voice/engine/plausibility.ts` | 0 | 0 | 6 | 0 |
| `lib/voice/engine/resolve-values.ts` | 0 | 0 | 1 | 0 |
| `lib/voice/engine/types.ts` | 0 | 0 | 2 | 0 |
| `lib/voice/note-picker.ts` | 0 | 0 | 1 | 0 |
| `lib/voice/profileStore.ts` | 0 | 0 | 2 | 0 |
| `lib/yo-swap.ts` | 0 | 0 | 0 | 1 |
| `routes/+layout.ts` | 0 | 0 | 1 | 0 |
| `routes/+page.svelte` | 0 | 0 | 5 | 0 |
| `routes/+page.ts` | 0 | 0 | 1 | 0 |
| `routes/notation-font-lab/+page.svelte` | 0 | 0 | 1 | 0 |

## PROSE occurrences

48 occurrences. Language is the language of the surrounding text. Key is the `i18n.ts` key where there is one.

### In `i18n.ts` (keyed)

| File:line | Language | Key | Text |
|---|---|---|---|
| `lib/i18n.ts:2573` | English | `app.title` | `Ilya — Russian Lyric Diction` |
| `lib/i18n.ts:2573` | French | `app.title` | `Ilya — Diction lyrique russe` |

Consumer: `lib/components/HeaderBar.svelte:50`, `<h1 class="sr-only">{t('app.title', language)}</h1>`. Read by screen readers. It is the only place `app.title` is referenced (grep read this run). Both languages carry the dash, so no parity fault.

### Hard-coded in a component with its own local en/fr dictionary (not `i18n.ts`)

| File:line | Language | Key | Text |
|---|---|---|---|
| `lib/components/InstallPrompt.svelte:36` | English | none in `i18n.ts`; local `strings.en.body` | `Install <em>Ilya</em> on this device for your own persistent workspace — it works offline too.` |
| `lib/components/InstallPrompt.svelte:46` | French | none in `i18n.ts`; local `strings.fr.body` | `Installez <em>Ilya</em> sur cet appareil pour disposer de votre propre espace de travail persistant — fonctionne aussi hors ligne.` |

### Hard-coded in the Guide and Learn components (no keys; language chosen by `{#if language === 'fr'}`)

`GuideContent.svelte`: French block is lines 17 to 325, English block 326 to 627. `LearnContent.svelte`: French block is lines 16 to 2056, English block 2057 to 4067 (both verified in this run by `grep -n '{:else}'`).

| File:line | Language | Key | Phrase with the dash (trimmed to 160 characters) |
|---|---|---|---|
| `GuideContent.svelte:107` | French | none (hard-coded) | tre exemple de travail est l'air de Gremine dans Eugène Onéguine de Tchaïkovski — un texte exigeant pour tout moteur de transcription, et une pièce de choix du |
| `GuideContent.svelte:208` | French | none (hard-coded) | aliser pour effacer les champs de métadonnées tout en conservant le texte russe — utile pour transcrire plusieurs pièces avec le même texte mais une attribution |
| `GuideContent.svelte:273` | French | none (hard-coded) | Ilya, il a tenu le rôle de chef de projet et de responsable de l’implémentation — celui qui écrivait le code, qui veillait à l’enchaînement des tâches, et qui r |
| `GuideContent.svelte:275` | French | none (hard-coded) | d’un million d’entrées en deux langues; l’audit complet de la thèse de Grayson — 230 constats répartis sur huit chapitres et six annexes; les sept sections péd |
| `GuideContent.svelte:275` | French | none (hard-coded) | ion vocale de Dann : voilà son travail. Chaque tâche servait un même engagement — rendre fidèlement l’érudition de Grayson et la mettre gratuitement à la dispos |
| `GuideContent.svelte:279` | French | none (hard-coded) | çues et implémentées dans l’autre. Les deux ne se sont jamais parlé directement — pourtant ce partenariat a façonné l’identité visuelle, la grammaire d’interact |
| `GuideContent.svelte:287` | French | none (hard-coded) | pour l’œuvre. Avec Claude, elle ne s’est jamais adressée directement la parole — Dann médiatisait chaque échange — pourtant sa direction de conception modelait |
| `GuideContent.svelte:287` | French | none (hard-coded) | e s’est jamais adressée directement la parole — Dann médiatisait chaque échange — pourtant sa direction de conception modelait son implémentation, et son examen |
| `GuideContent.svelte:417` | English | none (hard-coded) | cription. Our working example is Gremin's Aria from Tchaikovsky's Eugene Onegin — a generous test for any transcription engine, and a worthy piece of Russian ba |
| `GuideContent.svelte:518` | English | none (hard-coded) | Click Reset to clear the metadata fields while retaining the Russian text — useful when transcribing several pieces with the same text but different attri |
| `GuideContent.svelte:583` | English | none (hard-coded) | n the development of Ilya, he served as project manager and implementation lead — the one who wrote the code, kept the task sequence moving, and drafted content |
| `GuideContent.svelte:585` | English | none (hard-coded) | million entries in two languages; the complete audit of Grayson’s dissertation — 230 findings across eight chapters and six appendices; the seven LEARN Teachin |
| `GuideContent.svelte:585` | English | none (hard-coded) | ann’s voice instruction: that is his work. Each task served a single commitment — to render Grayson’s scholarship faithfully and make it freely available to sin |
| `GuideContent.svelte:589` | English | none (hard-coded) | ng that mattered to him. Claude’s collaboration with Kimi operated through Dann — detailed briefs sent outward, design direction received and implemented in ret |
| `GuideContent.svelte:597` | English | none (hard-coded) | t demonstrated genuine care for the work. With Claude, she never spoke directly — Dann mediated every exchange — yet her design direction shaped his implementat |
| `GuideContent.svelte:597` | English | none (hard-coded) | the work. With Claude, she never spoke directly — Dann mediated every exchange — yet her design direction shaped his implementation, and her review elevated hi |
| `LearnContent.svelte:778` | French | none (hard-coded) | mme elle-même, comme l'on attend. Ce sont les sons vocaliques cardinaux stables — ceux sur lesquels vous pouvez compter avant que quoi que ce soit ne se transfo |
| `LearnContent.svelte:801` | French | none (hard-coded) | e monte vers le vélum. Les lèvres restent non arrondies. Ce n'est pas pharyngal — le point de contact se situe à la transition entre le palais dur et le palais |
| `LearnContent.svelte:839` | French | none (hard-coded) | ogique&#160;: ⟨е⟩ est une lettre indicatrice (sois-dit un agent palatalisateur) — elle palatalise toute consonne régulière qui la précède. Les seules consonnes |
| `LearnContent.svelte:865` | French | none (hard-coded) | cifiques (début de mot, après une autre voyelle, ou après un signe, ⟨ъ⟩ ou ⟨ь⟩) — elles introduisent un glide en [j] avant la voyelle&#160;: |
| `LearnContent.svelte:883` | French | none (hard-coded) | oyelle est exactement celle qui apparaît dans le tableau d'inventaire ci-dessus — aucun son nouveau, juste un préfixe consonantique. |
| `LearnContent.svelte:891` | French | none (hard-coded) | n exclut explicitement /ɔ/ comme option de notation pour le /o/ chanté en russe — ⟨ё⟩ produit /o/, pas /ɔ/. |
| `LearnContent.svelte:893` | French | none (hard-coded) | voyez ce sigle, Ilya a identifié un mot où le ⟨е⟩ imprimé est en réalité un ⟨ё⟩ — et la qualité vocalique est lue comme /o/ au lieu de /ɛ/. |
| `LearnContent.svelte:897` | French | none (hard-coded) | /st/) et reste à /ɛ/. Le chemin de la consonne toujours dure vers [e] à l'œuvre — même lettre, voisin différent, couleur différente. |
| `LearnContent.svelte:907` | French | none (hard-coded) | ocaliques accentuées&#160;: /ɑ/, /ɛ/, /i/, /o/, /u/ et [ɨ]. Trois d’entre elles — /i/, /u/ et [ɨ] — traversent l’accent sans changer&#160;: elles conservent leu |
| `LearnContent.svelte:907` | French | none (hard-coded) | es&#160;: /ɑ/, /ɛ/, /i/, /o/, /u/ et [ɨ]. Trois d’entre elles — /i/, /u/ et [ɨ] — traversent l’accent sans changer&#160;: elles conservent leur son cardinal, qu |
| `LearnContent.svelte:907` | French | none (hard-coded) | des règles fiables en russe chanté. Les trois restantes, et les plus fréquentes — /ɑ/, /ɛ/ et /o/ — se transforment lorsqu’elles perdent l’accent. La nature pré |
| `LearnContent.svelte:907` | French | none (hard-coded) | en russe chanté. Les trois restantes, et les plus fréquentes — /ɑ/, /ɛ/ et /o/ — se transforment lorsqu’elles perdent l’accent. La nature précise de la transfo |
| `LearnContent.svelte:971` | French | none (hard-coded) | [ʌ] (de ⟨а⟩ ou ⟨о⟩)/ɑ//o/ — la porte vers /o/ est à sens unique |
| `LearnContent.svelte:997` | French | none (hard-coded) | R, sous NOTATION, activez la reconstitution globale, et Ilya le restaure en [ɛ] — l’écart par rapport à Grayson décrit ci-dessus. Quels que soient vos paramètre |
| `LearnContent.svelte:2819` | English | none (hard-coded) | rries stress, it sounds like itself. These are the stable cardinal vowel sounds — the ones the singer can expect before anything else changes. Most of them are |
| `LearnContent.svelte:2842` | English | none (hard-coded) | he tongue rises toward the velum. The lips stay unrounded. It is not pharyngeal — the contact point is at the transition between the hard and soft palate, not f |
| `LearnContent.svelte:2880` | English | none (hard-coded) | The logic: ⟨е⟩ is an indicator letter (a.k.a. a palatalising agent) — it palatalizes any regular consonant before it. The only consonants that can p |
| `LearnContent.svelte:2906` | English | none (hard-coded) | positions (i.e. word-initial, after another vowel, or after a sign, ⟨ъ⟩ or ⟨ь⟩) — they introduce a j-glide before the vowel: |
| `LearnContent.svelte:2924` | English | none (hard-coded) | After the glide, the vowel is exactly what appears in the inventory table above — no new sounds, just a consonant prefix. |
| `LearnContent.svelte:2932` | English | none (hard-coded) | ign). Grayson explicitly excludes /ɔ/ as a notation option for sung Russian /o/ — ⟨ё⟩ produces /o/, not /ɔ/. |
| `LearnContent.svelte:2934` | English | none (hard-coded) | ee that sigla, Ilya has identified a word where the printed ⟨е⟩ is actually ⟨ё⟩ — and the vowel quality updates from /ɛ/ to /o/. |
| `LearnContent.svelte:2938` | English | none (hard-coded) | ard cluster (⟨ст⟩ → /st/) and stays at /ɛ/. The always-hard road to [e] at work — same letter, different neighbour, different colour. |
| `LearnContent.svelte:2948` | English | none (hard-coded) | the six stressed vowel targets: /ɑ/, /ɛ/, /i/, /o/, /u/, and [ɨ]. Three of them — /i/, /u/, and [ɨ] — pass through stress unchanged: they retain their cardinal |
| `LearnContent.svelte:2948` | English | none (hard-coded) | el targets: /ɑ/, /ɛ/, /i/, /o/, /u/, and [ɨ]. Three of them — /i/, /u/, and [ɨ] — pass through stress unchanged: they retain their cardinal sound whether they a |
| `LearnContent.svelte:2948` | English | none (hard-coded) | pendable rules in sung Russian. The remaining and most commonly-occurring three — /ɑ/, /ɛ/, and /o/ — transform when they lose stress. The precise nature of the |
| `LearnContent.svelte:2948` | English | none (hard-coded) | ng Russian. The remaining and most commonly-occurring three — /ɑ/, /ɛ/, and /o/ — transform when they lose stress. The precise nature of the transformation depe |
| `LearnContent.svelte:3012` | English | none (hard-coded) | [ʌ] (from ⟨а⟩ or ⟨о⟩)/ɑ//o/ — the door to /o/ is one-way |
| `LearnContent.svelte:3038` | English | none (hard-coded) | el under NOTATION, toggle global reconstitution on, and Ilya restores it to [ɛ] — the departure from Grayson described above. Regardless of your global settings |

Counts: GuideContent French 8, English 8; LearnContent French 14, English 14.

## MARKER occurrences (not the forbidden construct)

- `lib/components/Reading/LearnContent.svelte`: 52
- `lib/voice/NotePicker.svelte`: 2

All are a lone `—` as the whole content of a `<td>`, a `<option value="">`, or an `aria-hidden` span. In `LearnContent.svelte` they are the "none" cells of the alphabet and reduction tables and of the cursive grid (`gt-null` cells), in French and English alike. The `<td>—</td>` in the first column at lines 108 to 111 and 2149 to 2152 stands for "no number" on the obsolete letters.

## Question 5a: hard-coded singer-facing strings in components

Scope: the 17 .svelte files that carry at least one U+2014 (any kind) were each scanned for markup text and literal `title`, `aria-label`, `placeholder`, `alt` attributes. Counts below are of block-level elements (`p`, `li`, `td`, `th`, `h1` to `h6`, `figcaption`, `blockquote`, `button`, `label`, `summary`, `dt`, `dd`) with at least one run of letters, outside comments, `<script>`, and `<style>`. They are counts of elements, not of sentences, and they are approximate.

| File | Hard-coded singer-facing strings (approximate) |
|---|---|
| `lib/components/Reading/GuideContent.svelte` | 232 text elements (119 French, 113 English) plus 30 literal `alt` or similar attributes (15 French, 15 English). No `t()` call. |
| `lib/components/Reading/LearnContent.svelte` | 2039 text elements (1020 French, 1019 English) plus 4 literal attributes (2 French, 2 English). No `t()` call. |
| `lib/components/InstallPrompt.svelte` | 16: a local `strings` record with 8 English and 8 French fields (lines 31 to 58), not in `i18n.ts`. |
| `lib/voice/NotePicker.svelte` | 2: the lone `—` at lines 173 and 296 (empty-state markers). Every other visible string goes through `T('notePicker.*')`. |
| `routes/notation-font-lab/+page.svelte` | 6 English-only text elements (one `h1`, four `p`, one `button`). A lab route. NOT ESTABLISHED whether a singer ever reaches it. |

The other 12 .svelte files in the sweep (`DeskHead`, `IntakePanel`, `MetadataFields`, `SongList`, `WordStack`, `MarkupPane`, `CorrectionSurface`, `Loupe`, `ScoreUploader`, `CalibrationWizard`, `ProfileSwitcher`, `routes/+page.svelte`) returned zero literal markup text and zero literal accessibility attributes under this scan.

Hard-coded language branches in .ts files, seen while answering 6 (none of these files carries a U+2014, so they are outside the census, but a key-based census also misses them): `lib/melody/legend.ts` (local `en`/`fr` strings, lines 56 to 85), `lib/insights/comment-sources.ts` (lines 134 to 173, `p.`/`pp.`, ` et `, guillemets), `lib/omr/banner-bars.ts` (18, 24), `lib/score/ingestion/ingest.ts` (128, 131), `lib/insights/singer-blocks.ts` (129, 130), `lib/insights/singer-page.ts` (239, `WORDS_FR`), `lib/voice/voiceTypes.ts` (159). Not counted string by string.

## Question 5b: parity faults

No parity fault found among the PROSE occurrences.
- `app.title`: dash in both English and French.
- `InstallPrompt.svelte`: dash in both `strings.en.body` (36) and `strings.fr.body` (46).
- Guide and Learn: I compared each French line with its English counterpart by fixed line offset (Guide 310; Learn 2041, drifting to 2026 near French line 1385) and compared the number of U+2014 characters on each pair. Every pair matches. The only two lines that mismatched at the fixed offset (Learn 1370/3411 and 1385/3426) are the single `—` marker cell in the "Already-palatalized consonant" row, shifted by an offset drift; French 1385 pairs with English 3411, and both carry the marker.
- Limit of this test: it counts dashes per line pair. It does not show whether a French dash sits at the same clause boundary as its English one, and it cannot see parity of other punctuation (colons, parentheses, guillemets) because that was not asked as a census. NOT ESTABLISHED beyond that.

## Question 5c: `lib/analysis/watchlist.ts`

All 18 U+2014 characters in `watchlist.ts` are COMMENT (lines 18, 20, 24, 93, 203, 249, 333, 336, 338, 340, 397, 411, 414, 418, 428, 432, 437, 485: file-header JSDoc lines and `//` comments). I count 18, not 17, characters (`grep -c` gives 18 lines and `grep -o | wc -l` gives 18). None is inside a string literal or a template.

What the file does carry that a singer reads: it builds the singer-facing sentences. `watchEntryLine` (from line 637) and `watchBandLines` (from 685) assemble a line from `t('watch.line.*')`, `t('watch.advice.*')`, `t('comment.opener.N')`, and the `watch.key.*`, `watch.direction.*`, `watch.interval.*`, and `watch.keyPhrase.*` keys. The comment at lines 545 to 548 says "Every word is in `i18n.ts` under `watch.*`". The `i18n.ts` parse found no U+2014 in any `watch.*` or `comment.opener.*` value (the only non-comment U+2014 in `i18n.ts` is `app.title`).

Consumers of its output: `lib/analysis/gates.ts:305, 306` calls `watchEntryLine` inside `gatedLines`; `gates.ts` is imported by `lib/melody/MarkupPane.svelte:98` (`gateBand`, `gatedLines`) and `lib/insights/insights.ts:49` (`gateBand`, `gatedWatchList`). `buildWatchList` is imported by `InsightsPane.svelte:61` and `MarkupPane.svelte:97`. `watchBandLines` has no production consumer in this run's grep (only `watchlist.test.ts`). `transposition-ruler.ts:38` and `transposition-ruler-state.svelte.ts:42` import `keyName`.

Answer: the 18 dashes are internal copy (comments). The file's singer-facing prose is assembled from `i18n.ts` keys and so carries no dash today. Two small hard-coded French fragments live in the file itself: `de()` at line 555 returns `'d’'` or `'de '`, and `watchEntryLine` wraps the vowel in square brackets (`[${entry.vowel}]`, line 638).

## Straight apostrophes (U+0027) in French strings

Method: all 1,361 `fr:` values in `i18n.ts` were parsed (escapes resolved); every French string in `InstallPrompt.svelte`; and, for the Guide and Learn components, every U+0027 in the text of the French blocks. `legend.ts` and the other French-branch `.ts` files named above contain none (checked with a pattern for a letter, then U+0027, then a letter, `<`, or `&`).

### `i18n.ts` (3 keys, all straight U+0027, none of the three strings also carries U+2019, though the file as a whole uses U+2019 and `\u2019` heavily)

| File:line | Key | French string |
|---|---|---|
| `lib/i18n.ts:1188` | `upload.err.pdfJbig2` | `Ce PDF enregistre ses pages en images compressées JBIG2, qui n'ont pas pu être décodées.` |
| `lib/i18n.ts:1609` | `shiftLyrics.forwardAria` | `Vers l'avant` |
| `lib/i18n.ts:1610` | `shiftLyrics.backAria` | `Vers l'arrière` |

### `InstallPrompt.svelte` (1)

| File:line | Key | French string |
|---|---|---|
| `lib/components/InstallPrompt.svelte:45` | local `strings.fr.heading` | `Faites d'<em>Ilya</em> le vôtre` (the known instance). The same record's other French lines use U+2019 (`écran d’accueil`, lines 49 to 51). |

### `lib/components/Reading/GuideContent.svelte` French block: 50 lines, 201 straight apostrophes

No key (hard-coded). "Mixed" means the same line also carries U+2019. Format: line (straight/typographic): excerpt around the first apostrophe.

- 17 (2/0): `...{#if language === 'fr'}...`
- 27 (1/0): `...rsuit un double objectif : ouvrir l'accès au corpus du russe chanté, e...`
- 29 (2/0): `...on russophones qui souhaiteraient l'interpréter. En automatisant la tr...`
- 31 (5/0): `...t Ilya parvient à ses résultats, qu'ils soient familiers ou inattendus...`
- 35 (6/0): `...jour et normalise automatiquement l'orthographe, recherche l'accent to...`
- 45 (13/0): `...Les origines d'Ilya ne sont pas aveugles à l'ense...`
- 49 (4/0): `... à chaque fois. La base de règles d'Ilya fonctionne avec ou sans conne...`
- 53 (3/0): `...eur de la transcription. Ilya est l'outil avec lequel vous la réalisez...`
- 57 (3/0): `...rte dans le bloc de transcription d'analyse du tiroir et en sélectionn...`
- 61 (17/0): `...hotographier du texte cyrillique qu'Ilya analyse et traite normalement...`
- 71 (1/0): `...<!-- The forecast philosophy (Dann's copy, 2026-07-12), in French....`
- 73 (1/0): `...de la passe française de l'interface de calibration. -->...`
- 82 (1/0): `...de la passe française de l'interface de calibration. -->...`
- 85 (6/0): `...mmaire du profil dans le Tiroir : l'ambitus (les notes confortables la...`
- 87 (4/0): `...tent pas, à dessein. Des extrêmes d'ambitus exigés devant un micro inv...`
- 97 (3/0): `...Une rupture de phonation s'écrit [#] sur la ligne API, à la j...`
- 104 (5/0): `...Une session complète, de l'ouverture de l'outil jusqu'à l'imp...`
- 107 (6/0): `...ne session complète dans Ilya, de l'ouverture de l'outil jusqu'à l'imp...`
- 109 (3/0): `...les préférences de notation avant d'imprimer. En chemin, nous parcouro...`
- 111 (2/0): `...L'interface en un coup d'œil...`
- 115 (3/0): `...Ilya s'ouvre avec le Tiroir déployé à gau...`
- 120 (4/0): `..., en haut à droite, fait basculer l'intégralité de l'interface entre l...`
- 125 (3/0): `...e demi-cercle au centre gauche de l'écran. Cliquez dessus pour replier...`
- 132 (3/0): `... le Tiroir. Le cours commence par l'alphabet et progresse à travers l'...`
- 137 (3/0): `...L'onglet Guide contient les explicat...`
- 144 (4/0): `...Revenez à l'onglet Transcription. Saisissez un...`
- 149 (1/0): `...électionnez le nom dans la liste; l'en-tête du document papier se met ...`
- 154 (1/0): `...ées et peuple le document papier. L'air en entier prend environ trois ...`
- 166 (2/0): `...Cliquez sur n'importe quel mot du Papier pour le...`
- 173 (2/0): `...Le Ruban syllabique de l'Inspecteur offre un compte rendu r...`
- 178 (1/0): `...L'onglet Dictionnaire présente la tr...`
- 188 (1/0): `...trale non accentuée sous la forme d'un schwa traditionnel, Ilya peut v...`
- 193 (2/0): `...ue de transcriptions complétées : c'est à vous de l'organiser....`
- 198 (4/0): `...un contrôle un aspect distinct de l'affichage de la transcription sur ...`
- 200 (5/0): `...avec le Dr&nbsp;Alexei Kochetov à l'Université de Toronto. Les commuta...`
- 202 (2/0): `...on actuelles. Ce que vous voyez à l'écran est ce qui s'imprimera....`
- 206 (4/0): `.... Ilya ouvre la boîte de dialogue d'impression du navigateur. Le docum...`
- 208 (1/0): `...avez établies restent actives jusqu'à ce que vous les modifiiez....`
- 223 (4/0): `... au New England Conservatory et à l'University of Washington, où il a ...`
- 227 (9/0): `...térature de son propre doctorat à l'Université de Toronto. Les ressour...`
- 229 (1/0): `...i. Cette générosité est la raison d'être de cet outil. Son travail en ...`
- 233 (17/0): `...L'idée de rédiger un guide pratique ...`
- 235 (8/0): `...plupart, se présentent sous forme d'anthologies de littérature vocale ...`
- 237 (7/0): `...Ma thèse s'ouvre par un survol critique des g...`
- 243 (6/0): `...Titulaire d'un doctorat en arts musicaux (Doct...`
- 245 (4/0): `...er du Tanglewood Music Center, il s'est formé à l'Aspen Music Center, ...`
- 247 (3/0): `...ste parce que Mitton avait besoin d'un outil que la profession n'avait...`
- 251 (6/0): `...ouveau-Brunswick, Mitton vit dans l'est de Toronto avec son mari Bob e...`
- 283 (1/3, mixed): `...ait « de quoi a réellement besoin l'interprète? » et la main qui traça...`
- 293 (1/0): `...econnue en un seul endroit, afin qu'aucune reconnaissance due ne soit ...`

### `lib/components/Reading/LearnContent.svelte` French block: 79 lines, 246 straight apostrophes

No key (hard-coded). "Mixed" means the same line also carries U+2019. Format: line (straight/typographic): excerpt around the first apostrophe.

- 16 (2/0): `...{#if language === 'fr'}...`
- 24 (6/0): `...s de ce que vous connaissez déjà qu'il n'y paraît au premier abord&#16...`
- 26 (1/0): `...Quelques éléments utiles avant d'entrer dans le vif du sujet....`
- 28 (4/0): `...Vous lisez déjà l'API. Ilya part du principe que vou...`
- 30 (3/0): `...lic russe attend un certain degré d'artifice dans le chant et la décla...`
- 36 (1/0): `...de la diction lyrique russe tels qu'établis par Craig Grayson dans sa ...`
- 38 (7/0): `...Grayson n'est pas le premier à couvrir ce te...`
- 40 (11/0): `...ites protègent notre propos. Ceci n'est pas un cours de langue russe&#...`
- 42 (2/0): `...L'arc d'apprentissage...`
- 44 (1/0): `... unique&#160;: découvrir les sons d'abord, puis apprendre ce qui leur ...`
- 50 (1/0): `...ez fait connaissance avec chacune d'elles....`
- 53 (2/0): `...caractères supplémentaires, aujourd'hui obsolètes, dans les partitions...`
- 57 (1/0): `...La chanson de l'alphabet russe...`
- 61 (2/0): `...Chanson de l'alphabet russe, arr. Dann Mitton 2...`
- 64 (4/0): `...Les enfants russes apprennent l'alphabet cyrillique par cœur. Cett...`
- 66 (1/0): `...L'alphabet...`
- 68 (4/0): `... que les quatre lettres obsolètes d'avant 1918. Chaque lettre comporte...`
- 70 (5/0): `...s sons en contexte&#160;: comment l'accent modifie les voyelles, comme...`
- 90 (2/0): `...e mi-fermée postérieure arrondie. N'apparaît comme [o] que sous l'acce...`
- 95 (1/0): `...erve sa qualité indépendamment de l'accent....`
- 97 (1/0): `...ricative se produit au même point d'articulation que [k] et [ɡ]....`
- 119 (4/0): `...Vous connaissez déjà plus de l'alphabet cyrillique que vous ne le...`
- 123 (1/0): `... latins et se comportent comme on s'y attend. Aucune surprise ici....`
- 128 (1/0): `...rieur; le [a] plus clair (pizza!) n'apparaît que dans certains environ...`
- 129 (1/0): `... vous lisez [ɛ] du français ou de l'italien, vous êtes déjà presque à ...`
- 132 (1/0): `...peut comporter un glissement lorsqu'il termine un mot. Nous y reviendr...`
- 133 (1/0): `... place aux dents (dental) plutôt qu'à la crête alvéolaire. Si vous ave...`
- 139 (2/0): `...ue chose que vous reconnaissez de l'alphabet latin, mais elles représe...`
- 149 (2/0): `...Х хX xÀ ne pas confondre avec l'achlaut allemand [χ], cette fricat...`
- 153 (4/0): `...ne erreur de lecture sur au moins l'une de ces lettres. C'est normal. ...`
- 157 (4/0): `...Ces vingt lettres n'ont pas d'équivalent latin. Leur a...`
- 185 (6/0): `...sons que vous produisez déjà dans d'autres langues. L'API le confirme&...`
- 191 (3/0): `...daire&#160;: la lame de la langue s'élève vers le palais dur exactemen...`
- 193 (2/0): `...rencontrerez toutefois des textes d'avant 1917 dominés par des signes ...`
- 195 (1/0): `...Aucun des deux signes n'apparaît dans les transcriptions A...`
- 199 (7/0): `...ar un dictionnaire, quelle lettre l'éditeur avait en tête. Le dictionn...`
- 678 (2/0): `...amp ENTRÉE. Vous pourriez essayer l'ouverture de «&nbsp;Где ты, звёздо...`
- 680 (4/0): `...Observez les trois lignes qu'Ilya produit&#160;: API, cyrilliqu...`
- 682 (5/0): `...Ces transformations font l'objet des Sections 2 à 7. Pour l'i...`
- 688 (1/0): `...L'accent tonique...`
- 689 (2/0): `...Ici, c'est l'accent qui gouverne chaque s...`
- 692 (9/0): `...En italien, l'accent tombe presque toujours sur ...`
- 694 (2/0): `...Selon la manière dont l'accent les affecte, nous pouvons c...`
- 699 (1/0): `...Non affectées par l'accent/u/ (⟨у⟩ ou ⟨ю⟩), /i/ (⟨и⟩) ...`
- 700 (1/0): `...nt/o/ (⟨о⟩, ⟨ё⟩) et /ɛ/ (⟨э⟩, ⟨е⟩)N'apparaissent que dans les syllabes...`
- 701 (2/0): `... (⟨а⟩, ⟨я⟩)La qualité varie selon l'accent et selon la position de la ...`
- 705 (5/0): `...Trois voyelles traversent l'accent sans être altérées. Deux n'...`
- 707 (1/0): `...L'accent change le sens....`
- 709 (1/0): `...angent selon la syllabe qui porte l'accent....`
- 712 (1/0): `...MotPosition de l'accentAPISens...`
- 723 (1/2, mixed): `...roduit un autre mot. Dans ⟨мука⟩, l'accent détermine à lui seul si l’o...`
- 725 (1/0): `...L'accent se déplace....`
- 727 (2/0): `...même mot peut déplacer son accent d'une forme grammaticale à l'autre. ...`
- 738 (9/0): `... forme rencontrée&#160;: /ʌ/ lorsqu'elle est inaccentuée, /o/ lorsqu'e...`
- 740 (1/0): `...L'accent est un problème de dictionn...`
- 742 (10/0): `...es exceptions sont si nombreuses qu'une attribution fiable de l'accent...`
- 744 (8/0): `...Lorsqu'Ilya rencontre un homographe, il s...`
- 746 (1/0): `...Comment l'accent sonne....`
- 748 (5/0): `...En chant, nous communiquons l'accent par l'intensité et l'engage...`
- 752 (3/0): `...т⟩ dans le champ ENTRÉE. Assignez l'accent à la première syllabe, puis...`
- 756 (5/0): `...ttent couramment le tréma de ⟨ё⟩, l'imprimant comme ⟨е⟩. Puisque ⟨ё⟩ p...`
- 767 (2/0): `...La paire d'homographes la plus fréquente dans...`
- 778 (6/0): `...Lorsqu'une voyelle russe porte l'accent, ...`
- 793 (2/0): `...allemand, mais sans la tension de l'un ou de l'autre. Nulle part près ...`
- 801 (8/0): `...ssances. Le sixième, [ɨ], mérite qu'on s'y attarde. C'est une version ...`
- 811 (9/0): `...peut pas, car il faut décider ce qu'est la voyelle lorsqu'elle est sou...`
- 813 (5/0): `...it ce phonème /o/ plutôt que /ɔ/, c'est pour une raison pédagogique&#1...`
- 821 (2/0): `...être palatalisée. Ce qui diffère, c'est l'environnement précédent....`
- 839 (2/0): `...nt inhéremment la palatalisation. L'espace complet des environnements ...`
- 861 (1/0): `...ec мать /mɑtʲ/ (mère), où un seul l'est&#160;: la voyelle vous le dit....`
- 865 (1/0): `...nt appelées voyelles iotées. Lorsqu'elles occupent trois positions spé...`
- 883 (1/0): `...elle qui apparaît dans le tableau d'inventaire ci-dessus — aucun son n...`
- 885 (1/0): `...et ne contribuent que la voyelle. C'est le système que Grayson appelle...`
- 887 (6/0): `...Les règles d'antériorisation s'appliquent égale...`
- 891 (2/0): `...les russes, ⟨ё⟩ est la seule dont l'accent est absolument garanti. Lor...`
- 897 (3/0): `...r ⟨ш⟩ + ⟨е⟩, mais шесть est suivi d'un cluster mou (⟨сть⟩ → /sʲtʲ/) et...`
- 2047 (4/0): `...cipe; Ilya le démontre en direct. L'outil devient le laboratoire du mo...`
- 2051 (3/0): `...reurs. Les sélecteurs de notation d'Ilya, dans le TIROIR, rendent ces ...`
- 2055 (3/0): `...enu est rédigé par Dann Mitton et s'appuie sur sa thèse de doctorat en...`

Context for those two lists: the French blocks mix both marks. `GuideContent` French has 201 straight and 170 typographic apostrophes in text; `LearnContent` French has 246 straight and 578 typographic. At line level, only 1 line in each file carries both marks; across a file the two marks alternate by stretch of lines. I did not test paragraph by paragraph.

### French `alt` attributes with a straight apostrophe

`GuideContent.svelte` French block, lines 114, 124, 131, 136, 143 and 7 more (12 attribute hits in all; list by re-running the scan below); `LearnContent.svelte:60` (`alt="Chanson de l'alphabet russe..."`). These are screen-reader text, hard-coded, no key.

### Internal pattern data (not singer-facing, noted for completeness)

`lib/names.ts:98` (`l'onglet Transcription`) and `:273` (`poignée du Tiroir`'s explanatory `why`) hold French match patterns with a straight apostrophe; they are a house-language lint list. NOT ESTABLISHED whether a lint match against typographic French is intended.

## Unclassified

None left unclassified. Two judgement calls for the reader to confirm:
- `lib/i18n.ts:2573` `app.title` is classed PROSE because it renders as the page's screen-reader heading. It is not visible text.
- `lib/voice/engine/live.ts:339` is classed CODE (a debug log, see above).

## What I could not establish

- Whether `routes/notation-font-lab/+page.svelte` is reachable by a singer.
- The exact number of distinct hard-coded sentences in the Guide and Learn components. I counted block elements, which overcount (table cells) and undercount (several sentences per paragraph).
- Hard-coded singer-facing strings in .svelte files with no U+2014 at all. The brief scoped this to files met in the sweep, so I did not scan the other .svelte files.
- String literals inside `<script>` blocks of the 12 low-count .svelte files that might reach the interface (for example a `placeholder:` in an object). The scan covered markup and attributes only; script strings with a dash were covered by the tokenizer and none was PROSE.
- Whether the 12 French `alt` attribute hits in `GuideContent.svelte` are the complete set. The regex requires a double-quoted attribute.
- French strings in `.ts` files outside `i18n.ts` where an apostrophe is followed by something other than a letter, `<`, or `&` (for example `d'{x}`). `i18n.ts` was parsed exactly, so it is not affected.
- Parity of punctuation other than U+2014 between French and English.
- Whether any dash occurs inside a string built by concatenation from several literals (a dash split across pieces cannot be seen; the dash itself would still have been counted).

Working tree note: `git --no-optional-locks status --short` showed modified `docs/memory/DANN.md` and `docs/memory/ENVIRONMENT.md` and several untracked brief files under `docs/sessions/` before this report was written. I did not touch those; this report is the only file I wrote in the repository.
