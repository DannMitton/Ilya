/* ═══════════════════════════════════════════════════════════
   ILYA — Internationalisation
   English / French bilingual translation system.
   Missing keys show [MISSING: key] to enforce 100% parity.
   ═══════════════════════════════════════════════════════════ */

/* THE MESSAGES THAT ANSWER THE SINGER, 25 December. Ruled by Dann that day, English and French, so a "RULED" note beside one of
   these keys with an earlier date is about the sentence it replaced. The rules they follow start from the singer's question. The keys:
   `upload.err.` mxlUnreadable, mxlNoRootfile, msczUnreadable, msczConversionFailed, readerLoadFailed, pdfSigns, wordsUnread,
   wordsUnclear, conversionFailed, pdfJbig2, mus; `song.` readFailed*, unreadable, newerIlya; `storage.` none, evictionRisk, partialLoss,
   otherTab; `update.offline`; `binder.` err.notIlya, err.newer, err.damaged, err.notMade, unread*, imported*; `replace.body`;
   `recognize.body`; `station.orphaned*`; `calib.readiness.noMic`; `pacifier.error.` micPermission, micNotFound, default;
   `profile.withheld.*`. */

/* ═══════════════════════════════════════════════════════════
   THE KEY PREFIXES ARE THE FEATURE INDEX.

   To find the code behind words on screen, search this file for the words,
   read the key, and look its prefix up here. This is a map, not a rule, and
   it is written by hand: `i18n-index.test.ts` fails when a prefix is missing
   or has no keys, when a count differs from this file, when the total below
   differs from the number of keys, or when a path named here does not exist.
   The glosses and the choice of files are a person's. Last read against the
   tree on 2026-11-02 (consistency batch 2). Paths are under `apps/web/src/`;
   a prefix is listed with the files that use it most and its key count.

   This file holds 1,613 keys.

   A key built at run time (`watch.key.letter.${letter}`, `comment.<register>.<part>`)
   has no literal reference, so a search for the whole key can come back empty
   for a key that is live: search for its prefix.

   a11y.          10  accessible names: lib/components/HeaderBar.svelte, lib/components/Welcome/FirstSheet.svelte, lib/components/Drawer/Drawer.svelte, lib/score/Loupe.svelte, lib/score/CorrectionSurface.svelte, lib/components/Paper/Paper.svelte, lib/components/Paper/WordStack.svelte, lib/components/Drawer/InspectorPanel.svelte
   aid.            3  lib/components/ReadingAid.svelte
   analysis.       7  lib/analysis/analyze-score-adapter.ts (the broad-analysis note), lib/components/Drawer/bandState.ts (ANALYSIS's closed line)
   app.            2  the page's hidden heading, lib/components/HeaderBar.svelte (`app.subtitle` has no literal consumer)
   binder.        16  lib/library/exchange.ts, lib/library/backup.ts, lib/components/Drawer/RepertoirePanel.svelte
   calib.        115  lib/voice/CalibrationWizard.svelte, lib/voice/ProfileSwitcher.svelte, lib/components/Drawer/VoicePane.svelte
   capture.       71  the calibration screen: lib/voice/VowelCapture.svelte, lib/voice/chart/screen-logic.ts, lib/voice/chart/VowelChart.svelte
   chorus.         5  lib/components/Drawer/ChorusNote.svelte, routes/+page.svelte
   clitic.         3  no literal consumer found (lib/score/clitic-seat.ts does the seating)
   collide.        9  routes/+page.svelte
   comment.       40  the note comments: lib/insights/singer-blocks.ts, lib/insights/comment-text.ts, lib/analysis/watchlist.ts
   console.        2  lib/components/Drawer/AnalysisStation.svelte
   correct.       51  lib/score/CorrectionSurface.svelte, lib/score/correction.ts, lib/score/correction-verbs.svelte.ts, lib/score/MarkCells.svelte
   cosmetic.      17  lib/components/Drawer/NotationFields.svelte
   dict.           5  lib/components/Paper/TitlePage.svelte, lib/components/Drawer/AnalysisStation.svelte, lib/one-action.ts
   display.        5  no literal consumer found
   drawer.         4  lib/components/Drawer/DrawerPull.svelte, lib/score/CorrectionSurface.svelte
   engraving.      5  no literal consumer found
   field.          1  the quiet "Saved": lib/components/Field/SavedNote.svelte
   find.           7  the GUIDE and LEARN Find field (lane 138): lib/components/Reading/ReadingFind.svelte
   footer.         4  lib/components/Paper/PageFooter.svelte
   group.          3  the drawer's band names: lib/components/Drawer/Drawer.svelte (LEGACY KEY: `group.scoreMarkup`)
   guide.          5  lib/components/Reading/GuideSources.svelte, lib/guide-outline.ts
   input.          8  lib/components/Drawer/IntakePanel.svelte
   insights.     265  the INSIGHTS document: lib/insights/singer-blocks.ts, lib/insights/primo-load.ts, lib/insights/acoustic-event-text.ts, lib/insights/InsightsPane.svelte, lib/insights/compass-stave.ts, lib/insights/PitchSeconds.svelte (LEGACY KEYS: `insights.fit.*`, mostly unread since lane 123)
   inspector.     65  lib/components/Drawer/InspectorPanel.svelte, lib/components/Drawer/DictionaryEntries.svelte, lib/components/Drawer/TakeoverFrame.svelte, lib/components/Drawer/GlossOffer.svelte, lib/components/Drawer/ReadingBoxes.svelte
   install.        9  lib/components/InstallPrompt.svelte
   first.          7  lib/components/Welcome/FirstSheet.svelte
   intake.        76  lib/components/Drawer/IntakePanel.svelte, lib/melody/KeyReceipt.svelte, lib/components/Drawer/IntakeViews.svelte, lib/components/Drawer/BroughtTextCard.svelte, lib/components/Drawer/PoemLibraryCard.svelte, lib/components/Drawer/PoemQuestionCard.svelte, lib/text/input-line.ts, lib/components/Drawer/bandState.ts
   key.           34  the key ruler: lib/melody/transposition-ruler.ts, lib/melody/KeyReceipt.svelte, lib/melody/KeySignatureTap.svelte, lib/melody/TranspositionDock.svelte, lib/melody/TranspositionRuler.svelte
   legend.         8  the legends: lib/provenance.ts, lib/melody/MelodyPane.svelte, lib/tempo/TempoReceipt.svelte
   loupe.        142  lib/score/CorrectionSurface.svelte, lib/score/Loupe.svelte, lib/score/correction-verbs.svelte.ts, routes/+page.svelte
   lyrics.         3  lib/components/Drawer/IntakeViews.svelte (the receipt line and the tap note of the join of Poem to a scan's Lyrics)
   markup.         5  lib/melody/melody-pages.ts, lib/components/WordlessHint.svelte
   meta.          15  lib/components/Drawer/MetadataFields.svelte, lib/components/Paper/TitleHeader.svelte
   notation.      16  lib/score/CorrectionSurface.svelte, lib/score/ParensCell.svelte, lib/components/Drawer/bandState.ts, routes/+page.svelte
   notePicker.    10  lib/voice/NotePicker.svelte, lib/analysis/watchlist.ts
   octave.        20  lib/score/clef-ui.svelte.ts, lib/components/OctaveLine.svelte, lib/score/ClefReceipt.svelte, lib/score/ClefControls.svelte
   offline.        2  lib/score/ScoreUploader.svelte, lib/score/page-upload.ts, lib/components/Reading/ReadingDocument.svelte
   opening.       11  VOICE's opening: lib/voice/opening/VoiceOpening.svelte, lib/voice/CalibrationWizard.svelte
   pacifier.      16  lib/voice/capture-ritual.svelte.ts
   paper.          8  lib/components/Drawer/PaperSizeRow.svelte, lib/components/Paper/TitlePage.svelte, lib/components/Paper/SubsequentPage.svelte, lib/text/text-header.ts, lib/one-action.ts
   placeholder.    8  lib/analysis/placeholder-line.ts, lib/insights/acoustic-event-text.ts
   portrait.       2  lib/components/ReadingAid.svelte, routes/+page.svelte
   profile.       27  lib/melody/MelodyPane.svelte, lib/melody/profile-status.ts, lib/analysis/placeholder-line.ts, lib/melody/subtitle.ts
   provenance.     5  no literal consumer found
   recognize.      4  routes/+page.svelte
   replace.        9  lib/score/score-arrival.svelte.ts
   report.        31  the Report link and panel: lib/report.ts, lib/components/ReportLink.svelte, lib/components/ReportPanel.svelte
   result.         1  no literal consumer found
   ribbon.         6  lib/components/Drawer/InspectorPanel.svelte
   select.         5  lib/components/Drawer/SearchableSelect.svelte
   sheet.         20  the vowel-space sheet and the capture screen's readings list: lib/voice/chart/VowelSpaceSheet.svelte, lib/voice/VowelCapture.svelte
   shiftLyrics.    5  lib/score/CorrectionSurface.svelte
   song.           4  lib/omr/scan.ts, lib/library/notices.ts, routes/+page.svelte
   songs.         15  routes/+page.svelte, lib/components/Drawer/SongList.svelte, lib/components/Drawer/bandState.ts
   source.         1  lib/components/Drawer/IntakePanel.svelte, lib/score/ingestion/ingest.ts
   station.        2  routes/+page.svelte
   storage.        8  lib/library/notices.ts, lib/library/library.ts, lib/components/Drawer/SongList.svelte
   stress.         9  no reader: `stressSourceLabel` was removed in N.204, entry 6
   tab.            5  lib/components/DeskHead.svelte, lib/components/Paper/RunningHeader.svelte, lib/insights/InsightsPane.svelte (LEGACY KEY: `tab.markedScore`)
   tempo.          4  lib/tempo/TempoControl.svelte, lib/tempo/TempoReceipt.svelte
   text.           2  lib/components/TextSourceLine.svelte
   toc.           78  the tables of contents: lib/components/Reading/ReadingToc.svelte, lib/learn-outline.ts, lib/guide-outline.ts
   underlay.       1  read only by lib/names.ts, the record of names; no component reads it
   update.         4  routes/+page.svelte
   upload.        59  lib/score/ScoreUploader.svelte, lib/score/page-upload.ts, lib/score/ingest-error-copy.ts, lib/score/format-label.ts, lib/score/ingestion/ingest.ts, lib/omr/scan.ts
   verify.         1  lib/components/Paper/WordStack.svelte
   voice.          2  lib/components/Drawer/bandState.ts, lib/components/Drawer/TakeoverFrame.svelte
   voiceIntake.   60  lib/voice/DescribeVoice.svelte, lib/voice/InsightsShares.svelte, lib/voice/IntakeScale.svelte, lib/voice/VoiceTypeIntake.svelte
   voiceType.     45  lib/voice/VoiceTypeIntake.svelte, lib/voice/voiceTypes.ts, lib/voice/VoiceTypeFirst.svelte
   vowel.         11  lib/voice/vowel-names.ts, lib/melody/legend.ts
   wait.           8  lib/components/ReadingWait.svelte, lib/components/WaitBar.svelte, lib/omr/wait.ts, lib/score/ScoreUploader.svelte
   watch.         46  the watch list: lib/analysis/watchlist.ts, lib/analysis/gates.ts, lib/melody/transposition-ruler.ts
   welcome.        7  the welcome sheet: lib/components/Welcome/WelcomeSheet.svelte (its Begin is `calib.welcome.beginButton`)
   witness.        8  no literal consumer found (its component was removed)

   THREE LEGACY KEYS keep a name the shown word has left, because the key is a
   wire value or is cited by name across the tree. The comments that explain
   them, in this file:
   - `group.scoreMarkup` READS "Voice" since N.150, so it is the VOICE band's
     name: the comment above the `group.piece` entry (search "The KEY stays,
     because `BAND_IDS`"). Consistency batch 3 renames it.
   - `tab.markedScore` READS "MELODY": the comment above it (search "The KEYS
     stay, because both are cited by name"). Consistency batch 3 renames it
     `tab.melody`.
   - `insights.fit.*` is the INSIGHTS page's measurement table, from when the
     document was shown as Fit. `lib/insights/FitTable.svelte`, which nothing
     imported, was removed in lane 123; its keys are kept and marked in place
     ("UNUSED SINCE lane 123"). `insights.fit.compass` and `insights.fit.span`
     are still read (`compass-stave.ts`, `singer-blocks.ts`). A comment above
     `insights.fit.heading` says why they kept the name; the one below it
     records the wording rulings.
   ═══════════════════════════════════════════════════════════ */

export type Language = 'en' | 'fr';

const strings: Record<string, Record<Language, string>> = {

	// ── App header ───────────────────────────────────────────
	// UNUSED SINCE lane 124 (no reader). Kept and marked in place, with its ratified French.
	'app.subtitle':                { en: 'Russian Lyric Diction',        fr: 'Diction lyrique russe' },

	// ── Dictionary status ────────────────────────────────────
	'dict.loading':                { en: 'Loading dictionary\u2026',     fr: 'Chargement du dictionnaire\u2026' },
	// RULED by Dann 2026-12-26. The loader's own message is English, and for the console.
	'dict.failed': { en: 'Ilya can’t transcribe your poem until the dictionary downloads. Please check your internet connection, then reload this page.', fr: 'Ilya ne peut pas transcrire votre poème avant d’avoir téléchargé le dictionnaire. Veuillez vérifier votre connexion à Internet, puis recharger cette page.' },
	// Lane 147, RATIFIED by Dann 2026-12-14 05:53 UTC.
	'dict.bytes':                  { en: '{done} of {total}\u00a0MB', fr: '{done}\u00a0Mo sur {total}\u00a0Mo' },
	'dict.words':                  { en: 'words',                        fr: 'mots' },
	'dict.inflections':            { en: 'inflections',                  fr: 'flexions' },

	// ── Drawer ───────────────────────────────────────────────
	// UNUSED SINCE lane 123 (the loupe's dock variant of the Corrections surface was removed; it named the dock's chevron). Kept and marked in place, with its ratified French.
	'drawer.collapse':             { en: 'Collapse controls',            fr: 'Réduire les commandes' },
	'drawer.expand':               { en: 'Expand controls',              fr: 'Ouvrir les commandes' },
	// N.108 increment 1a. THE PHONE'S PULL CARRIES TWO WORDS, one per state,
	// and it says where the press GOES rather than what it does: PAPER with
	// the drawer up, the drawer's name with the paper up. Drawn at
	// `docs/sessions/drawing-n108-pull_r2_2026-09-02.png`, ruled by Dann
	// 2026-09-02. `drawer.pull` carries the name, CONTROLS / « LES COMMANDES »
	// since lane 112 (Dann's ruling of 2026-11-18, `OPEN.md`, "THE NAME OF THE
	// CONTROL SURFACE"); it read DRAWER / « TIROIR » before.
	//
	// FRENCH IS DEFERRED, as it is for the six N.108 strings below: the
	// English stands in both slots because `t()` prints `[MISSING: key]` for an
	// absent variant, which would put that literal on the pull. « Papier » is
	// the obvious word and it is DANN'S TO RULE, not this ship's to assume.
	// RULED 2026-11-01 (consistency batch 1): the page is "the page" / « la page »,
	// lower case; the pull's CSS sets it in capitals. It read "Paper" / « Papier ».
	'drawer.paper':                { en: 'the page',                     fr: 'la page' },

	// ── The three groups (N.108 increment 1) ─────────────────
	//    FRENCH IS DEFERRED BY DANN'S RULING OF 2026-09-02, and these six
	//    entries carry the ENGLISH IN BOTH SLOTS until he rules the strings
	//    table. That is not a translation and must not be read as one: `t()`
	//    prints `[MISSING: key]` for an absent language variant, so a truly
	//    absent French key would put that literal on the band of a French
	//    session's drawer. The tree's own precedent for recording a value that
	//    is the same in both languages is the `tab.*` block below, which says
	//    so in as many words; this block says instead that the French is OWED.
	//
	//    THE SIX ARE: the three group names, the binder station's name, the
	//    Underlay station's name, and the Voice station's name. Every one is
	//    listed in the increment 1 memo with its key.
	//
	//    `group.scoreMarkup` READS "Voice" / « Voix » since N.150 (2026-09-20).
	//    The KEY stays, because `BAND_IDS.scoreMarkup` is a wire value and a
	//    gate asserts it. It once matched `tab.markedScore`; it no longer does,
	//    and Dann ratified the French « Voix » on 2026-11-23 at 22:10.
	/* THE NAMES ARE STORED IN MIXED CASE and their capitals are set in CSS (ruled 2026-12-03, design-system r1): typed capitals
	   reach a screen reader as typed. Where a name leaves the page as text, `inCapitals` (`names.ts`) sets them. */
	'group.piece':                 { en: 'Piece',                        fr: 'Pièce' },
	//    `group.text` IS DELETED in both languages, N.115 increment 3: the
	//    Text fold was its last reader, and Dann ruled the fold away
	//    2026-09-10 late.
	'group.scoreMarkup':           { en: 'Voice',                        fr: 'Voix' },
	//    `group.input` JOINS THEM, N.108-5, and it is a SEVENTH owed name.
	//    Dann named the band himself on 2026-09-07: the intake becomes its own
	//    group between Piece and Text, "named INPUT, painted sage like Text
	//    (hue names place: it is text)". Same slot treatment as the six above.
	'group.input':                 { en: 'Input',                        fr: 'Entrée' },
	//    ── A BAND'S STATE LINE, N.115, ruled with its French 2026-09-10.
	//    A closed band shows one line under it, its state; open, the content
	//    itself is the state. Piece's line, Input's line and Score markup's
	//    line are built from strings that already existed; these two are what
	//    had none. `text.state.default` ("Grayson defaults") is STRUCK in
	//    both languages, N.115 increment 2, ruled by Dann 2026-09-10 21:55:
	//    nothing at default. N.115 increment 3 moves the phrase to the
	//    Notation header and renames the key from `text.state.changed`; the
	//    text is unchanged in both languages.
	'notation.state.changed':      { en: '%s of %s changed',             fr: '%s sur %s modifiés' },
	//    Voice's own count on Score markup's state line. The NAME half of that
	//    line is `calib.anchor.named`, which already reads "Voice: {voice}" in
	//    ratified French; a second key for the same words would be two strings
	//    to keep agreeing.
	'voice.state.count':           { en: '%s of %s',                     fr: '%s sur %s' },
	//    The binder station. Its three buttons keep their own ratified
	//    `binder.*` strings; this names the station they sit in, which had no
	//    name because it was a bare row inside Source.
	'binder.heading':              { en: 'Export and import',            fr: 'Exportation et importation' },
	//    UNDERLAY is the English name Dann ruled 2026-08-18. It ships today as
	//    `shiftLyrics.title` "Shift Lyrics", which keeps its ratified French
	//    and its own call sites; this is the station name, and the two are not
	//    folded together for the reason given above.
	//
	//    UNUSED SINCE N.114 (Dann's ruling of 2026-09-07: the Underlay station
	//    leaves Score markup and the syllable line goes under the poem field,
	//    where the ruling of 2026-09-09 gives it no label at all). Kept and
	//    marked in place rather than deleted, on Dann's ruling of 2026-09-03
	//    (`upload.scanTooltip`, which was kept the same way, was removed in the closing polish lane).
	'underlay.heading':            { en: 'Underlay',                     fr: 'Placement des paroles' },
	//    VOICE, the station name from E.27 §3.3. The anchor line inside it
	//    keeps its ratified `calib.anchor.*` strings.
	'voice.heading':               { en: 'Voice',                        fr: 'Voix' },

	// ── Tab bar (N.36) ───────────────────────────────────────
	//    The labels lived in the component, so French lived in two
	//    places. Two of them were invariant by ruling, Guide and Fit (the
	//    tool's shown name until N.174); they are keyed anyway, so the invariance is recorded here as
	//    identical en/fr values rather than as an absence from the
	//    dictionary. 'tab.text' was the third until N.132.
	//    'Fit' was invariant by Dann's ruling of 13 July 2026.
	'tab.text':                    { en: 'Text',                         fr: 'Texte' },
	// Step 7, part 2 (2026-11-03): THE TAB NAME ON TEXT'S PAGES NAMES WHAT THE PAGE PRINTS. RATIFIED by Dann 2026-11-03
	// 20:21 (his 20:17 to 20:19: "they must correspond"). A POEM view with an empty POEM prints LYRICS, so it reads
	// TEXT: LYRICS (`text/text-header.ts`). With no text at all the page prints none, and the bare `tab.text` stands.
	// The no-break space before the colon is the file's French convention.
	'paper.headerPoem':            { en: 'Text: Poem',                   fr: 'Texte\u00a0: Poème' },
	'paper.headerLyrics':          { en: 'Text: Lyrics',                 fr: 'Texte\u00a0: Paroles' },
	'tab.learn':                   { en: 'Learn',                        fr: 'Leçons' },
	'tab.guide':                   { en: 'Guide',                        fr: 'Guide' },
	// N.73 S1. Studio's second document, named for the singer in the desk
	// head's pair. N.132: "Markup" and « Annotation », RATIFIED by Dann
	// 2026-09-13 with "Text" and « Texte » for 'tab.text'. They read MELODY and
	// « CHANT » since the ruling of 2026-10-31 20:07; the keys stay until
	// batch 3. The 2026-09-13 words SUPERSEDE « Partition annotée », ratified 2026-08-19 for the old
	// name "Marked score", later "Score markup": do not carry it forward.
	// The KEYS stay, because both are cited by name across the tree.
	// Fit, the tool's shown name until N.174, was invariant in French by his
	// ruling of 2026-07-13, and the document was never called Fit.
	'tab.markedScore':             { en: 'Melody',                       fr: 'Chant' },
	// N.127. Studio's third document. « Remarques », feminine, RULED by Dann 2026-12-30 00:54 UTC,
	// after Karine St-Pierre's suggestion, in place of « Aperçus » (2026-09-12).
	'tab.insights':                { en: 'Insights',                     fr: 'Remarques' },
	// The drawer's pull carries no visible word (N.73 S1 §2.7, Dann's ruling
	// of 2026-08-19: fewer text elements onscreen). The ratified word is its
	// ACCESSIBLE name instead, with aria-expanded carrying the state, so the
	// name stays put while the drawer opens and closes.
	'drawer.pull':                 { en: 'Controls',                     fr: 'Les commandes' },

	// ── Accessible names (N.62) ──────────────────────────────
	//    Four strings a sighted singer never sees and a screen reader always
	//    speaks. They sat as English literals in the markup, so a French
	//    session heard English at the drawer, the twelve table-of-contents
	//    chevrons, the tab list, and the paper. All four French values were
	//    ratified by Dann on 2026-08-23.
	//    'a11y.tocToggle' also corrects the English: `Toggle` named the
	//    control, not what it does, and the chevron's own state rides on
	//    aria-expanded.
	//    'a11y.tabs' is the same word in both languages. It is keyed
	//    anyway, the way 'tab.guide' is, so parity stays total and no
	//    slot is left for `t()` to report as missing. 'a11y.paper'
	//    follows 'tab.text' (N.154, 2026-09-25).
	//    These are spoken, never printed, so no guillemets.
	'a11y.drawer':                 { en: 'Controls',                     fr: 'Commandes' },
	'a11y.tocToggle':              { en: 'Expand or collapse',           fr: 'Développer ou réduire' },
	'a11y.tabs':                   { en: 'Navigation',                   fr: 'Navigation' },
	// RULED by Dann 2026-12-28 06:32 UTC, EN and FR: what a screen reader says for Ilya's name in the header, which opens TEXT at the top of the page.
	'a11y.home':                   { en: 'Ilya: what you can do', fr: 'Ilya\u00a0: ce que vous pouvez faire' },
	// VOICE in the bar. CONTROLS has a button named VOICE too, so a screen reader hears where this one leads. It opens with the word that is seen.
	'a11y.voice':                  { en: 'Voice: your vowels', fr: 'Voix\u00a0: vos voyelles' },
	'a11y.paper':                  { en: 'the page',                         fr: 'la page' },
	// Lane 172 (screen-reader pass; ruled by Dann 2026-12-20 18:31 UTC): what a screen reader says for the clitic arrow on a word, and the name of the Loupe's two-mode pill.
	'a11y.proclitic':              { en: 'this clitic is attached to the next word', fr: 'ce clitique est lié au mot suivant' },
	'a11y.enclitic':               { en: 'this clitic is attached to the word before', fr: 'ce clitique est lié au mot précédent' },
	'a11y.loupeModes':             { en: 'Loupe mode',                   fr: 'Mode de la loupe' },
	'a11y.stressHere':             { en: 'Stress on this syllable',      fr: 'Accent tonique sur cette syllabe' },

	// ── Input area ───────────────────────────────────────────
	// UNUSED SINCE N.108 increment 2: the one intake's placeholder is
	// `intake.placeholder`. Kept because its French is ratified and the French
	// table is not ruled.
	'input.placeholder':           { en: 'Paste Russian text here\u2026',       fr: 'Collez le texte russe ici\u2026' },
	// THE INTAKE WATERMARK (N.65), Dann's ruling 2026-08-20. The large word
	// centred inside the field, in ADDITION to the placeholder above. Keyed by
	// SURFACE like everything else in this file, so the textarea's word sits
	// with `input.*` and the drop zone's with `upload.*`, rather than in a new
	// `watermark.*` namespace that would split one field's strings across two
	// places.
	// RULED BY DANN 2026-09-07, N.111-3b: the receipt tag reads POEM, not TEXT,
	// so the intake's receipt no longer shares a name with the drawer's TEXT
	// band. SCORE is untouched. The tag is the only reader of this key since
	// the watermark was retired 2026-09-03.
	// FRENCH OWED. « texte » was ratified for the old word and cannot stand for
	// the new one; « poème » is the likely answer and Dann has not ruled it, so
	// the `fr` slot carries the English until he does.
	'input.watermark':             { en: 'poem',                         fr: 'poème' },
	// N.135 STAGE 3, RATIFIED by Dann 2026-10-16 01:18 in both languages: the
	// receipt tag of the Lyrics view, beside the Poem view's `input.watermark`.
	'input.watermarkLyrics':       { en: 'lyrics',                       fr: 'paroles' },
	'input.warning':               { en: 'characters. Large texts may be slow to process.', fr: 'caractères. Les textes longs peuvent être lents à traiter.' },
	// RENAMED 2026-09-07 BY DANN, N.108-5: the button reads "Transcribe and
	// fit", because after this ship one press does both halves. It read
	// `Transcribe` / « Transcrire » and the French was ratified; **that French
	// is superseded, not lost**, and it is written here so a translator can see
	// what it was: « Transcrire ». FRENCH IS OWED, so this key carries the
	// ENGLISH IN BOTH SLOTS, the treatment the `group.*` block above gives its
	// six owed names and for the same reason: `t()` prints `[MISSING: key]` for
	// an absent variant, and a stale « Transcrire » would name half an action.
	'input.transcribe':            { en: 'Transcribe and fit',           fr: 'Transcribe and fit' },
	'input.transcribeLoading':     { en: 'Loading dictionary\u2026',     fr: 'Chargement du dictionnaire\u2026' },
	// UNUSED SINCE N.108 increment 2: both receipts say `intake.clear`. Kept
	// for the same reason `input.placeholder` above is.
	'input.clear':                 { en: 'Clear text',                   fr: 'Effacer le texte' },
	'input.print':                 { en: 'Print',                        fr: 'Imprimer' },

	// ── Result meta ──────────────────────────────────────────
	// UNUSED SINCE N.108 increment 2: the word count moved to the intake's
	// receipt line and says `intake.words` there, because a receipt is not the
	// instrument line and "words in" needs a timing after it. Kept: ratified
	// French, and the French table is not ruled.
	'result.words':                { en: 'words in',                     fr: 'mots en' },

	// ── Metadata fields ─────────────────────────────────────
	'meta.heading':                { en: 'Metadata',                     fr: 'Métadonnées' },
	// Keys built from the field: `meta.${field}` in MetadataFields.svelte.
	'meta.title':                  { en: 'Aria or song title',            fr: 'Air ou titre de la pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'meta.composer':               { en: 'Composer',                     fr: 'Compositrice ou compositeur' },
	'meta.poet':                   { en: 'Poet or librettist',            fr: 'Poète ou librettiste' },
	'meta.opus':                   { en: 'Opera, song cycle, opus number', fr: 'Opéra, cycle de mélodies, numéro d\u2019opus' },
	'meta.transcriber':            { en: 'Transcriber name',             fr: 'Nom du transcripteur' },
	'meta.translator':             { en: 'Translator',                   fr: 'Traductrice ou traducteur' },
	'meta.transl':                 { en: 'TRANSL.',                      fr: 'TRAD.' },
	'meta.reset':                  { en: 'Reset',                        fr: 'Réinitialiser' },
	'meta.textBy':                 { en: 'Text by',                      fr: 'Texte de' },
	'meta.placeholderLine':        { en: 'Composer, opus, and poet information', fr: 'Informations sur la compositrice ou le compositeur, l\u2019opus et la ou le poète' },

	// ── Notation options (IPA display toggles) ──────────────
	// The row's name, IPA / « API » since lane 112 (Dann's ruling of 2026-11-25
	// 01:54, `OPEN.md`, "THE IPA ROW"); it read NOTATION in both languages.
	'cosmetic.heading':            { en: 'IPA',                          fr: 'API' },
	// RULED by Dann, 2026-12-25 (04:15 UTC), English and French. Lane 201: « No stress marks » read as a setting for the IPA, whose ˈ it never touches.
	'cosmetic.stressAcutes.left':  { en: 'Russian without stress shown', fr: 'Russe sans marques d’accent' }, // RULED by Dann 2026-12-28, 06:58 UTC.
	'cosmetic.stressAcutes.right': { en: 'Russian with stress diacritics (а́)', fr: 'Russe avec diacritiques d’accentuation (а́)' },
	'cosmetic.reducedVowel.left':  { en: 'Default [ʌ]',                 fr: 'Par défaut [ʌ]' },
	'cosmetic.reducedVowel.right': { en: 'Display [ə] instead',         fr: 'Afficher [ə]' },
	'cosmetic.palatalNasal.left':  { en: 'Palatal nasal [ɲ]',           fr: 'Nasale palatale [ɲ]' },
	'cosmetic.palatalNasal.right': { en: 'Palatalized nasal [nʲ]',      fr: 'Nasale palatalisée [nʲ]' },
	'cosmetic.geminates.left':     { en: 'Separate geminates [tt]',     fr: 'Géminées séparées [tt]' },
	'cosmetic.geminates.right':    { en: 'Length markers [tː]',         fr: 'Marques de durée [tː]' },
	'cosmetic.shcha.left':         { en: 'Shcha notation [ʃʲʃʲ]',      fr: 'Notation chtcha [ʃʲʃʲ]' },
	'cosmetic.shcha.right':        { en: 'Length marker [ʃʲː]',          fr: 'Marque de durée [ʃʲː]' },
	'cosmetic.reconstitution.left':  { en: 'Default reduction',            fr: 'Réduction par défaut' },
	'cosmetic.reconstitution.right': { en: 'Reconstitution',             fr: 'Reconstitution' },
	'cosmetic.openSyllabification.left':  { en: 'Default syllabification', fr: 'Syllabification par défaut' },
	'cosmetic.openSyllabification.right': { en: 'Open syllables',           fr: 'Syllabes ouvertes' },
	// The fourth line, shown at rest. RULED by Dann, 2026-12-28: the English and its sides (06:34 UTC), the French (06:37 UTC).
	'cosmetic.translations.left':  { en: 'Show poetic translation', fr: 'Afficher la traduction poétique' },
	'cosmetic.translations.right': { en: 'Hide poetic translation', fr: 'Masquer la traduction poétique' },

	// ── Legacy display keys (backward compatibility) ─────────
	'display.heading':             { en: 'Display',                      fr: 'Affichage' },
	'display.stressDiacritics.left':  { en: 'Russian without stress shown', fr: 'Russe sans marques d’accent' }, // RULED by Dann 2026-12-28, 06:58 UTC.
	'display.stressDiacritics.right': { en: 'Russian with stress diacritics (а́)', fr: 'Russe avec diacritiques d’accentuation (а́)' },

	// ── Legacy notation keys (kept for backward compatibility) ──
	'notation.reducedVowel':       { en: 'Reduced vowel',               fr: 'Voyelle réduite' },
	'notation.reducedVowel.desc':  { en: 'ʌ → ə',                       fr: 'ʌ → ə' },
	'notation.palatalNasal':       { en: 'Palatal nasal',               fr: 'Nasale palatale' },
	'notation.palatalNasal.desc':  { en: 'ɲ → nʲ',                      fr: 'ɲ → nʲ' },
	'notation.geminates':          { en: 'Geminates',                   fr: 'Géminées' },
	'notation.geminates.desc':     { en: 'Show length markers',         fr: 'Afficher les marques de durée' },
	'notation.shcha':              { en: 'Shcha notation',              fr: 'Notation chtcha' },
	'notation.shcha.desc':         { en: 'ʃʲʃʲ → ʃʲː',                 fr: 'ʃʲʃʲ → ʃʲː' },
	'notation.reconstitution':     { en: 'Reconstitution',              fr: 'Reconstitution' },
	// N.92 first slice, the correction minimum. Both sides are Dann's own,
	// adopted from the ship report's strings table on 2026-08-24, with
	// `correct.none` amended in the same ruling and transcribed verbatim.
	//
	// Vocabulary held to one term per concept, per the house rule: the thing a
	// singer selects is a NOTE, what they do to it is CORRECT, and the surface
	// is never called an editor, a tool, or a mode.
	'correct.heading':             { en: 'Correct the read',              fr: 'Corriger la lecture' },
	'correct.none':                { en: 'Choose a note to correct it.',  fr: 'Choisissez une note pour la corriger.' },
	'correct.selected':            { en: 'Selected: %s',                  fr: 'Sélectionnée\u00a0: %s' },
	'correct.stepUp':              { en: 'Up a step',                     fr: 'Un degré vers le haut' },
	'correct.stepDown':            { en: 'Down a step',                   fr: 'Un degré vers le bas' },
	'correct.octaveUp':            { en: 'Up an octave',                  fr: 'Une octave vers le haut' },
	'correct.octaveDown':          { en: 'Down an octave',                fr: 'Une octave vers le bas' },
	'correct.semitoneUp':          { en: 'Up a semitone',                 fr: 'Un demi-ton vers le haut' },
	'correct.semitoneDown':        { en: 'Down a semitone',               fr: 'Un demi-ton vers le bas' },
	'correct.prev':                { en: 'Previous note',                 fr: 'Note précédente' },
	'correct.next':                { en: 'Next note',                     fr: 'Note suivante' },
	'correct.delete':              { en: 'Remove this note',              fr: 'Supprimer cette note' },
	'correct.deselect':            { en: 'Done',                          fr: 'Terminé' },
	'correct.length':              { en: 'Length',                        fr: 'Durée' },
	// QUEUE row 62: a settled one-line field. RATIFIED by Dann 2026-10-11 05:11 (*"yes"*), on the OQLF GDT's « enregistrer » = save (« sauvegarder » = back up).
	'field.saved':                 { en: 'Saved',                         fr: 'Enregistré' },
	'correct.dot':                 { en: 'Dot',                           fr: 'Point' },
	// A6, the four singer's marks in the Length group: RATIFIED by Dann 2026-11-29 21:48 (English) and 21:51 (French, `OPEN.md`).
	// The French capital is the desk's, the row's convention applied to his words; it is shown to Dann at his next sitting.
	// Keys built from the mark: `correct.${mark}` in MarkCells.svelte.
	'correct.staccato':            { en: 'Staccato',                      fr: 'Staccato' },
	'correct.tenuto':              { en: 'Tenuto',                        fr: 'Tenuto' },
	'correct.fermata':             { en: 'Fermata',                       fr: 'Point d’orgue' },
	'correct.breath':              { en: 'Breath',                        fr: 'Respiration' },
	// N.183, QUEUE row 75: RATIFIED in both languages by Dann 2026-10-11 19:00.
	'correct.len64th':             { en: 'Sixty-fourth',                  fr: 'Quadruple croche' },
	'correct.len32nd':             { en: 'Thirty-second',                 fr: 'Triple croche' },
	'correct.len16th':             { en: 'Sixteenth',                     fr: 'Double croche' },
	'correct.len8th':              { en: 'Eighth',                        fr: 'Croche' },
	'correct.lenQuarter':          { en: 'Quarter',                       fr: 'Noire' },
	'correct.lenHalf':             { en: 'Half',                          fr: 'Blanche' },
	'correct.lenWhole':            { en: 'Whole',                         fr: 'Ronde' },
	'correct.restore':             { en: 'Undo my corrections to this note', fr: 'Annuler mes corrections sur cette note' },
	'correct.barlineAdd': { en: 'Add a barline after this note', fr: 'Ajouter une barre de mesure après cette note' },
	'correct.barlineRemove': { en: 'Remove the barline after this note', fr: 'Supprimer la barre de mesure après cette note' },
	'correct.tsChange': { en: 'Change the time signature from this bar', fr: 'Changer le chiffrage de mesure à partir de cette mesure' },
	'correct.tsBeats': { en: 'Number of beats', fr: 'Nombre de temps' },
	'correct.tsBeatType': { en: 'Beat duration', fr: 'Unité de temps' },
	'correct.tsToNext': { en: 'To the next time signature change', fr: 'Jusqu’au prochain changement de chiffrage' },
	'correct.tsToEnd': { en: 'To the end of the song', fr: 'Jusqu’à la fin de la pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'correct.tsRebar': { en: 'Rebar the notes', fr: 'Redistribuer les notes' },
	'correct.tsRebarHelp': { en: 'Moves notes across barlines to fill bars of the new time signature, tying any note that crosses one.', fr: 'Déplace les notes d’une mesure à l’autre pour remplir les mesures du nouveau chiffrage, en liant toute note qui franchit une barre de mesure.' },
	// ── The clitic seat ──
	//    Drawn by nothing: Ilya seats a clitic at ingest and says nothing about it (Dann 2026-09-04: *"I think it's
	//    unnecessary."*). Kept in place on Dann's instruction.
	'clitic.seated':               { en: '%s cannot take a note of its own, so Ilya seated it with %s and moved %s notes.', fr: '%s ne peut pas avoir de note à lui seul, alors Ilya l\u2019a placé avec %s et a déplacé %s notes.' },
	'clitic.seatedOne':            { en: '%s cannot take a note of its own, so Ilya seated it with %s and moved one note.', fr: '%s ne peut pas avoir de note à lui seul, alors Ilya l\u2019a placé avec %s et a déplacé une note.' },
	'clitic.undo':                 { en: 'Undo',                          fr: 'Annuler' },
	// N.97. A correction whose event id no longer resolves after a re-read has
	// not landed, and it must not fail silently. The DRAWER carries the count;
	// nothing is marked on the paper. Dann's own wording, approved 2026-08-24
	// and transcribed verbatim.
	'notation.orphans':            { en: '%s corrections no longer find their note', fr: '%s corrections ne retrouvent plus leur note' },
	// N.92 second slice, the accidental palette. Approved by Dann 2026-08-24.
	// `bémol` and `dièse` are ADOPTED from the intake prompt's own French
	// (`upload.ask.keySharp` and `upload.ask.keyFlat`, removed 2026-11-12); `bécarre` is
	// ADOPTED from standard musical usage and is new to the app. Nothing here
	// is coined.
	'notation.tool.flat':          { en: 'Flat',                        fr: 'Bémol' },
	'notation.tool.sharp':         { en: 'Sharp',                       fr: 'Dièse' },
	'notation.tool.natural':       { en: 'Natural',                     fr: 'Bécarre' },
	// A7 (N.190 part 2): the bracket cell. FR ADOPTED from standard musical usage, as « Bécarre » was; awaiting Dann's eye.
	'notation.tool.parens':        { en: 'Parentheses',                 fr: 'Parenthèses' },

	// ── N.92 mobile slice 2: the loupe and the dock ──────────
	// EVERY FRENCH WORD HERE AWAITS DANN'S EYE. The strings table in
	// `docs/sessions/memo-mobile-slice2_r1_2026-08-26.md` sets each one beside
	// its English and marks coined against adopted, which is the form his
	// ruling of 2026-08-26 asks for.
	//
	// ADOPTED, each from a string already shipped in this file: `tiroir`
	// (drawer.collapse at the time; it says « les commandes » since lane 112), `mesures` (upload.report.events, removed 2026-11-12), `système`
	// (upload.report.systems, removed), `sur` for "of" (footer.of), `Durée`
	// (correct.length), `Hauteur` (upload.report.pitchSubs, removed), `Altération`
	// (notePicker.accidentalAria), `Silence` (upload.report.events, removed), `Texte`
	// (station.textChanged), `degré` (correct.stepUp), `Supprimer`
	// (correct.delete), `Annuler` (correct.restore), `Point` (correct.dot),
	// and the two shift-scope clauses (shiftLyrics.*), reused verbatim.
	//
	// COINED, four: `mes.` as the abbreviation of `mesure`; `Nolet`; `Saisie`;
	// `Liaison`.
	//
	// THE DOCK HAS NO ACCESSIBLE NAME OF ITS OWN. Dann's ruling of 2026-08-26
	// settles the collision r1 of the memo raised: both containers take
	// `a11y.drawer`, which is `Controls` / `Commandes`, ratified 2026-08-23
	// under N.62 and asserted by `i18n.test.ts` against his own table. So the
	// key that briefly lived here, `loupe.dockAria` (`Drawer` / `Tiroir`), is
	// struck rather than kept beside it: one concept, one term, one key. No
	// desktop string moved. `drawer.collapse` named the drawer `tiroir` in its
	// own sentence then; since lane 112 it says « les commandes », the visible
	// name of 2026-11-18.
	// The measure tag, inside the loupe's top left. `%m` is the measure's own
	// display number from the score, not its index, so a pickup measure prints
	// what the publisher printed.
	'loupe.measureTag':            { en: 'm.\u00a0%m \u00b7 system %s of %t', fr: 'mes.\u00a0%m \u00b7 système %s sur %t' },
	// The same tag where the page's systems cannot be read. NOT ESTABLISHED
	// beats an invented system number.
	'loupe.measureTagShort':       { en: 'm.\u00a0%m',                    fr: 'mes.\u00a0%m' },
	// The Loupe's locator, second line: the taken note, its beat in the measure, and its duration (Dann 2026-09-08). These two
	// keys are the beat clause alone.
	//
	// Compound metre is in the number, not in the string: `entry.ts`'s `beatAt` counts 6/8 as two beats of a dotted quarter, so
	// `%b` is already the beat a singer would count. `%p` is the pulse inside it, and its clause appears only where the note is
	// off the beat. « temps » and « division » are ratified (Dann 2026-09-16,
	// `docs/sessions/spec-loupe-french_r1_2026-09-14.md`); « division » names what `entry.ts` counts: one pulse is
	// `1 / division` of a beat.
	'loupe.beat':                  { en: 'beat %b',                      fr: 'temps %b' },
	'loupe.beatPulse':             { en: 'beat %b, pulse %p',            fr: 'temps %b, division %p' },
	// The named Undo pill. It reads the change it will reverse, stated in the
	// direction the change happened. Absent when nothing can be undone.
	'loupe.undo':                  { en: 'Undo: %s',                     fr: 'Annuler\u00a0: %s' },
	'loupe.undo.deleted':          { en: 'note removed',                 fr: 'note supprimée' },
	'loupe.undo.dotOn':            { en: 'dot added',                    fr: 'point ajouté' },
	'loupe.undo.dotDouble':        { en: 'double dot added',             fr: 'double point ajouté' },
	'loupe.undo.dotOff':           { en: 'dot removed',                  fr: 'point retiré' },
	// A6: DESK DRAFTS, NOT RULED, English and French (`score/singer-marks-strings.test.ts`, its DRAFT table).
	'loupe.undo.staccatoOn':       { en: 'staccato added',               fr: 'staccato ajouté' },
	'loupe.undo.staccatoOff':      { en: 'staccato removed',             fr: 'staccato retiré' },
	'loupe.undo.tenutoOn':         { en: 'tenuto added',                 fr: 'tenuto ajouté' },
	'loupe.undo.tenutoOff':        { en: 'tenuto removed',               fr: 'tenuto retiré' },
	'loupe.undo.fermataOn':        { en: 'fermata added',                fr: 'point d’orgue ajouté' },
	'loupe.undo.fermataOff':       { en: 'fermata removed',              fr: 'point d’orgue retiré' },
	'loupe.undo.breathOn':         { en: 'breath added',                 fr: 'respiration ajoutée' },
	'loupe.undo.breathOff':        { en: 'breath removed',               fr: 'respiration retirée' },
	'loupe.undo.lyrics':           { en: 'syllables shifted',            fr: 'syllabes décalées' },
	'loupe.undo.restored':         { en: 'corrections cleared',          fr: 'corrections effacées' },
	// N.111-3b. The Redo pill's frame, and the one action name the two pills
	// share. RULED by Dann 2026-09-14 (`docs/sessions/spec-loupe-french_r1_2026-09-14.md`):
	// « Refaire » moves here from Restore, hard space before the colon adopted
	// from `loupe.undo` above. « syllabe placée » is ratified, not coined:
	// « placées » is in use at `intake.placed:625`, and « placement » is
	// ratified across `upload.*`, `binder.*` and `replace.*`.
	'loupe.redo':                  { en: 'Redo: %s',                     fr: 'Refaire : %s' },
	'loupe.undo.placed':           { en: 'syllable placed',              fr: 'syllabe placée' },
	// N.179 (QUEUE row 14), RULED by Dann 2026-10-01 02:42 and 02:43, French
	// RATIFIED 02:44 ("ratified"), adopted from the `loupe.lyric.*` and
	// `loupe.undo.*` families. The brief types the apostrophe straight; the tree
	// sets it typographic, as `loupe.lyric.toEnd` does.
	// `loupe.undo.cleared` and `loupe.place.clear` made plural in lane 133, RULED by Dann 2026-12-10 04:03 UTC (« placements retirés », « Retirer les placements »).
	'loupe.place.clear':           { en: 'Clear placements',             fr: 'Retirer les placements' },
	// Keys built from the scope: `loupe.place.scope.${scope}` in LoupePlacementRow.svelte.
	'loupe.place.scope.measure':   { en: 'this measure',                 fr: 'cette mesure' },
	'loupe.place.scope.toEnd':     { en: 'to the end',                   fr: 'jusqu\u2019à la fin' },
	'loupe.place.scope.all':       { en: 'the whole piece',              fr: 'toute la pièce' },
	'loupe.place.fromHere':        { en: 'Place from here',              fr: 'Placer à partir d\u2019ici' },
	'loupe.undo.cleared':          { en: 'placements cleared',           fr: 'placements retirés' },
	'loupe.undo.placedFromHere':   { en: 'syllables placed from here',   fr: 'syllabes placées à partir d\u2019ici' },
	// N.194 (QUEUE row 152), the Loupe's break button. The pill's labels RULED by Dann 2026-10-21 13:42 and the
	// undo sentences RATIFIED 20:30 ("yes"); « frontière » is the ratified Guide paragraph's term, « placée » is
	// adopted from `loupe.undo.placed`, « retirée » from `loupe.undo.cleared`. The reason under an off pill RULED
	// 2026-10-26 14:56 and RATIFIED 14:57 ("yes"). Pinned in `approval/ratified-lines.test.ts`.
	'loupe.place.breakAfter':      { en: 'Break after this word',        fr: 'Frontière après ce mot' },
	'loupe.place.breakRemove':     { en: 'Remove break',                 fr: 'Retirer la frontière' },
	'loupe.place.breakImplied':    { en: 'A break is already implied here.', fr: 'Une frontière est déjà implicite ici.' },
	'loupe.undo.breakPlaced':      { en: 'break placed',                 fr: 'frontière placée' },
	'loupe.undo.breakRemoved':     { en: 'break removed',                fr: 'frontière retirée' },
	// N.113. The pill reads what the press will take back, so the pair names
	// the two directions rather than the control. RULED by Dann 2026-09-14:
	// « défini » adopted from `loupe.undo.tuplet` below (« nolet défini »),
	// « effacé » adopted from `loupe.undo.restored` above (« corrections
	// effacées »), both joining the `loupe.undo.*` family's own shape, noun
	// plus agreeing past participle, no article.
	'loupe.undo.melisma':          { en: 'melisma set',                  fr: 'mélisme défini' },
	'loupe.undo.melismaOff':       { en: 'melisma cleared',              fr: 'mélisme effacé' },
	// The four stations, in the ruled order. Durations lead.
	'loupe.station.duration':      { en: 'Duration',                     fr: 'Durée' },
	'loupe.station.pitch':         { en: 'Pitch',                        fr: 'Hauteur' },
	'loupe.station.accidental':    { en: 'Accidental \u00b7 entry',       fr: 'Altération \u00b7 saisie' },
	'loupe.station.lyric':         { en: 'Underlay',                        fr: 'Placement des paroles' },
	// N.147, RULED BY DANN 2026-09-17. The loupe's own SYLLABLES disclosure,
	// under the notes: sentence case in the string, capitals by the tag
	// style's own CSS (`.loupe-syl-label` in `Loupe.svelte`). The same key
	// names the disclosure button's aria-label, so nothing else is coined.
	'loupe.syllables':             { en: 'Syllables',                    fr: 'Syllabes' },
	/* Item 4, the loupe's zoom. English "Zoom out" and "Zoom in"; French ratified on 2026-09-30 at 11:17, drafted on 2026-09-28. */
	'loupe.zoomOut':               { en: 'Zoom out',                     fr: 'Zoom arrière' }, // RULED by Dann 2026-12-28, 06:58 UTC.
	'loupe.zoomIn':                { en: 'Zoom in',                      fr: 'Zoom avant' }, // RULED by Dann 2026-12-28, 06:58 UTC.
	// Row 164, the header. The title is a place, so it is stored in capitals
	// (`interface-text.md` §3). The French is Dann's, ratified 2026-11-02 00:10.
	'loupe.title':                 { en: 'Loupe',                        fr: 'Loupe' },
	'loupe.close':                 { en: 'Close',                        fr: 'Fermer' },
	// A phone's header is a button that says where the Loupe will go. Said aloud, so ordinary case.
	'loupe.moveTop':               { en: 'Move the Loupe to the top',    fr: 'Placer la loupe en haut' },
	'loupe.moveBottom':            { en: 'Move the Loupe to the bottom', fr: 'Placer la loupe en bas' },
	// Cells the singer can see and cannot use this slice. Slice 3 takes all
	// three, and none of them carries behaviour here.
	'loupe.tuplet':                { en: 'Tuplet',                       fr: 'Nolet' },
	'loupe.rest':                  { en: 'Rest',                         fr: 'Silence' },
	/* ── N.187: grace notes in Corrections (cloud-lane-50). ratified on 2026-11-12 at 12:54 by Dann, English and French. One contiguous block. ── */
	'loupe.grace':                 { en: 'Grace note',                   fr: 'Petite note' },
	'correct.graceAdd':            { en: 'Add a grace note before the note that follows', fr: 'Ajouter une petite note avant la note qui suit' },
	'correct.graceMake':           { en: 'Make this a grace note',       fr: 'Transformer cette note en petite note' },
	'correct.graceFull':           { en: 'Make this a full note again',  fr: 'Redonner à cette note sa pleine valeur' },
	'loupe.graceSlash':            { en: 'Slash',                        fr: 'Barre oblique' },
	'correct.graceSlash':          { en: 'Add or remove the slash on this grace note', fr: 'Ajouter ou retirer la barre oblique de cette petite note' },
	'loupe.undo.graceAdded':       { en: 'grace note added',             fr: 'petite note ajoutée' },
	'loupe.undo.grace':            { en: 'grace note changed',           fr: 'petite note modifiée' },
	'loupe.undo.graceSlash':       { en: 'slash changed',                fr: 'barre oblique modifiée' },
	/* ── N.192: the key signature card in Corrections. ratified on 2026-11-12 at 12:54 by Dann, as the block above. ── */
	'loupe.keySignature':          { en: 'Key signature',                fr: 'Armure' },
	'correct.keyChange':           { en: 'Change the key from this bar', fr: 'Changer l’armure à partir de cette mesure' },
	'correct.keyToNext':           { en: 'To the next key change',       fr: 'Jusqu’au prochain changement d’armure' },
	'correct.keyToEnd':            { en: 'To the end of the song',       fr: 'Jusqu’à la fin de la pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'correct.keyFollow':           { en: 'The notes follow the new key', fr: 'Les notes suivent la nouvelle armure' },
	'correct.keyFollowHelp':       { en: 'A note with no accidental of its own takes the new key’s sharp or flat. Turn this off to keep every pitch as it is.', fr: 'Une note sans altération propre prend le dièse ou le bémol de la nouvelle armure. Désactivez cette option pour garder chaque hauteur telle quelle.' },
	// The fifteen signatures' labels, the wording the upload question used (ratified before; its keys were removed 2026-11-12 as dead, so the card has its own).
	'correct.keyNone':             { en: 'No sharps or flats',           fr: 'Aucune altération' },
	'correct.keySharp':            { en: '1 sharp',                      fr: '1 dièse' },
	'correct.keySharps':           { en: '%s sharps',                    fr: '%s dièses' },
	'correct.keyFlat':             { en: '1 flat',                       fr: '1 bémol' },
	'correct.keyFlats':            { en: '%s flats',                     fr: '%s bémols' },
	'correct.keyRemove':           { en: 'Remove this key change',       fr: 'Supprimer ce changement d’armure' },
	'loupe.undo.keyChanged':       { en: 'key changed',                  fr: 'armure modifiée' },
	'loupe.undo.keyRemoved':       { en: 'key change removed',           fr: 'changement d’armure supprimé' },
	// ROW 133, ratified by Dann 2026-10-19 23:41 (`docs/sessions/ratified-loupe-dot-words_2026-10-19.md`):
	// the loupe and a tempo chip name a dotted value in words, and a French rest by its own name.
	// Whole phrases, not words assembled by grammar, so the French agreement stays as ratified.
	// Keys built from the length and its dots, here and in `loupe.restValue`: value-name.ts.
	'loupe.value.whole.1':         { en: 'Dotted whole',          fr: 'Ronde pointée' },
	'loupe.value.whole.2':         { en: 'Double-dotted whole',   fr: 'Ronde doublement pointée' },
	'loupe.value.half.1':          { en: 'Dotted half',           fr: 'Blanche pointée' },
	'loupe.value.half.2':          { en: 'Double-dotted half',    fr: 'Blanche doublement pointée' },
	'loupe.value.quarter.1':       { en: 'Dotted quarter',        fr: 'Noire pointée' },
	'loupe.value.quarter.2':       { en: 'Double-dotted quarter', fr: 'Noire doublement pointée' },
	'loupe.value.eighth.1':        { en: 'Dotted eighth',         fr: 'Croche pointée' },
	'loupe.value.eighth.2':        { en: 'Double-dotted eighth',  fr: 'Croche doublement pointée' },
	'loupe.value.16th.1':          { en: 'Dotted sixteenth',      fr: 'Double croche pointée' },
	'loupe.value.16th.2':          { en: 'Double-dotted sixteenth', fr: 'Double croche doublement pointée' },
	'loupe.value.32nd.1':          { en: 'Dotted thirty-second',  fr: 'Triple croche pointée' },
	'loupe.value.32nd.2':          { en: 'Double-dotted thirty-second', fr: 'Triple croche doublement pointée' },
	'loupe.value.64th.1':          { en: 'Dotted sixty-fourth',   fr: 'Quadruple croche pointée' },
	'loupe.value.64th.2':          { en: 'Double-dotted sixty-fourth', fr: 'Quadruple croche doublement pointée' },
	'loupe.restValue.whole.0':     { en: 'Rest · Whole',          fr: 'Pause' },
	'loupe.restValue.whole.1':     { en: 'Rest · Dotted whole',   fr: 'Pause pointée' },
	'loupe.restValue.whole.2':     { en: 'Rest · Double-dotted whole', fr: 'Pause doublement pointée' },
	'loupe.restValue.half.0':      { en: 'Rest · Half',           fr: 'Demi-pause' },
	'loupe.restValue.half.1':      { en: 'Rest · Dotted half',    fr: 'Demi-pause pointée' },
	'loupe.restValue.half.2':      { en: 'Rest · Double-dotted half', fr: 'Demi-pause doublement pointée' },
	'loupe.restValue.quarter.0':   { en: 'Rest · Quarter',        fr: 'Soupir' },
	'loupe.restValue.quarter.1':   { en: 'Rest · Dotted quarter', fr: 'Soupir pointé' },
	'loupe.restValue.quarter.2':   { en: 'Rest · Double-dotted quarter', fr: 'Soupir doublement pointé' },
	'loupe.restValue.eighth.0':    { en: 'Rest · Eighth',         fr: 'Demi-soupir' },
	'loupe.restValue.eighth.1':    { en: 'Rest · Dotted eighth',  fr: 'Demi-soupir pointé' },
	'loupe.restValue.eighth.2':    { en: 'Rest · Double-dotted eighth', fr: 'Demi-soupir doublement pointé' },
	'loupe.restValue.16th.0':      { en: 'Rest · Sixteenth',      fr: 'Quart de soupir' },
	'loupe.restValue.16th.1':      { en: 'Rest · Dotted sixteenth', fr: 'Quart de soupir pointé' },
	'loupe.restValue.16th.2':      { en: 'Rest · Double-dotted sixteenth', fr: 'Quart de soupir doublement pointé' },
	'loupe.restValue.32nd.0':      { en: 'Rest · Thirty-second',  fr: 'Huitième de soupir' },
	'loupe.restValue.32nd.1':      { en: 'Rest · Dotted thirty-second', fr: 'Huitième de soupir pointé' },
	'loupe.restValue.32nd.2':      { en: 'Rest · Double-dotted thirty-second', fr: 'Huitième de soupir doublement pointé' },
	'loupe.restValue.64th.0':      { en: 'Rest · Sixty-fourth',   fr: 'Seizième de soupir' },
	'loupe.restValue.64th.1':      { en: 'Rest · Dotted sixty-fourth', fr: 'Seizième de soupir pointé' },
	'loupe.restValue.64th.2':      { en: 'Rest · Double-dotted sixty-fourth', fr: 'Seizième de soupir doublement pointé' },
	'loupe.tie':                   { en: 'Tie',                          fr: 'Liaison' },
	// QUEUE row 138, ratified by Dann 2026-11-09 (21:35, 21:44, 22:08, 22:09): the barline and time signature verbs. « Barre de mesure » is coined (22:09).
	'loupe.barline': { en: 'Barline', fr: 'Barre de mesure' },
	'loupe.timeSignature': { en: 'Time signature', fr: 'Chiffrage de mesure' },
	'loupe.divideOffer': { en: 'This bar holds %k bars of %m.', fr: 'Cette mesure contient %k mesures à %m.' },
	'loupe.divideOfferOpening': { en: 'This bar holds a pickup and %k bars of %m.', fr: 'Cette mesure contient une anacrouse et %k mesures à %m.' },
	'loupe.divideOfferClosing': { en: 'This bar holds %k bars of %m and a short final bar.', fr: 'Cette mesure contient %k mesures à %m et une mesure finale incomplète.' },
	'loupe.divide': { en: 'Divide it by the time signature', fr: 'La diviser selon le chiffrage de mesure' },
	// The visible word on the delete cell. `correct.delete` stays its
	// accessible name, so a screen reader still hears which note goes.
	'loupe.delete':                { en: 'Delete',                       fr: 'Supprimer' },
	// The pitch cells' visible words, with the direction carried by a triangle
	// beside them. `correct.stepUp` and its five neighbours stay the
	// accessible names, so nothing a screen reader hears is abbreviated.
	// `loupe.pitch.semitone`, N.92, RULED BY DANN 2026-09-17: the PITCH
	// station's grid of six reads column by distance (semitone, step,
	// octave) and row by direction, so this key takes the column's own
	// place, before `step`. Not "tone", because the middle cell moves the
	// notehead by a diatonic step, which is a semitone or a whole tone
	// depending on the key (`correction.ts`), and "tone" would name a
	// distance it does not always give.
	'loupe.pitch.semitone':        { en: 'semitone',                     fr: 'demi-ton' },
	'loupe.pitch.step':            { en: 'step',                         fr: 'degré' },
	'loupe.pitch.octave':          { en: 'octave',                       fr: 'octave' },
	// The lyric verbs, named for what they touch rather than for Finale's
	// scope. The clause after the comma is `shiftLyrics.toEndOfLyric` and
	// `shiftLyrics.toNextOpenNote` verbatim.
	// N.113, the melisma. THREE NEW ENGLISH STRINGS, and the row label is the
	// fourth; `loupe.lyric.toEnd` and `loupe.lyric.toNextOpen` below were
	// translated earlier and are not FRENCH OWED. **RULED by Dann 2026-09-14
	// (`docs/sessions/spec-loupe-french_r1_2026-09-14.md`): « Mélisme »**,
	// against « vocalise », which the desk ruled out before he chose because it
	// collides with the exercise sense in a voice application. It is masculine,
	// so its participles above take no final e.
	'loupe.melisma':               { en: 'Melisma',                      fr: 'Mélisme' },
	// The row label, in the shape its two neighbours already take: what the
	// verb touches, then what it does to it. **RULED by Dann's choice of
	// option A, 2026-09-14**: a sentence rather than the term, so it does not
	// use « Mélisme ». « prolonge » is COINED for this file; « soutient » was
	// the alternative and was not taken.
	'loupe.lyric.melisma':         { en: 'This note sustains the syllable', fr: 'Cette note prolonge la syllabe' },
	'loupe.lyric.toEnd':           { en: 'Syllables, to the end of the lyric', fr: 'Les syllabes, jusqu\u2019à la fin du texte' },
	'loupe.lyric.toNextOpen':      { en: 'Syllables, to the next open note',   fr: 'Les syllabes, jusqu\u2019à la prochaine note libre' },

	// ── N.92 mobile slice 3: the entry grammar ───────────────
	// EVERY FRENCH WORD HERE AWAITS DANN'S EYE. The table in
	// `docs/sessions/memo-mobile-slice3_r1_2026-08-26.md` sets each one beside
	// its English and marks coined against adopted.
	//
	// ADOPTED, from strings already in this file: `mesure` and `entrée` follow
	// `mes.` and the entry station's « Saisie » from slice 2; `Silence`
	// (upload.report.events, removed 2026-11-12); `Liaison` and `Nolet` (both ratified by Dann
	// 2026-08-26 with the slice 2 table); `Annuler` (correct.restore);
	// `Hauteur` (upload.report.pitchSubs, removed); `note` and `syllabe` throughout.
	//
	// COINED, two: « dans l'espace de » for the tuplet definition's ratio
	// clause, and « prend la hauteur de » for the arrival label.
	//
	// THE GAP SENTENCE DROPS ITS NOUN, ruled by Dann 2026-08-26, striking the
	// « intervalle » this file briefly carried. The sentence names no object
	// because it does not need one: it says where the bar is and what happens
	// next, and a word for the place between two entries was a term the singer
	// would have had to learn in order to read a sentence that already told
	// them everything. The English is reshaped to match, so the two languages
	// say the same thing in the same shape.
	'loupe.gap':                   { en: 'after %s \u00b7 the next duration enters here', fr: 'après %s \u00b7 la prochaine durée s\u2019inscrit ici' },
	// The head of the part has no entry to be after, so it says where rather
	// than after what. NOT the same sentence with an empty slot: a sentence with
	// a hole in it is worse than a shorter one that is true.
	'loupe.gapHead':               { en: 'before the first entry \u00b7 the next duration enters here', fr: 'avant la première entrée \u00b7 la prochaine durée s\u2019inscrit ici' },
	// The PITCH station's label in a gap, which turns the arrival rule into
	// recognition instead of recall by saying it before the note exists.
	'loupe.station.pitchTakes':    { en: 'Pitch \u00b7 takes the pitch of %s', fr: 'Hauteur \u00b7 prend la hauteur de %s' },
	'loupe.station.pitchMiddle':   { en: 'Pitch \u00b7 arrives on the middle line', fr: 'Hauteur \u00b7 arrive sur la ligne médiane' },
	// The LYRIC station's label in a gap. The schematic's ruling: the label
	// states the condition as an instruction and the greying agrees with the
	// words rather than carrying the meaning alone.
	'loupe.station.lyricTake':     { en: 'Underlay \u00b7 take a note to shift its syllable', fr: 'Placement des paroles \u00b7 prenez une note pour décaler sa syllabe' },
	// The Nolet definition row, read left to right as the sentence it is:
	// `3 of [value] in the space of 2 of [value]`.
	'loupe.nolet.of':              { en: 'of',                            fr: 'de' },
	'loupe.nolet.inSpaceOf':       { en: 'in the space of',               fr: 'dans l\u2019espace de' },
	'loupe.nolet.back':            { en: 'Back to durations',             fr: 'Retour aux durées' },
	'loupe.nolet.more':            { en: 'One more',                      fr: 'Un de plus' },
	'loupe.nolet.fewer':           { en: 'One fewer',                     fr: 'Un de moins' },
	'loupe.nolet.step':            { en: 'Next value',                    fr: 'Valeur suivante' },
	// The Undo sentences for the four operations this slice adds.
	'loupe.undo.entered':          { en: 'entry added',                   fr: 'entrée ajoutée' },
	'loupe.undo.rest':             { en: 'rest changed',                  fr: 'silence modifié' },
	'loupe.undo.tie':              { en: 'tie changed',                   fr: 'liaison modifiée' },
	'loupe.undo.barlineAdded': { en: 'barline added', fr: 'barre de mesure ajoutée' },
	'loupe.undo.barlineRemoved': { en: 'barline removed', fr: 'barre de mesure retirée' },
	'loupe.undo.timeSignature': { en: 'time signature changed', fr: 'chiffrage de mesure modifié' },
	'loupe.undo.divided': { en: 'bar divided', fr: 'mesure divisée' },
	'loupe.undo.tuplet':           { en: 'tuplet defined',                fr: 'nolet défini' },
	// The visible word on the restore cell. `correct.restore` stays its
	// accessible name, so a screen reader still hears the whole sentence,
	// "Undo my corrections to this note", which is too long for a 44 px cell.
	// « Rétablir » is ADOPTED from `meta.revertToScore`, which already says
	// « Rétablir l'en-tête de la partition ». Nothing is coined.
	// The readout's word for two dots. `double` is ADOPTED from
	// `correct.len16th`, which is « Double croche », and `point` from
	// `correct.dot`. Nothing is coined.
	'loupe.doubleDot':             { en: 'Double dot',                    fr: 'Double point' },
	'loupe.restore':               { en: 'Restore',                       fr: 'Rétablir' },
	// ROW 181 step 5, RATIFIED by Dann 2026-11-04 14:33 and 14:34 (`docs/sessions/strings-row181_r1_2026-11-04.md`, items 6 to 8). The ratified examples carry the digit 6; {n} stands for it.
	'lyrics.receipt.fromPoem':     { en: '{n} syllables filled from your poem', fr: '{n} syllabes complétées à partir de votre poème' },
	'lyrics.receipt.fromPoemOne':  { en: '1 syllable filled from your poem', fr: '1 syllabe complétée à partir de votre poème' },
	// ROW 181 step 6, RATIFIED by Dann 2026-11-04 14:33 and 14:34 (`docs/sessions/strings-row181_r1_2026-11-04.md`, items 1 to 5; 9 and 10 are the two banner keys above, revised). %m, %s, %t as `loupe.measureTag`; {bar} stands for the example's 14.
	'loupe.measureTagCheck':       { en: 'm.\u00a0%m \u00b7 to check, %s of %t', fr: 'mes.\u00a0%m \u00b7 à vérifier, %s sur %t' },
	// RETIRED by Dann 2026-12-01 19:06: `loupe.checkPrev` and `loupe.checkNext` (“Previous bar to check” / « Mesure précédente à vérifier », “Next bar to check” / « Mesure suivante à vérifier »), ratified 2026-11-04 and read by no component. The arrows walk every bar, so “to check” was false of what Ilya does. `loupe.stepPrev` and `loupe.stepNext` stand alone. Their four pins left `loupe-print.svelte.test.ts` in the same pass.
	'loupe.fillFromPoem':          { en: 'Fill from the poem',            fr: 'Compléter à partir du poème' },
	// LANE A step 4. RATIFIED by Dann 2026-12-01 19:06. English is the desk's. French is built from this file's own « Ilya n’a pas pu … » (`upload.err.imageHeic`, `upload.err.pictureUnclear`) and « mesure », which came from `loupe.checkPrev`, ratified 2026-11-04 and retired 2026-12-01 19:06.
	// RATIFIED by Dann 2026-12-01 19:06. The open choices are closed: « situer » kept over « placer », because Ilya locates the bar in the scan rather than putting it anywhere; and neither « sur la page » nor « sur la partition », because his ruling of 2026-11-30 20:45 makes the scan “the print” and « l’imprimé », which also changed the ENGLISH from “on the page”. `loupe.recentre` is the title of the bar line when it is the way back.
	'loupe.printUnplaced':         { en: 'Ilya could not place this bar on the print.', fr: 'Ilya n’a pas pu situer cette mesure sur l’imprimé.' },
	'loupe.recentre':              { en: 'Put the print back on this bar', fr: 'Ramener l’imprimé sur cette mesure' },
	// LANE A step 8. RATIFIED by Dann 2026-12-01 19:06. English is the desk's. French is built from the retired `loupe.checkPrev` and `loupe.checkNext`
	// (ratified 2026-11-04) with « à vérifier » removed: « Mesure précédente », « Mesure suivante ». Nothing here is coined. The old pair retired in the
	// same ruling, because the arrows walk every bar and « à vérifier » named something Ilya no longer does.
	'loupe.stepPrev':              { en: 'Previous bar', fr: 'Mesure précédente' },
	'loupe.stepNext':              { en: 'Next bar', fr: 'Mesure suivante' },
	// LANE A step 6. RATIFIED by Dann 2026-12-01 19:06, as built: the desk took the do-nothing option, since the control resizes an opening rather than a border (« fenêtre ») and changes a size rather than tuning toward a target (« Redimensionner »). English is the desk's. French is built from this file's own words: « Redimensionner » is not in the file, and
	// « fenêtre » and « imprimé » are not a ratified pair for this control. OPEN CHOICES, his: « fenêtre » or « cadre »; « Redimensionner » or « Ajuster ». « hauteur » is
	// deliberately avoided: in this file it is the word for PITCH (`loupe.station.pitchTakes`). No glossary file was found in the tree to cite.
	'loupe.apertureResize':        { en: 'Resize the print window', fr: 'Redimensionner la fenêtre de l’imprimé' },
	// APPLIANCE LANE step 5. RATIFIED EN AND FR by Dann 2026-12-01 18:47 (`OPEN.md`, THE PRINT ZOOM PAIR). The English changed from "the page" to "the print"
	// under his ruling of 2026-11-30 20:45 (the singer's scan is "the print"; "the page" is Ilya's own document alone), applied as a DESK DEFAULT, and the pin
	// moved with it at `apps/web/e2e/loupe-appliance.test.ts`. « Éloigner » and « Rapprocher » are the desk's, coined for this pair; « l'imprimé » is adopted.
	// They name the strip's own zoom pair. The foot pair (`loupe.zoomOut`, `loupe.zoomIn`) no longer zooms the engraving, by his ruling of 2026-12-01 18:54 (`OPEN.md`, THE ENGRAVING'S ZOOM RETIRES); it stays only where `isPhone` is true and there is a scan, and drives the print there.
	'loupe.printZoomOut':          { en: 'Show more of the print', fr: 'Éloigner l’imprimé' },
	'loupe.printZoomIn':           { en: 'Show the print closer', fr: 'Rapprocher l’imprimé' },
	'loupe.printAlt':              { en: 'Bar {bar} as printed in your score', fr: 'La mesure {bar} telle qu’imprimée dans votre partition' },
	'lyrics.filled.note':          { en: 'Filled from your poem. Your score’s print read “{scan}”.', fr: 'Complété à partir de votre poème. Votre partition portait «\u00a0{scan}\u00a0».' },
	// THE ONE HEADER, ruled by Dann 2026-08-27: DURATION, PITCH and
	// ACCIDENTAL · ENTRY consolidate under it and LYRIC rides inside as a
	// labelled row. Both words are adopted, and they are the same word: the app
	// already says `corrections` in `notation.orphans`, in both languages.
	'loupe.station.corrections':   { en: 'Corrections',                   fr: 'Corrections' },
	// THE MEASURE TAG'S ARITHMETIC, ruled by Dann 2026-08-26. An overfull or
	// short bar is not blocked and not re-timed, and the page stays silent; the
	// tag says what the measure holds against what its signature asks for, and
	// says it ONLY where the two disagree. `sur` is adopted from `footer.of`,
	// which is already how this app says "of" between two numbers in French.
	'loupe.measureTagFill':        { en: 'm.\u00a0%m \u00b7 %a of %e',    fr: 'mes.\u00a0%m \u00b7 %a sur %e' },
	// BOTH CLAUSES, ruled by Dann 2026-08-26 amending his own ruling of the
	// same day: where the arithmetic fires the tag says the system AND the
	// count, so the singer keeps their place on the page while being told the
	// bar disagrees with itself. `loupe.measureTagFill` above stays as the
	// short form for a page whose systems cannot be read, which is the same
	// relationship `loupe.measureTagShort` has to `loupe.measureTag`.
	'loupe.measureTagBoth':        { en: 'm.\u00a0%m \u00b7 system %s of %t \u00b7 %a of %e', fr: 'mes.\u00a0%m \u00b7 système %s sur %t \u00b7 %a sur %e' },
	// N.92, RULED BY DANN 2026-09-17: the tag above keeps its numbers and gains
	// one word for which way the measure disagrees, joined with a comma and a
	// space. Nothing joins where `measureFill` returns null, because a measure
	// that adds up already says nothing. Not an error: over is a sextuplet
	// still under construction, and Ilya waits.
	'loupe.fill.short':            { en: 'short',                         fr: 'incomplète' },
	'loupe.fill.over':             { en: 'over',                          fr: 'trop pleine' },

	'notation.reconstitution.desc': { en: 'Show reconstitution',        fr: 'Afficher la reconstitution' },
	'display.stressDiacritics':    { en: 'Stress diacritics',            fr: 'Diacritiques d\u2019accent' },
	'display.stressDiacritics.desc': { en: 'Show acute accent on Cyrillic', fr: 'Afficher l\u2019accent aigu sur le cyrillique' },

	// ── Inspector panel ──────────────────────────────────────
	'inspector.back':              { en: '\u2190 Back',                  fr: '\u2190 Retour' },
	'inspector.stress':            { en: 'Stress',                       fr: 'Accent tonique' },
	'inspector.syllable':          { en: 'Syllable',                     fr: 'Syllabe' },
	'inspector.clitic':            { en: 'Clitic (unstressed)',          fr: 'Clitique (atone)' },
	'inspector.cliticArrow.enclitic':       { en: 'Enclitic arrow',               fr: 'Flèche enclitique' },
	'inspector.cliticArrow.proclitic':      { en: 'Proclitic arrow',              fr: 'Flèche proclitique' },
	'inspector.cliticArrow.encliticLabel':  { en: 'Enclitic',                     fr: 'Enclitique' },
	'inspector.cliticArrow.procliticLabel': { en: 'Proclitic',                    fr: 'Proclitique' },
	// Lane 178: the line under a clitic's empty stress circle. RULED BY DANN 2026-12-21 after his VoiceOver walk.
	'inspector.cliticNote.proclitic': { en: 'This word is usually unstressed and attaches to the next word.', fr: 'Ce mot est généralement atone et se lie au mot suivant.' },
	'inspector.cliticNote.enclitic':  { en: 'This word is usually unstressed and attaches to the previous word.', fr: 'Ce mot est généralement atone et se lie au mot précédent.' },
	'inspector.cliticArrow.encliticBlurb': { en: 'This word is an enclitic: it has no stress of its own and attaches phonologically to the preceding word. Its vowels reduce relative to the host word\u2019s stress position. On the page, an arrow (←) shows in place of IPA, and the clitic\u2019s phonetic material appears fused into the host word\u2019s IPA.', fr: 'Ce mot est un enclitique\u00a0: il n\u2019a pas d\u2019accent propre et s\u2019attache phonologiquement au mot précédent. Ses voyelles se réduisent en fonction de la position de l\u2019accent du mot hôte. Sur la page, une flèche (←) remplace l\u2019API, et le matériel phonétique du clitique apparaît fusionné dans l\u2019API du mot hôte.' },
	'inspector.cliticArrow.procliticBlurb': { en: 'This word is a proclitic: it has no stress of its own and attaches phonologically to the following word. Its vowels reduce relative to the host word\u2019s stress position. On the page, an arrow (→) shows in place of IPA, and the clitic\u2019s phonetic material appears fused into the host word\u2019s IPA.', fr: 'Ce mot est un proclitique\u00a0: il n\u2019a pas d\u2019accent propre et s\u2019attache phonologiquement au mot suivant. Ses voyelles se réduisent en fonction de la position de l\u2019accent du mot hôte. Sur la page, une flèche (→) remplace l\u2019API, et le matériel phonétique du clitique apparaît fusionné dans l\u2019API du mot hôte.' },
	'inspector.verifyNote':       { en: '*Ilya* can\u2019t tell which syllable carries the stress. Please look the word up in a dictionary, ask your coach, or examine where the composer has set the stress rhythmically, then tap the circle under that syllable.', fr: '*Ilya* ne peut pas déterminer quelle syllabe porte l\u2019accent tonique. Veuillez chercher le mot dans un dictionnaire, consulter votre coach ou examiner où la partition place l\u2019accent rythmique, puis toucher le cercle sous cette syllabe.' },
	'inspector.unknownStress':     { en: 'Unknown stress \u00b7 verify manually', fr: 'Accent inconnu \u00b7 vérifier manuellement' },
	'inspector.provenance':         { en: 'Provenance',                   fr: 'Provenance' },
	'inspector.ribbon':            { en: 'Character breakdown',          fr: 'Décomposition par caractère' },
	'inspector.blurbs':            { en: 'Phonological notes',           fr: 'Notes phonologiques' },
	// Ruled 2026-12-17: a letter with no sound of its own shows a muted en dash in its cell (∅ read as the vowel [ø]); tapped, it reads this.
	'inspector.promotedFromClitic': { en: 'This word was originally identified as an unstressed clitic. Independent stress has been assigned, and the word now receives its own phonological treatment.', fr: 'Ce mot a été identifié comme un clitique atone. Un accent indépendant lui a été attribué, et il reçoit désormais son propre traitement phonologique.' },
	'inspector.noSound':           { en: 'no sound of its own', fr: 'aucun son propre' },
	'inspector.noBlurb':           { en: 'No phonological note for this character.', fr: 'Aucune note phonologique pour ce caractère.' },
	'inspector.notationDefault': { en: 'Notation: default (Grayson)', fr: 'Notation\u00a0: par défaut (Grayson)' },
	'inspector.glossMissing':      { en: 'No translation available for this form.',                              fr: 'Aucune traduction française disponible pour cette forme.' },

	// ── Dictionary panel (Inspector expansion) ───────────────
	'inspector.dictionary':         { en: 'Dictionary',                   fr: 'Dictionnaire' },
	'inspector.dictEntryMissing':   { en: 'Full entry unavailable',       fr: 'Entrée complète indisponible' },
	'inspector.glossFallbackEN':    { en: 'Gloss available in English only', fr: 'Glose disponible en anglais seulement' },
	'inspector.glossFallbackFR':    { en: 'Gloss available in French only',  fr: 'Glose disponible en français seulement' },
	'inspector.dictCapacity':       { en: 'Maximum 20 characters',         fr: 'Maximum de 20 caractères' },
	'inspector.dictChoose':        { en: 'Use this reading:',           fr: 'Utiliser cette lecture\u00a0:' },
	// Lane 183, NOT RULED YET: before the 20 characters a longer meaning prints as, inside its button.
	'inspector.meaningPrints':     { en: 'Under the word:',              fr: 'Sous le mot\u00a0:' },

	// ── Grayson positional labels (Ribbon syllable group headers) ──
	'ribbon.stressed':             { en: 'stressed',                     fr: 'tonique' },
	'ribbon.unstressed':           { en: 'unstressed',                   fr: 'atone' },
	'ribbon.immediatePre':         { en: 'immediate pre-stress',         fr: 'prétonique immédiate' },
	'ribbon.remotePre':            { en: 'remote pre-stress',            fr: 'prétonique éloignée' },
	'ribbon.immediatePost':        { en: 'immediate post-stress',        fr: 'posttonique immédiate' },
	'ribbon.remotePost':           { en: 'remote post-stress',           fr: 'posttonique éloignée' },

	// ── Spot reconstitution (per-word toggle in Inspector) ────
	'inspector.spotRecon.heading':   { en: 'Reconstitution',              fr: 'Reconstitution' },
	'inspector.spotRecon.left':      { en: 'Default reduction',           fr: 'Réduction par défaut' },
	'inspector.spotRecon.right':     { en: 'Spot reconstitution',         fr: 'Reconstitution ponctuelle' },
	'inspector.spotRecon.globalOn':  { en: 'Global reconstitution is active. Disable it in Cosmetic Options to use per-word reconstitution.', fr: 'La reconstitution globale est active. Désactivez-la dans les Options cosmétiques pour utiliser la reconstitution par mot.' },

	// ── Stress source labels ─────────────────────────────────
	'stress.dictionary':           { en: 'Verified from dictionary',     fr: 'Vérifié dans le dictionnaire' },
	'stress.supplement':           { en: 'Singer supplement',            fr: 'Supplément pour chanteuses et chanteurs' },
	'stress.yoRule':               { en: 'Derived from ё',              fr: 'Dérivé de ё' },
	'stress.yoRestored':           { en: 'ё restored from dictionary',  fr: 'ё restauré du dictionnaire' },
	'stress.inferred':             { en: 'Algorithmically inferred',    fr: 'Inféré algorithmiquement' },
	'stress.unknown':              { en: 'Unknown \u2014 verify manually', fr: 'Inconnu \u2014 vérifier manuellement' },
	'stress.userDictionary':       { en: 'User verified',               fr: 'Vérifié par l\u2019utilisateur' },
	'stress.userComposer':         { en: 'Composer\u2019s setting',     fr: 'Accent selon la partition' },
	'stress.userOverride':         { en: 'User assignment',             fr: 'Choix de l\u2019utilisateur' },

	// ── Stress assignment (Inspector) ─────────────────────────
	'inspector.stressAssign.dictionary':    { en: 'Dictionary',          fr: 'Dictionnaire' },
	'inspector.stressAssign.composer':      { en: 'Composer',            fr: 'Compositrice ou compositeur' },
	'inspector.stressAssign.myAssignment':  { en: 'My assignment',       fr: 'Mon choix' },
	'inspector.stressAssign.default':       { en: 'Default',             fr: 'Par défaut' },
	'inspector.yoToggle':                   { en: 'ё \u2194 е',         fr: 'ё \u2194 е' },

	// ── Station labels (N.65, the drawer's stations) ─────────
	// SOURCE. Dann's ruling 4 of 2026-08-20: the textarea and the drop zone
	// sat bare, against the spec's own "no orphan controls."
	// THE FRENCH IS ADOPTED BY IDENTITY, NOT COINED. « Source » is the same
	// word and the same standard noun in French, so this ships no French
	// Dann has not seen. The precedent for recording an invariant as
	// identical en/fr values rather than as an absence is the tab bar's own
	// comment in this file, on 'tab.text' and 'tab.guide'.
	// `t()` returns `[MISSING: key]` for an empty slot, so an omitted French
	// value is not an option here; it would print that string in the drawer.
	'source.heading':              { en: 'Source',                       fr: 'Source' },

	// ── THE ONE INTAKE (N.108 increment 2) ───────────────────
	//    NINE NEW ENGLISH STRINGS, EVERY FRENCH SLOT CARRYING THE ENGLISH.
	//    French is deferred by Dann's ruling of 2026-09-02, and this block
	//    follows the `group.*` block above exactly: `t()` prints
	//    `[MISSING: key]` for an absent variant, which would put that literal
	//    inside a French session's intake, so the English stands in both slots
	//    and the French is OWED. That is not a translation and must not be read
	//    as one. Every key here is listed in the increment 2 memo.
	//
	//    WHAT THEY REPLACE: `input.placeholder`, `input.clear`, and the five
	//    `upload.drop.*` strings were unused at this ship and were kept; the
	//    five `upload.drop.*` keys were removed in the closing polish lane
	//    (2026-11-12).
	//
	//    `intake.placeholder` IS DESIGN'S OWN SENTENCE, from the r2 prototype,
	//    where it is marked a placeholder string. It says the two
	//    things the one field has to say: what to put in it, and that a file
	//    dropped on it is read as whatever it is.
	//
	//    N.115, RULED BY DANN 2026-09-10 after the walk, with its French: the
	//    placeholder is the short sentence and the second half of Design's
	//    sentence becomes the field's own caption, `intake.caption`, one line
	//    under it. "Poem" stays over "text", because Text is the band under
	//    Input.
	// Row 163 step 7: "the published poem" in place of "your poem", RATIFIED by Dann 2026-10-30 14:49 (EN) and 14:51 (FR).
	'intake.placeholder': { en: 'Paste, type, or drop the published poem here.', fr: 'Collez, saisissez ou déposez ici le poème publié.' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	// ═══ INPUT'S TWO VIEWS, N.135 STAGE 3 ═══════════════════════════════════
	// RATIFIED BY DANN 2026-10-16 01:18 in both languages ("I love them all,
	// Ratified!"), after his edits of 01:13 to 01:15 and the desk's counter-
	// drafts of 01:14 (`OPEN.md`, "N.135 STAGE 3", item 14). The key names are
	// the desk's and stand. Adopted from this file: « poème », « paroles »,
	// « partition », « chant », « collez », « saisissez », « reprises », the
	// non-breaking space before a colon. Coined by the desk: « grisés »,
	// « laissés de côté », « en couleur », « un ajout », « en entier ».
	//
	// The French of `landedLyrics`, `landedPoem`, the Lyrics
	// placeholder, and the replace question below was RATIFIED by Dann
	// 2026-10-16 19:54 to 20:11, with the English of the replace question.
	// They name the field (« le champ Paroles », « le champ Poème »), as this
	// file writes « le champ Entrée ».
	'intake.view.poem':          { en: 'Poem',   fr: 'Poème' },
	'intake.view.lyrics':        { en: 'Lyrics', fr: 'Paroles' },
	// ROW 172 (Dann 2026-11-01 13:26, capitals): the quiet line above TEXT's sheet names the witness INPUT's pill chose.
	// French ratified by Dann 2026-11-05 08:10: « D’après » (U+2019), PAROLES and POÈME as in `intake.view.*`.
	'text.source.lyrics':        { en: 'From LYRICS', fr: 'D’après PAROLES' },
	'text.source.poem':          { en: 'From POEM',   fr: 'D’après POÈME' },
	// RULED by Dann 2026-12-29 18:11 UTC. LYRICS and PAROLES in it are the link that switches the view, so the name is spelled as `intake.view.lyrics`, in capitals.
	'intake.view.poemLine':      { en: 'You’re editing the published poem in this box. To change the words you sing, toggle to LYRICS at its top right.', fr: 'Vous modifiez le poème publié dans ce cadre. Pour changer les paroles que vous chantez, passez à PAROLES, en haut à droite du cadre.' },
	'intake.view.lyricsLine':    { en: 'The words as sung, as the score sets them. Coloured words differ from the poem: a repeat, a change, or an addition.', fr: 'Les paroles telles que chantées, comme la partition les place. Les mots en couleur diffèrent du poème\u00a0: une reprise, un changement ou un ajout.' },
	// Row 210 (must-fix 3): Ilya compares POEM with LYRICS and cannot know what the composer chose. RATIFIED by Dann 2026-12-14 05:09 UTC.
	// POEM's switch between modern spelling and its source's (ruled 2026-11-05). Both labels ruled by Dann 2026-12-29 02:55 UTC, in both languages.
	'intake.view.originalSpelling': { en: 'Show original spelling', fr: 'Afficher l\u2019orthographe d\u2019origine' },
	'intake.view.modernSpelling':   { en: 'Show modern spelling', fr: 'Afficher l\u2019orthographe moderne' },
	'intake.view.omittedLine':   { en: 'Greyed words are in the poem but not in LYRICS.', fr: 'Les mots grisés figurent dans le poème, mais pas dans le champ PAROLES.' },
	// Row 163 step 7: REPLACED, RATIFIED by Dann 2026-10-30 20:38 ("I ratify both"), one line in the same place. It shows under
	// Poem while Poem is empty and Lyrics holds the score's words (`text/input-line.ts`).
	'intake.view.landedLyrics':  { en: 'Your score supplied the words in LYRICS. Add the whole published poem here to see where the song departs from it.', fr: 'Votre partition a fourni les paroles du champ PAROLES. Ajoutez ici le poème publié en entier pour voir où la mise en musique s\u2019en écarte.' },
	// A page that holds a poem and its score (row 112). Both languages in Dann's words, 2026-12-25 04:12 to 04:13 UTC.
	'intake.view.landedBoth':    { en: 'Ilya found both a poem and a score in your file. The full poem itself now sits in POEM, while the lyrics actually set under each note appear in LYRICS.', fr: 'Ilya a trouvé à la fois un poème et une partition dans votre fichier. Le poème complet se trouve maintenant dans POÈME, tandis que les paroles placées sous chaque note figurent dans PAROLES.' },
	// RATIFIED by Dann 2026-12-25 04:13 UTC, with 'intake.poemReplace.body' below.
	'intake.view.landedPoem':    { en: 'Ilya extracted the poem in your file, and put it in POEM.', fr: 'Ilya a extrait le poème de votre fichier et l’a placé dans POÈME.' },
	// THE LYRICS PLACEHOLDER: the line ratified 2026-10-16 01:18 told the singer
	// to type hyphens, which this slice cannot read (a typed hyphen reaches the
	// dictionary as a letter, `pipeline.ts`), so the review struck it. Its
	// English (the review's) and its French are RATIFIED by Dann 2026-10-16
	// 19:54 to 20:11.
	'intake.placeholderLyrics':  { en: 'Your score\'s sung words appear here. You can also paste or type them.', fr: 'Les paroles chantées de votre partition s’affichent ici. Vous pouvez aussi les coller ou les saisir.' },
	// The question asked before a poem page replaces a poem, on the page's one replace dialog, safe answer last. Both
	// languages RATIFIED by Dann 2026-10-16 19:54 to 20:11, the body again 2026-12-25 04:13 UTC.
	'intake.poemReplace.title':   { en: 'Replace the poem?', fr: 'Remplacer le poème?' },
	'intake.poemReplace.body':    { en: 'Ilya found a poem in your file, but you already have one in POEM. If you replace it, Ilya can’t bring the old one back. To save a copy first, please choose Keep the poem, copy it, then add your file again.', fr: 'Ilya a trouvé un poème dans votre fichier, mais vous en avez déjà un dans POÈME. Si vous le remplacez, Ilya ne pourra pas rétablir l’ancien. Pour en garder d’abord une copie, veuillez choisir Conserver le poème, le copier, puis ajouter de nouveau votre fichier.' },
	'intake.poemReplace.replace': { en: 'Replace the poem', fr: 'Remplacer le poème' },
	'intake.poemReplace.keep':    { en: 'Keep the poem', fr: 'Conserver le poème' },
	// POEM LIBRARY, BUILD 1 (2026-11-03): THE CARD AND THE LINES. RATIFIED by Dann 2026-11-03 20:21 (every poem-card, gloss-offer,
	// and TEXT header string, both languages), with his rulings D1 to D3 of 20:01 applied (step 7, part 4): D1, a Russian title or
	// line is quoted in the sentence's own language, English “…” and French « … » (the English of `passage`, `libraryPoem`, and
	// `libraryPoemEdited` changed); D2, `cardColours` reads "now show where your song departs from this poem"; D3, the site's
	// name per language (`intake.poemLibrary.site.*`, below). D4, the passage's first line (the joined lines), is the code's
	// (`text/poem-source.ts`, `passageLine`). Ratification is approval at that moment (`CONTRACT.md` 11a); a change reaches the
	// table and its pin in `text/poem-library-strings.test.ts` together. Adopted from this file: poème, chant,
	// « les mots en couleur », « le champ PAROLES », « la mise en musique », « s’écarte », « Conserver », « Annuler ». Coined
	// by the desk: « Tiré de », « en orthographe moderne », « Pas ce poème », « D’après », « traduit par »,
	// « un passage commençant par », « Wikisource en russe ». `{author}`, `{title}`, `{translator}`, `{line}`, and `{site}` are
	// filled from the library.
	'intake.poemLibrary.cardHeading':       { en: 'Ilya found this poem for your song:', fr: 'Ilya a trouvé ce poème pour votre pièce\u00a0:' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'intake.poemLibrary.by':                { en: '{author}, translated by {translator}', fr: '{author}, traduit par {translator}' },
	'intake.poemLibrary.passage':           { en: 'a passage beginning “{line}”', fr: 'un passage commençant par «\u00a0{line}\u00a0»' },
	'intake.poemLibrary.cardSource':        { en: 'From {site}.', fr: 'Tiré de {site}.' },
	'intake.poemLibrary.cardSourceModernized': { en: 'From {site}, in modern spelling.', fr: 'Tiré de {site}, en orthographe moderne.' },
	'intake.poemLibrary.cardColours':       { en: 'Coloured words in LYRICS now show where your song departs from this poem.', fr: 'Les mots en couleur du champ PAROLES montrent maintenant où la mise en musique s’écarte de ce poème.' },
	'intake.poemLibrary.notThis':           { en: 'Not this poem', fr: 'Pas ce poème' },
	'intake.poemLibrary.keep':              { en: 'Keep this poem', fr: 'Conserver ce poème' },
	'intake.poemLibrary.removed':           { en: 'Poem removed.', fr: 'Poème retiré.' },
	// The question about a poem whose words are not the score's. RULED by Dann 2026-12-26 07:04 UTC. Its buttons are `songs.new` and `intake.poemLibrary.keep`.
	'intake.poemQuestion.body': { en: 'Few words in this poem match the words in your score. If the poem belongs to a different song, please choose New song. If it belongs here, please choose Keep this poem.', fr: 'Peu de mots de ce poème correspondent aux paroles de votre partition. Si le poème appartient à une autre pièce, veuillez choisir Nouvelle pièce. S’il appartient à celle-ci, veuillez choisir Conserver ce poème.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'intake.poemLibrary.undo':              { en: 'Undo', fr: 'Annuler' },
	// D3 (ratified 20:01): THE SITE'S NAME PER LANGUAGE. The library's `source.site` is the data's English string, and the
	// stored record keeps it; what is printed is looked up here by it (`text/poem-site.ts`), with the data's own string as the
	// fallback for a site not listed.
	'intake.poemLibrary.site.russianWikisource': { en: 'Russian Wikisource', fr: 'Wikisource en russe' },
	// Row 182 (ratified by Dann 2026-11-09 22:14): the two other sites the aria texts come from. The French name of the second is coined.
	'intake.poemLibrary.site.operalib':     { en: 'operalib.eu', fr: 'operalib.eu' },
	'intake.poemLibrary.site.feb':          { en: 'the Fundamental Electronic Library (feb-web.ru)', fr: 'la Bibliothèque électronique fondamentale (feb-web.ru)' },
	// Lane 45 (row 183; ratified by Dann: rvb.ru 2026-11-10 22:40, az.lib.ru 2026-11-10 22:41, ilibrary.ru 2026-11-11): the three sites the harvested poems come from.
	'intake.poemLibrary.site.rvb':          { en: 'the Russian Virtual Library (rvb.ru)', fr: 'la Bibliothèque virtuelle russe (rvb.ru)' },
	'intake.poemLibrary.site.azLib':        { en: 'Maxim Moshkov’s Library (az.lib.ru)', fr: 'la Bibliothèque de Maxime Mochkov (az.lib.ru)' },
	'intake.poemLibrary.site.ilibrary':     { en: 'ilibrary.ru', fr: 'ilibrary.ru' },
	// The two lines that stand under POEM once the card is answered (`text/input-line.ts`).
	'intake.view.libraryPoem':              { en: '{author}, “{title}”, from {site}.', fr: '{author}, «\u00a0{title}\u00a0», tiré de {site}.' },
	'intake.view.libraryPoemEdited':        { en: 'Based on {author}, “{title}”, from {site}.', fr: 'D’après {author}, «\u00a0{title}\u00a0», tiré de {site}.' },
	// THE FIELD'S CAPTION, N.115, ruled with its French 2026-09-10. It is drawn
	// only while the field is empty and no score is in, which is the opposite
	// guard from `intake.dropHint` and deliberately so: this one says what else
	// the empty field takes, and that one says what a second file does to a
	// field that already holds something.
	//
	// `intake.captionLink` IS THE LAST THREE WORDS OF THE SENTENCE ABOVE, and
	// it is a second key rather than a `%s` because the link is a substring of
	// a ruled sentence in both languages: the renderer splits the caption on
	// this string, so the ruled sentence stays whole in the table where Dann
	// reads it. Change one and change the other.
	'intake.caption':     { en: 'A score or a photograph can go here too, or you can choose a file.', fr: 'Vous pouvez aussi déposer ici une partition ou une photo, ou choisir un fichier.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	'intake.captionLink': { en: 'choose a file', fr: 'choisir un fichier' },
	// INPUT after the first page's Score. RULED by Dann 2026-12-29 18:14 UTC.
	'intake.score.placeholder': { en: 'Add your score here: a PDF, a photo, or a MusicXML file.', fr: 'Ajoutez ici votre partition\u00a0: un PDF, une photo ou un fichier MusicXML.' },
	'intake.score.caption': { en: 'Drop it in this box, or choose a file.', fr: 'Déposez-la dans ce cadre, ou choisissez un fichier.' },
	'intake.score.captionPhone': { en: 'To add it, choose a file.', fr: 'Pour l’ajouter, choisissez un fichier.' },
	'intake.score.captionLink': { en: 'choose a file', fr: 'choisissez un fichier' },
	// A text brought to INPUT (`components/Drawer/BroughtTextCard.svelte`). Ruled by Dann, EN and FR (2026-12-25 and 26); the link line's English is Dann's own.
	'intake.brought.link': { en: 'While Ilya can’t read a website’s contents natively, you can copy a page’s contents and paste them here. Ilya filters out everything except the Russian.', fr: 'Puisqu’Ilya ne peut pas lire directement le contenu d’un site Web, vous pouvez le copier à partir de la page et le coller ici. Ilya n’en garde que le russe.' },
	'intake.brought.open': { en: 'Open {site}', fr: 'Ouvrir {site}' },
	'intake.brought.russian': { en: 'Ilya only keeps Russian text. To restore the rest, you can choose Put everything back.', fr: 'Ilya ne garde que le texte russe. Pour rétablir le reste, vous pouvez choisir Tout remettre.' },
	'intake.brought.russianPoems': { en: 'Ilya keeps all Russian text, including titles and names. To keep only the poem, you can choose it here.', fr: 'Ilya garde tout le texte russe, y compris les titres et les noms. Pour ne garder que le poème, vous pouvez le choisir ici.' },
	'intake.brought.keepRussian': { en: 'Keep all the Russian', fr: 'Conserver tout le russe' },
	'intake.brought.keepAll': { en: 'Put everything back', fr: 'Tout remettre' },
	'intake.brought.done': { en: 'Done', fr: 'Terminé' },
	'intake.brought.named': { en: 'Ilya added these to PIECE:', fr: 'Ilya a ajouté ceci à PIÈCE :' },
	'intake.brought.composers': { en: 'Your text names more than one composer. Please choose the one for this song.', fr: 'Votre texte nomme plusieurs personnes pour la musique. Veuillez choisir celle de cette pièce.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'intake.brought.poets': { en: 'Your text names more than one poet. Please choose the one for this song.', fr: 'Votre texte nomme plusieurs personnes pour le poème. Veuillez choisir celle de cette pièce.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// The camera glyph in the field's top-right corner, its accessible name and
	// tooltip (row 2e). RATIFIED BY DANN 2026-09-30 20:34 ("yes"), as the desk
	// drafted it from the tree's own term, "photograph".
	'intake.camera':      { en: 'Take a photograph', fr: 'Prendre une photographie' },
	// The receipt lines. %s is the count in each.
	'intake.lines':       { en: '%s lines',   fr: '%s lignes' },
	'intake.words':       { en: '%s words',   fr: '%s mots' },
	// The singulars, chosen by `countText` in `bandState.ts`: English takes
	// them at 1, French at 0 and 1. French RATIFIED by Dann 2026-09-24 10:19.
	'intake.line':        { en: '%s line',    fr: '%s ligne' },
	'intake.word':        { en: '%s word',    fr: '%s mot' },
	// N.115, ruled with its French 2026-09-10. The syllable line's own numeral
	// pair, given the word it was missing, in both the open row and the closed
	// one. The first %s is what is placed and the second is the whole queue.
	'intake.placed':      { en: '%s / %s placed', fr: '%s / %s placées' },
	// One Clear for both receipts, because the tag beside it already says which
	// kind is being cleared. `input.clear` said "Clear text", which named the
	// kind a second time and could not name the score at all.
	'intake.clear':       { en: 'Clear',      fr: 'Retirer' },
	'intake.replace':     { en: 'Replace',    fr: 'Remplacer' },
	// `intake.choose` IS DELETED, N.115. The Choose a file pill under the field
	// is struck (ruled 2026-09-10) and the verb is the link inside
	// `intake.caption` now; nothing else in the tree read the key.
	'intake.dropHint':    { en: 'Drop your file here.', fr: 'Déposez votre fichier ici.' },
	// THE PDF QUESTION, build brief §3: "A PDF asks once, in place, which it
	// is. Do not guess." %s is the file's name, so a singer who dropped two
	// files in a row can see which one is being asked about.
	'intake.pdf.title':   { en: 'Is this PDF the poem, or the score?', fr: 'Ce PDF est-il le poème ou la partition?' },
	'intake.pdf.why':     { en: 'Ilya cannot tell from the file itself. %s', fr: 'Ilya ne peut pas le déterminer à partir du fichier lui-même. %s' },
	'intake.pdf.poem':    { en: 'The poem', fr: 'Le poème' },
	'intake.pdf.score':   { en: 'The score', fr: 'La partition' },
	'intake.pdf.reading': { en: 'Reading the words out of the PDF…', fr: 'Lecture des mots du PDF…' },
	// The honest answer where a PDF answered "the poem" holds no text at all,
	// which is what a scan is. It is a mis-answer and not a broken file, so it
	// says what happened and points at the other answer.
	'intake.pdf.noText':  { en: 'There are no words in this PDF to read. If it is a picture of the print, drop it again and choose The score.', fr: 'Il n\u2019y a aucun mot à lire dans ce PDF. S\u2019il s\u2019agit d\u2019une image de l\u2019imprimé, déposez-le de nouveau et choisissez La partition.' },
	// THE PICTURE ASKS THE SAME QUESTION, N.108 increment 4, ruled by Dann
	// 2026-09-03: the camera icon, Choose a file, and Read a score from a
	// photograph "all serve the same function". One picker takes every kind,
	// and a picture is the second kind whose bytes cannot say which it is: it
	// is either Cyrillic text to read with OCR or a page of music to read with
	// the page reader, and only the singer knows. Two new English strings,
	// listed in `memo-n108-finishings_r1_2026-09-03.md` §5.
	//
	// `intake.pdf.why`, `intake.pdf.poem` and `intake.pdf.score` are REUSED
	// unchanged: neither names a format, so neither needed a twin.
	//
	// FRENCH IS OWED, as it is for every N.108 string: the English stands in
	// both slots because `t()` prints `[MISSING: key]` for an absent variant.
	'intake.picture.title':   { en: 'Is this picture the poem, or the score?', fr: 'Cette image est-elle le poème ou la partition?' },
	'intake.picture.reading': { en: 'Reading the words out of the picture…', fr: 'Lecture des mots de l\u2019image…' },

	// ── Word Console placeholder ─────────────────────────────
	'console.placeholder':         { en: 'Analysis',                     fr: 'Analyse' },

	// ── The TEXT page's blank state, RATIFIED by Dann 2026-11-19 09:17 and 09:25 (`docs/sessions/ratified-blank-state-blurbs_2026-11-19.md`, section 3 and 4). Two keys, the blurb (`paper.blank`) and the ask (`paper.blank.ask`, split at the sentence boundary 2026-11-21), drawn as two paragraphs of one squircle by `components/Paper/BlankState.svelte`. It replaces `paper.empty` and `paper.empty.mobile`, the device split that sent the singer to a DRAWER by a direction. INPUT is a link, drawn from the section's own name (`group.input`); POEM and LYRICS are views inside INPUT and are not.
	'paper.blank': { en: 'TEXT transcribes the words you give it, syllable by syllable, into IPA.', fr: 'Le TEXTE transcrit en API, syllabe par syllabe, les mots que vous lui donnez.' },
	// The ask, split from the blurb at the sentence boundary (2026-11-21), so TEXT draws two paragraphs as MELODY and INSIGHTS do. INPUT is the link.
	'paper.blank.ask': { en: 'Add your score\u2019s words as LYRICS, or its source poem as POEM, in INPUT to begin.', fr: 'Pour commencer, ajoutez dans ENTRÉE les paroles de votre partition (PAROLES) ou le poème d’origine (POÈME).' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	/* The paper size, in PIECE (`PaperSizeRow.svelte`; ruled 2026-11-21 22:26). The words RULED by Dann 2026-12-26 06:57 UTC, EN and FR. */
	'paper.size': { en: 'Paper size', fr: 'Format du papier' },
	'paper.letter': { en: 'Letter', fr: 'Lettre' },
	'paper.a4': { en: 'A4', fr: 'A4' },

	// Text with no Cyrillic letter in it (a transliteration, a translation): one paragraph in the same squircle. RULED by Dann 2026-12-24 20:24, EN and FR (lane 201).
	'paper.notCyrillic': { en: '*Ilya* reads Russian in Cyrillic letters, not in transliteration. Can you paste the original text?', fr: '*Ilya* lit le russe en caractères cyrilliques, et non en translittération. Pouvez-vous coller le texte original?' },

	// ── Provenance: VERIFY label ─────────────────────────────
	'verify.label':                { en: 'verify',                       fr: 'à vérifier' },

	// ── Per-page provenance legend ───────────────────────────
	'legend.user-dictionary':      { en: 'Verified in dictionary',       fr: 'Vérifié dans le dictionnaire' },
	// Lane 171, ruled by Dann 2026-12-20 04:41 UTC: « Réglage » read as a device setting; the musical sense is the composer's setting of the text.
	'legend.user-composer':        { en: 'Composer\u2019s setting',      fr: 'Accent selon la partition' },
	// Lane 149, ruled by Dann 2026-12-14 06:00 UTC: the torso now marks a typed gloss as well as a set stress.
	'legend.user-override':        { en: 'Manual entry',                 fr: 'Saisie manuelle' },
	// Lane 149, ruled by Dann 2026-12-14 06:01 UTC: the circled T after a machine-translated French gloss.
	'legend.machine-translation':  { en: 'Machine translation: check it, edit it', fr: 'Traduction automatique\u00a0: vérifiez-la, modifiez-la' },
	'legend.yo':                   { en: 'ё stress',                     fr: 'Accent de ё' },
	'legend.inferred':             { en: 'Verify stress',                fr: 'Vérifier l\u2019accent' },
	'legend.spot-reconstitution':  { en: 'Spot reconstitution',          fr: 'Reconstitution ponctuelle' },

	// ── Paper footer ─────────────────────────────────────────
	// These strings contain <em> tags for italic rendering.
	// PageFooter.svelte uses {@html} to render them.
	// Lane 138 (Dann, 2026-12-14 01:02 UTC, RATIFIED): the Find field that searches the GUIDE and LEARN together.
	'find.label':                  { en: 'Find in GUIDE and LEARN', fr: 'Chercher dans le GUIDE et les LEÇONS' },
	'find.hint':                   { en: 'Type a word, a Russian letter, or an IPA symbol.', fr: 'Tapez un mot, une lettre russe ou un symbole API.' },
	'find.count.one':              { en: '1 result', fr: '1 résultat' },
	'find.count.many':             { en: '{n} results', fr: '{n} résultats' },
	'find.cap':                    { en: 'Showing the first 40 of {n} results. Add a word to narrow the list.', fr: 'Voici les 40 premiers résultats sur {n}. Ajoutez un mot pour préciser la recherche.' },
	'find.none':                   { en: 'No results for “{q}” in GUIDE or LEARN. Try part of the word, or a button’s name.', fr: 'Aucun résultat pour «\u00a0{q}\u00a0» dans le GUIDE ni dans les LEÇONS. Essayez une partie du mot ou le nom d’un bouton.' },
	'find.clear':                  { en: 'Clear the Find field', fr: 'Effacer la recherche' },
	'footer.attribution':          {
		en: 'Free and open source, <em>Ilya</em>\u00a0{version} operationalizes Craig Grayson\u2019s <em>Russian Lyric Diction</em> (University of Washington, 2012). Stress data and translation glosses via <a href="https://kaikki.org" target="_blank" rel="noopener">kaikki.org</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.en" target="_blank" rel="noopener">CC\u00a0BY-SA\u00a04.0</a>). Made with love in Canada\u00a0<svg viewBox="0 0 9600 4800" aria-label="Canada" role="img" style="display:inline-block;width:14px;height:7px;vertical-align:baseline;position:relative;top:0.5px"><path fill="#f00" d="m0 0h2400l99 99h4602l99-99h2400v4800h-2400l-99-99h-4602l-99 99H0z"/><path fill="#fff" d="m2400 0h4800v4800h-4800zm2490 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z"/></svg>',
		fr: 'Gratuit et à code ouvert, <em>Ilya</em>\u00a0{version} met en \u0153uvre <em>Russian Lyric Diction</em> de Craig Grayson (University of Washington, 2012). Données d\u2019accentuation et gloses via <a href="https://kaikki.org" target="_blank" rel="noopener">kaikki.org</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC\u00a0BY-SA\u00a04.0</a>). Fait avec c\u0153ur au Canada\u00a0<svg viewBox="0 0 9600 4800" aria-label="Canada" role="img" style="display:inline-block;width:14px;height:7px;vertical-align:baseline;position:relative;top:0.5px"><path fill="#f00" d="m0 0h2400l99 99h4602l99-99h2400v4800h-2400l-99-99h-4602l-99 99H0z"/><path fill="#fff" d="m2400 0h4800v4800h-4800zm2490 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z"/></svg>'
	},
	// The Latin brief's addendum (Dann 2026-09-27 00:58, "unassailable citation"):
	// on a page that shows a Latin word's IPA, the footer credits Richter.
	// Each language is written whole, because the page abbreviation differs
	// ("pp." against « p. »). The English is the desk's, matched to the Grayson
	// credit; the French is the desk's. Both RATIFIED by Dann 2026-09-27 07:03.
	'footer.richter':              {
		en: 'The Latin words\u2019 IPA follows Laurence R. Richter\u2019s <em>Mussorgsky\u2019s Complete Song Texts</em> (Leyerle, 2002, pp. 43\u201349).',
		fr: 'L\u2019API des mots latins suit <em>Mussorgsky\u2019s Complete Song Texts</em> de Laurence R. Richter (Leyerle, 2002, p. 43\u201349).',
	},
	'footer.page':                 { en: 'Page',                         fr: 'Page' },

	// ── Update notice ─────────────────────────────────────────
	'update.notice':               { en: 'A new version of Ilya is ready.', fr: 'Une nouvelle version d\u2019Ilya est pr\u00eate.' },
	// Ruled by Dann on 25 December (05:04), English and French (offline.ts). `part` is a part the worker has not kept yet;
	// `reader` is the score reader before its first read, whose models are too large to keep unasked.
	'offline.part': { en: 'This part of Ilya isn’t on your device yet. Please reconnect to the internet and try again. From then on, it works offline.', fr: 'Cette partie d’Ilya n’est pas encore sur votre appareil. Veuillez vous reconnecter à Internet, puis réessayer. Elle fonctionnera ensuite hors ligne.' },
	'offline.reader': { en: 'Ilya needs the internet to read your first photo or PDF on this device. Please reconnect and try again. From then on, it reads them offline too.', fr: 'Ilya a besoin d’Internet pour lire votre première photo ou votre premier PDF sur cet appareil. Veuillez vous reconnecter, puis réessayer. Il les lira ensuite hors ligne aussi.' },
	'update.offline': { en: 'Ilya can’t load its new version. Please check your connection, then choose Refresh again.', fr: 'Ilya ne peut pas charger sa nouvelle version. Veuillez vérifier votre connexion, puis choisir Actualiser de nouveau.' },
	'update.action':               { en: 'Refresh',                      fr: 'Actualiser' },
	'update.dismiss':              { en: 'Dismiss',                      fr: 'Ignorer' },
	'footer.of':                   { en: 'of',                           fr: 'sur' },

	// ── Markup broad-analysis legend (§B.5) ──────────────
	// Composed from parts so EN and FR share one structure; the two-item
	// join is language-specific (EN "a and b", FR "a ni b": "sans X ni Y").
	'analysis.broad.body':         { en: 'Broad analysis: to see {items} on this score, describe your range, comfortable working zone, and passaggi in VOICE. The forecast already reflects your own resonances.', fr: 'Analyse générale\u00a0: pour voir {items} sur cette partition, décrivez votre étendue, votre zone de travail confortable et vos *passaggi* dans VOIX. La prévision reflète déjà vos propres résonances.' }, // 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.
	// RATIFIED by Dann 2026-11-10 (row 166): the broad note for a voice that has only placeholders; its last sentence says what the forecast uses.
	'analysis.broad.body.generic': { en: 'Broad analysis: to see {items} on this score, describe your range, comfortable working zone, and passaggi in VOICE. The forecast uses research-based values for the voice type you chose until you sample your seven core vowels in vocal fry, also in VOICE.', fr: 'Analyse générale\u00a0: pour voir {items} sur cette partition, décrivez votre étendue, votre zone de travail confortable et vos *passaggi* dans VOIX. La prévision repose sur des valeurs fondées sur la recherche pour le type de voix que vous avez choisi, jusqu’à ce que vous échantillonniez vos sept voyelles de base en friture vocale, également dans VOIX.' }, // 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.
	'analysis.broad.itemRange':    { en: 'range guidance', fr: 'les repères d’étendue' },
	'analysis.broad.itemPassaggio': { en: 'passaggio marks', fr: 'les repères de *passaggio*' },
	'analysis.broad.join':         { en: 'and', fr: 'et' },
	// N.201, RATIFIED by Dann 2026-11-14 20:38, English and French (*"Yes I ratify the English and French."*). ANALYSIS's closed line when no word is chosen. Digits in both languages (Dann 2026-11-13 11:52). Fill with `tv`.
	'analysis.verifyCount.one':    { en: '1 to verify',                  fr: '1 à vérifier' },
	'analysis.verifyCount.many':   { en: '{n} to verify',                fr: '{n} à vérifier' },

	// ── Textual witnesses (reconciliation shell, piece 3; Kimi Q1/Q2;
	//    English ruled by Dann 2026-07-16; French pending Dann's validation) ──
	'witness.heading':             { en: 'Textual witnesses',            fr: 'Témoins textuels' },
	'witness.agree':               { en: 'Score and poem agree',         fr: 'La partition et le poème concordent' },
	'witness.divergePrefix':       { en: 'Score and poem diverge in',    fr: 'La partition et le poème divergent à' },
	'witness.placeOne':            { en: 'place',                        fr: 'endroit' },
	'witness.placeMany':           { en: 'places',                       fr: 'endroits' },
	'witness.scoreLabel':          { en: 'Score',                        fr: 'Partition' },
	'witness.poemLabel':           { en: 'Poem',                         fr: 'Poème' },
	'witness.measureAbbr':         { en: 'm.',                           fr: 'mes.' },

	// ── Provenance labels (for Inspector inline display) ─────
	'provenance.dictionary':       { en: 'Stress verified from dictionary',      fr: 'Accent vérifié dans le dictionnaire' },
	'provenance.supplement':       { en: 'Stress from singer supplement',        fr: 'Accent du supplément pour chanteuses et chanteurs' },
	'provenance.yo':               { en: 'Stress derived from ё',               fr: 'Accent dérivé de ё' },
	'provenance.inferred':         { en: 'Stress algorithmically inferred',      fr: 'Accent inféré algorithmiquement' },
	'provenance.unknown':          { en: 'Unknown stress \u2014 verify manually', fr: 'Accent inconnu \u2014 vérifier manuellement' },

	// ── Searchable select ────────────────────────────────────
	'select.filter':               { en: 'Type to filter\u2026',         fr: 'Filtrer\u2026' },
	'select.notInList':            { en: 'Not in list (enter custom)',   fr: 'Absent de la liste (saisir manuellement)' },

	// ── Portrait C (N.73), ruled by Dann 2026-08-18 ──────────
	//    The three 'mobile.*' keys that stood here carried the interstitial
	//    ("Ilya is designed for desktop", "Continue anyway"). Ruling 4 retired
	//    the gate, so the words go with it. Every string below is RATIFIED
	//    whole by Dann 2026-08-19; the key names are Code's, the words are not.
	'portrait.read':               { en: 'Read',                         fr: 'Lire' },
	'portrait.thePage':            { en: 'Page layout',                  fr: 'Mise en page' },
	// Lane 148 fix 2 (Dann 2026-12-14): the label is READING VIEW (CSS sets the capitals); the notice line shows on a phone held upright only.
	'aid.label':                   { en: 'Reading view',                 fr: 'Vue de lecture' },
	'aid.phoneNotice':             { en: 'or turn your phone sideways', fr: 'ou tournez votre téléphone à l’horizontale' },
	//    %s is the verse number. The ratified line reads "· end of verse 1 ·";
	//    only the numeral is substituted, and no other word moves.
	'aid.endOfVerse':              { en: '\u00b7 end of verse %s \u00b7', fr: '\u00b7 fin du couplet %s \u00b7' },

	// ── Score metadata auto-populate (§A.6; Kimi's rulings, 2026-07-13;
	//    agentless; copy flagged for Dann's review) ──
	'meta.fromScore':              { en: 'from score',                   fr: 'de la partition' },
	'meta.revertToScore':          { en: 'Revert to score header',       fr: 'Rétablir l’en-tête de la partition' },
	// The Q4 provenance line composes as "Arr. {name} · {detectedFrom} {format}"
	// (Kimi's §A.28 example); the format label (MusicXML, MNX) is a proper
	// name, never translated.
	'meta.arrAbbr':                { en: 'Arr.',                         fr: 'Arr.' },
	'meta.detectedFrom':           { en: 'Detected from',                fr: 'Détecté dans le fichier' },

	// ── Engraving controls (drawer panel beside the drop surface;
	//    agentless; copy flagged for Dann's review with the §A.13 strings) ──
	'engraving.heading':           { en: 'Engraving',                    fr: 'Gravure' },
	'engraving.staveSize':         { en: 'Stave size',                   fr: 'Taille de la portée' },
	'engraving.noteSpacing':       { en: 'Note spacing',                 fr: 'Espacement des notes' },
	'engraving.systemSpacing':     { en: 'Between systems',              fr: 'Entre les systèmes' },
	'engraving.reset':             { en: 'Reset',                        fr: 'Réinitialiser' },

	// The score intake's watermark. « partition » is DANN'S OWN WORD, not a
	// translation this desk chose, and no other French ships for it.
	'upload.watermark':            { en: 'score',                        fr: 'partition' },

	'upload.status.reading':       { en: 'Reading file…',           fr: 'Lecture du fichier…' },
	'upload.status.converting':    { en: 'Converting Finale file…',  fr: 'Conversion du fichier Finale…' },
	'upload.status.convertingMscz':{ en: 'Converting MuseScore file…', fr: 'Conversion du fichier MuseScore…' },

	'upload.format.mnxDirect': { en: 'Format: MNX (direct)', fr: 'Format\u00a0: MNX (direct)' },
	'upload.format.musicxmlDirect': { en: 'Format: MusicXML (direct)', fr: 'Format\u00a0: MusicXML (direct)' },
	'upload.format.mxl': { en: 'Format: MusicXML (.mxl)', fr: 'Format\u00a0: MusicXML (.mxl)' },
	'upload.format.musxDenigma': { en: 'Format: Finale .musx → MNX', fr: 'Format\u00a0: Finale .musx → MNX' },
	'upload.format.msczWebmscore': { en: 'Format: MuseScore → MusicXML', fr: 'Format\u00a0: MuseScore → MusicXML' },

	'upload.banner.denigma':       { en: 'Converted from Finale format by denigma. Lyric alignment and measure structure are preserved. Verify custom expressions or complex layouts if the score appears unusual.', fr: 'Converti depuis le format Finale par denigma. L’alignement des paroles et la structure des mesures sont préservés. Vérifiez les expressions personnalisées ou les mises en page complexes si la partition semble inhabituelle.' },
	'upload.banner.dismiss':       { en: 'Dismiss',                      fr: 'Ignorer' },

	'upload.tryAnother':           { en: 'Try another file',             fr: 'Essayer un autre fichier' },

	'upload.soon.mscz':            { en: 'MuseScore (.mscz) import is coming soon.', fr: 'L’import MuseScore (.mscz) arrive bientôt.' },
	// ── N.59: the page reader ────────────────────────────────────────
	// The two questions the reader cannot answer for itself (Ruling A), the
	// read report the drawer declares (Ruling D), and the reader's fidelity
	// tier. Every French term here is adopted, ordinary musical French:
	// clé, armure, dièse, bémol, portée, interligne, silence. Nothing coined.
	'upload.status.readingPage':   { en: 'Reading the print…', fr: 'Lecture de l’imprimé…' },
	'upload.status.preparingReader': { en: 'Ilya is reading the notes from your page. The first time you read a score on this device, Ilya downloads its score reader first.', fr: 'Ilya lit les notes sur votre page. La première fois que vous lisez une partition sur cet appareil, Ilya télécharge d’abord son lecteur de partitions.' },
	// The wait for the reader, shown on the Paper (`brief-code-wait-on-the-paper_r1_2026-10-07.md`). RATIFIED by Dann 2026-10-07 20:24. {page} and {pages} are filled at render, so the line follows the language.
	'wait.reading': { en: 'Reading your score · page {page} of {pages}', fr: 'Lecture de votre partition · page {page} sur {pages}' },
	'wait.once': { en: 'Ilya reads each score once and keeps the reading.', fr: 'Ilya ne lit chaque partition qu’une fois et en garde la lecture.' },
	// Lane 147, the shared progress line: the step under way, and a page's part. RATIFIED by Dann 2026-12-14 05:53 UTC ("all yes").
	'wait.step.download': { en: 'Downloading the score reader · {done} of {total}\u00a0MB', fr: 'Téléchargement du lecteur de partitions · {done}\u00a0Mo sur {total}\u00a0Mo' },
	'wait.step.staves': { en: 'Finding the staves', fr: 'Repérage des portées' },
	'wait.step.staff': { en: 'Reading staff {k} of {n}', fr: 'Lecture de la portée {k} sur {n}' },
	'wait.step.words': { en: 'Placing the words', fr: 'Mise en place des paroles' },
	'wait.step.metre': { en: 'Reading the time signatures', fr: 'Lecture des chiffrages de mesure' },
	'wait.part.page': { en: 'Page {n}', fr: 'Page {n}' },
	'upload.format.imageReader':   { en: 'Format: photograph → MusicXML', fr: 'Format\u00a0: photographie → MusicXML' },
	'upload.format.pdfReader':     { en: 'Format: PDF → MusicXML', fr: 'Format\u00a0: PDF → MusicXML' },
	'upload.banner.reader':        { en: 'This score is Ilya’s synthesis from an image (scan or photograph). The optical recognition of musical notes and printed text is imperfect, so you should check Ilya’s reading against your original source. You may rectify any errors through the Loupe’s CORRECTIONS pane.', fr: 'Ilya a transcrit cette partition à partir d’une image (numérisation ou photo). La reconnaissance optique des notes de musique et du texte imprimé est imparfaite; vérifiez donc la lecture d’Ilya sur votre source originale. Vous pouvez corriger toute erreur dans le volet CORRECTIONS de la loupe.' }, // RULED by Dann 2026-12-28, 06:58 UTC.

	'upload.ask.clef':             { en: 'Clef', fr: 'Clé' },
	'upload.ask.clefTreble':       { en: 'Treble', fr: 'Clé de sol' },
	'upload.ask.clefTrebleOttava': { en: 'Treble, sounding an octave lower', fr: 'Clé de sol, à l’octave inférieure' },
	'upload.ask.clefBass':         { en: 'Bass', fr: 'Clé de fa' },
	'upload.ask.cancel':           { en: 'Cancel', fr: 'Annuler' },

	'upload.err.readerLoadFailed': { en: 'Ilya can’t load its score reader. Please check your connection, then add the file again.', fr: 'Ilya ne peut pas charger son lecteur de partitions. Veuillez vérifier votre connexion, puis ajouter de nouveau le fichier.' },
	'upload.err.imageUndecodable': { en: 'This browser cannot open that picture. A JPEG or a PNG will work.', fr: 'Ce navigateur ne peut pas ouvrir cette image. Un JPEG ou un PNG fonctionnera.' },
	// Both RATIFIED by Dann 2026-09-24 20:37 to 20:38 (brief-code-photo-messages_r1).
	// `imageHeic` replaces `imageUndecodable` only where the picture sniffs as
	// HEIC or HEIF; `pictureUnclear` is every refusal of a picture the poem
	// route could not read, the Russian guard's included.
	'upload.err.imageHeic':        { en: 'Ilya could not open this iPhone photo. On a Mac, open the photo in Preview and choose File, then Export, then JPEG, and try again.', fr: 'Ilya n’a pas pu ouvrir cette photo d’iPhone. Sur un Mac, ouvrez la photo dans Aperçu et choisissez Fichier, puis Exporter, puis JPEG, et réessayez.' },
	// The word reader did not load, or stopped: a better photo would not help, so this line does not ask for one.
	'upload.err.wordsUnread': { en: 'Ilya can’t read the words in this picture. Please add the picture again, or type the poem into POEM.', fr: 'Ilya ne peut pas lire les mots de cette image. Veuillez ajouter de nouveau l’image ou saisir le poème dans POÈME.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// A photo with no music on it, whose words did not come out. RULED BY DANN 2026-12-25, the English in Dann's own words.
	// `pictureUnclear` keeps the scanned PDF and the page that has music on it.
	'upload.err.wordsUnclear': { en: 'Ilya can’t make out the words in this photograph. Can you try a higher resolution, or type or paste the poem into POEM?', fr: 'Ilya n’arrive pas à distinguer les mots de cette photo. Pouvez-vous essayer une meilleure résolution, ou bien saisir ou coller le poème dans POÈME?' },
	'upload.err.pictureUnclear':   { en: 'Ilya could not read this picture clearly. A flat scan or a PDF works best.', fr: 'Ilya n’a pas pu lire cette image clairement. Une numérisation à plat ou un PDF donne de meilleurs résultats.' },
	'upload.err.pdfUnreadable':    { en: 'Ilya could not open that PDF. If it is password protected, save an unlocked copy and try again.', fr: 'Ilya n’a pas pu ouvrir ce PDF. S’il est protégé par un mot de passe, enregistrez-en une copie déverrouillée et réessayez.' },
	// JBIG2 pages that will not decode (N.96). RULED BY DANN 2026-12-25: the English 04:43 UTC, in Dann's own words, the French 04:44 UTC.
	'upload.err.pdfJbig2': { en: 'Ilya can’t read this PDF. Consider printing it, then scanning it into a new PDF to try again.', fr: 'Ilya ne peut pas lire ce PDF. Vous pourriez l’imprimer, puis le numériser dans un nouveau PDF pour réessayer.' },
	// Lane 195: a letter of the PDF's own fonts could not be drawn, so the page is not read (`reader/pdf-fonts-drawn.ts`). It asks for one PDF, not photos: INPUT takes one file at a time.
	'upload.err.pdfSigns': { en: 'Your browser can’t draw some of the musical symbols in this PDF. Please update your browser and try again. If that doesn’t help, consider printing the PDF, then scanning it into a new one.', fr: 'Votre navigateur ne peut pas dessiner certains symboles musicaux de ce PDF. Veuillez mettre votre navigateur à jour et réessayer. Si cela ne suffit pas, vous pourriez imprimer le PDF, puis le numériser dans un nouveau PDF.' },

	'upload.err.mus': { en: 'Ilya can’t read .mus files. If you have Finale 2014 or later, please open the file there and export it as MusicXML. If you don’t, please add a PDF of the score instead.', fr: 'Ilya ne peut pas lire les fichiers .mus. Si vous avez Finale 2014 ou une version ultérieure, veuillez y ouvrir le fichier et l’exporter en MusicXML. Sinon, veuillez plutôt ajouter un PDF de la partition.' },
	'upload.err.midi':             { en: 'This is a MIDI file, which Ilya cannot read. If it came from notation software, export MusicXML from the same program, then upload that.', fr: 'Ceci est un fichier MIDI, qu’Ilya ne peut pas lire. S’il provient d’un logiciel de notation, exportez-le en MusicXML depuis le même logiciel, puis téléversez-le.' },
	'upload.err.invalidMnxJson':   { en: 'This .mnx file is not valid MNX JSON.', fr: 'Ce fichier .mnx n’est pas un MNX JSON valide.' },
	'upload.err.jsonNotMnx':       { en: 'This JSON file is not an MNX score.', fr: 'Ce fichier JSON n’est pas une partition MNX.' },
	'upload.err.xmlNotMusicxml':   { en: 'This XML file is not MusicXML.', fr: 'Ce fichier XML n’est pas du MusicXML.' },
	'upload.err.xmlRootIs':        { en: 'The root element is %s.',      fr: 'L’élément racine est %s.' },
	'upload.err.zipUnrecognised':  { en: 'This ZIP file is not a recognised score container.', fr: 'Ce fichier ZIP n’est pas un conteneur de partition reconnu.' },
	'upload.err.mxlUnreadable': { en: 'Ilya can’t open this .mxl file. Please export the score again as MusicXML from your notation program.', fr: 'Ilya ne peut pas ouvrir ce fichier .mxl. Veuillez exporter de nouveau la partition en MusicXML depuis votre logiciel de notation.' },
	'upload.err.mxlNoRootfile': { en: 'Ilya found no score in this .mxl file. Please export the score again as MusicXML from your notation program.', fr: 'Ilya n’a trouvé aucune partition dans ce fichier .mxl. Veuillez exporter de nouveau la partition en MusicXML depuis votre logiciel de notation.' },
	'upload.err.msczUnreadable': { en: 'Ilya can’t read this MuseScore file. Please open it in MuseScore, and export it as MusicXML.', fr: 'Ilya ne peut pas lire ce fichier MuseScore. Veuillez l’ouvrir dans MuseScore et l’exporter en MusicXML.' },
	'upload.err.conversionFailed': { en: 'Ilya can usually read .musx files, but it can’t read this one. If you have Finale, please open the file there, export it as MusicXML, and try the new file. If you don’t have Finale, please add a PDF of the score instead.', fr: 'Ilya lit habituellement les fichiers .musx, mais il ne peut pas lire celui-ci. Si vous avez Finale, veuillez y ouvrir le fichier, l’exporter en MusicXML, puis essayer le nouveau fichier. Si vous n’avez pas Finale, veuillez plutôt ajouter un PDF de la partition.' },
	'upload.err.wasmLoadFailed':   { en: 'The Finale converter could not load. Reload Ilya and try again.', fr: 'Le convertisseur Finale n’a pas pu se charger. Rechargez Ilya et réessayez.' },
	'upload.err.msczConversionFailed': { en: 'Ilya can’t read this MuseScore file. Please open it in MuseScore, and export it as MusicXML.', fr: 'Ilya ne peut pas lire ce fichier MuseScore. Veuillez l’ouvrir dans MuseScore et l’exporter en MusicXML.' },
	'upload.err.msczWasmLoadFailed':   { en: 'The MuseScore converter could not load. Reload Ilya and try again.', fr: 'Le convertisseur MuseScore n’a pas pu se charger. Rechargez Ilya et réessayez.' },
	'upload.err.tooLarge':         { en: 'This score is too large to process on this device.', fr: 'Cette partition est trop volumineuse pour être traitée sur cet appareil.' },
	// THE WORDS BELOW ARE DANN'S OWN, 2026-12-25 04:07 UTC, and the French is approved by Dann.
	'upload.err.parseFailed':      { en: 'Ilya can’t read this score. If you made it in a notation program, please export it again as MusicXML and try the new file. If you have it in hard copy, please scan all of the pages into a single PDF and try again.', fr: 'Ilya ne peut pas lire cette partition. Si vous l’avez créée dans un logiciel de notation, veuillez l’exporter de nouveau en MusicXML et essayer le nouveau fichier. Si vous l’avez sur papier, veuillez en numériser toutes les pages dans un seul PDF et réessayer.' },
	// RULED by Dann, all three (2026-12-25, 03:46 to 03:50 UTC): the English in Dann's own words, the French approved. Poems' text files and
	// documents are read now (`score/ingestion/poem-file.ts`). `document` is one locked, damaged, or without words; `gdoc` is Google Drive's link.
	'upload.err.document':         { en: 'Ilya can’t read the words in this document. Please open it manually, copy the poem, and paste it here.', fr: 'Ilya ne peut pas lire les mots de ce document. Veuillez l’ouvrir vous-même, copier le poème et le coller ici.' },
	'upload.err.gdoc':             { en: 'This file only links to your Google Doc, so Ilya can’t see the poem. Please open your document, copy the poem, and paste it here.', fr: 'Ce fichier renvoie seulement à votre document Google\u00a0: Ilya ne peut pas voir le poème. Veuillez ouvrir votre document, copier le poème et le coller ici.' },
	'upload.err.unrecognised':     { en: 'Ilya doesn’t recognize this file. For a poem, please paste the text here. For a score, please check that you have a MusicXML or a PDF, then try it again.', fr: 'Ilya ne reconnaît pas ce fichier. Pour un poème, veuillez coller le texte ici. Pour une partition, veuillez vérifier que vous avez un fichier MusicXML ou PDF, puis réessayer.' },

	// ── The voice anchor (N.73 S3) ───────────────────────────
	//    The drawer's pinned bottom line: a lavender dot, the voice's
	//    state, and the one control that opens the calibration takeover.
	//    English is the mockup's own, verbatim
	//    (`fable-gui-mockup_r1_2026-08-18.html:333-338`). The calibrated
	//    line's wording is the coordinating desk's inference, NOT a ruling,
	//    and is Dann's to settle.
	//    French, drafted and shown to Dann 2026-08-20: « calibrée » and
	//    « Calibrer » are ADOPTED from `profile.emptyState` below; the
	//    guillemets are ADOPTED from `profile.subtitleNamed`; the no-break
	//    space before the colon follows `calib.section.ariaLabel`.
	//    « Recalibrer » is COINED. No house precedent.
	// UNUSED SINCE N.203 lane 60 Step 2 (the pane at rest replaced the anchor; `calib.anchor.named` stays, the closed pane reads it). Kept and marked in place, with its ratified French.
	'calib.anchor.uncalibrated': { en: 'Voice: not yet calibrated', fr: 'Voix\u00a0: pas encore calibrée' },
	'calib.anchor.named': { en: 'Voice: {voice}', fr: 'Voix\u00a0: \u00ab\u00a0{voice}\u00a0\u00bb' },
	// UNUSED SINCE N.203 lane 60 Step 2 (same; `calib.anchor.named` stays, the closed pane reads it). Kept and marked in place, with its ratified French.
	'calib.anchor.calibrate': { en: 'Calibrate', fr: 'Calibrer' },
	// UNUSED SINCE N.203 lane 60 Step 2 (same; `calib.anchor.named` stays, the closed pane reads it). Kept and marked in place, with its ratified French.
	'calib.anchor.recalibrate': { en: 'Re-calibrate', fr: 'Recalibrer' },

	// ── Calibration wizard (N.22 extraction; French placeholder = English
	//    verbatim, pending Dann's copy pass) ────────────────────────────────
	'calib.defaultVoiceName': { en: 'Voice', fr: 'Voix' },
	'calib.section.ariaLabel': { en: 'Your Resonances: voice calibration', fr: 'Vos résonances\u00a0: calibration de la voix' },
	'calib.common.continue': { en: 'Continue', fr: 'Continuer' },
	// « Refaire » MOVED OFF THIS KEY, RULED by Dann 2026-09-14
	// (`docs/sessions/spec-loupe-french_r1_2026-09-14.md`): `loupe.redo` needed
	// it and this key lost it as B's stated cost. « Réessayer » was then adopted
	// here (2026-09-14, from general Canadian French usage), and it is SUPERSEDED:
	// Dann ruled « Reprendre » on 2026-11-14 21:28 (`docs/memory/OPEN.md`, "« REPRENDRE » FOR
	// THE SUMMARY'S RE-TAKE"), matching `capture.retake` « Reprendre {v} » and the terms
	// « prise » and « reprise » fixed 2026-11-13. The reason the 2026-09-14 entry gave still
	// holds: a re-take stays distinct from « Recommencer » (a restart). `calib.roster.tryAgain`
	// keeps « Réessayer ».
	'calib.common.retake': { en: 'Re-take', fr: 'Reprendre' },
	'calib.common.of': { en: 'of', fr: 'sur' },
	'calib.common.vowels': { en: 'vowels', fr: 'voyelles' },
	'calib.common.vowelWord': { en: 'Vowel', fr: 'Voyelle' },
	'calib.common.hz': { en: 'Hz', fr: 'Hz' },
	// UNUSED SINCE N.114b item 8 (Dann's ruling of 2026-09-10: the wizard's
	// compact collapse row is gone, and this was its spoken label's tail).
	// Kept and marked in place rather than deleted, with its ratified French,
	// the way `underlay.heading` is.
	'calib.compact.vowelsSampled': { en: 'vowels sampled', fr: 'voyelles échantillonnées' },
	'calib.log.addedPrefix': { en: 'Added to progress:', fr: 'Ajouté à la progression\u00a0:' },
	'calib.log.hertz': { en: 'hertz', fr: 'hertz' },

	// N.22 (E.40): the voice switcher's own strings. This component held
	// them as English literals and did not import the dictionary at all, so
	// a French singer read English in the drawer header. Dann's ruling,
	// 2026-08-11: N.22 absorbs them. The switcher's `{name}, options` aria-
	// label is deliberately NOT keyed: 'options' is already French, so the
	// literal is correct in both languages. Do not 'fix' it.
	// Agentless (walk 5): no "we" or « nous ». Ratified by Dann on 2026-12-09 00:41 Toronto.
	'calib.switcher.firstLaunchLede': { en: 'Name this profile to map your voice across the ten sung Russian vowels.', fr: 'Nommez ce profil pour cartographier votre voix sur l\u2019ensemble des dix voyelles chantées du russe.' },
	'calib.switcher.startButton': { en: 'Start', fr: 'Démarrer' },
	'calib.switcher.deleteConfirm': { en: 'This deletes {name} and its readings from this device. Delete?', fr: 'Ceci supprime {name} et ses lectures de cet appareil. Supprimer?' },
	'calib.switcher.deleteButton': { en: 'Delete', fr: 'Supprimer' },
	'calib.switcher.keepButton': { en: 'Keep it', fr: 'Conserver' },
	'calib.switcher.newButton': { en: 'New', fr: 'Créer' },
	'calib.switcher.duplicateButton': { en: 'Duplicate', fr: 'Dupliquer' },
	'calib.switcher.renameButton': { en: 'Rename', fr: 'Renommer' },
	'calib.switcher.renameLabel': { en: 'Rename this voice', fr: 'Renommer cette voix' },
	'calib.switcher.nameLabel': { en: 'Name this voice', fr: 'Nom de cette voix' },
	'calib.switcher.saveButton': { en: 'Save', fr: 'Enregistrer' },
	'calib.switcher.cancelButton': { en: 'Cancel', fr: 'Annuler' },
	'calib.roster.reading.captured': { en: 'Captured', fr: 'Captée' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": the sheet's table says "placeholder" for a value not recorded, D2). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.roster.reading.estimated': { en: 'Estimated', fr: 'Estimée' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": the roster and its Re-take column are gone). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.roster.actionsHeader': { en: 'Actions', fr: 'Actions' },
	'calib.roster.oNoteAria': { en: 'About the sung [o] vowel (opens the Learn note)', fr: 'À propos de la voyelle [o] chantée (ouvre la note dans Leçons)' },
	'calib.roster.noiseFloorTitle': { en: 'The room\'s noise floor could not be measured for this sample.', fr: 'Le niveau du bruit ambiant n’a pas pu être mesuré pour cet échantillon.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'calib.roster.noiseFloorLabel': { en: 'Noise floor: Unmeasured', fr: 'Bruit de fond\u00a0: non mesuré' },
	'calib.roster.tryAgain': { en: 'Try again', fr: 'Réessayer' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": the invitation to sing the three left the screen). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.challengingInvite.button': { en: 'Record the other {m}', fr: 'Capter les {m} autres' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": same). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.challengingInvite.caption': { en: '[ɨ], [ɪ], and [ʌ] are the most challenging to produce on demand, so Ilya synthesizes them from your core vowels until you record them. Each one you record replaces its synthetic value.', fr: '[ɨ], [ɪ] et [ʌ] sont les plus exigeantes à produire sur demande\u00a0: Ilya les synthétise donc à partir de vos voyelles de base jusqu’à ce que vous les captiez. Chaque voyelle captée remplace sa valeur de synthèse.' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": the characteristics buttons left the summary, D14). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.characteristics.editButton': { en: 'Edit voice characteristics', fr: 'Modifier les caractéristiques vocales' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": same). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.characteristics.addButton': { en: 'Add voice characteristics', fr: 'Ajouter des caractéristiques vocales' },
	// VOICE's opening (`voice/opening/VoiceOpening.svelte`). RULED by Dann 2026-12-29 18:08 UTC, but not the three `aria` lines, which are only heard.
	'opening.listen': { en: 'Listen', fr: 'Écoutez' },
	'opening.fry': { en: 'Vocal fry', fr: 'Friture vocale' },
	'opening.fryIs': { en: 'A gentle, creaky sound, easy on the voice.', fr: 'Un son doux et grésillant, sans effort pour la voix.' }, // RULED by Dann 2026-12-30 02:22 UTC; French Claude's
	'opening.turn': { en: 'Your turn', fr: 'À vous' },
	'opening.turnHow': { en: 'Make your voice creak, like an old door opening slowly.', fr: 'Faites grincer votre voix, comme une vieille porte qui s’ouvre lentement.' }, // RULED by Dann 2026-12-30 01:52 UTC, in place of the line that sent the voice down; `door` in `voice/circle/words.ts` is the same line
	'opening.turnKept': { en: 'Ilya measures the fry, then erases the sound on your device.', fr: 'Ilya mesure la friture, puis efface le son sur votre appareil.' },
	'opening.seven': { en: 'Seven vowels', fr: 'Sept voyelles' }, // after an accepted fry, in place of `calib.readiness.complete`
	'opening.sevenHow': { en: 'Record them in one sitting, about 20 seconds each.', fr: 'Captez-les en une seule séance, environ 20 secondes chacune.' }, // Ruled 2026-12-29 18:08 UTC with 15; 20, the length of the ratified take, approved with the whole screen 2026-12-30 01:45 UTC.
	'opening.aria.listen': { en: 'Listen to the example', fr: 'Écouter l’exemple' },
	'opening.aria.stop': { en: 'Stop the example', fr: 'Arrêter l’exemple' },
	'opening.aria.start': { en: 'Start your vocal fry', fr: 'Commencer votre friture vocale' },
	'calib.welcome.title': { en: 'Finding Your Resonances', fr: 'Trouver vos résonances' },
	// Lane 173: the last two sentences (the other three vowels) RATIFIED by Dann 2026-12-20 17:07 UTC (card, EN and FR).
	'calib.welcome.lede': { en: 'Ilya will measure your voice to build a resonance profile, which is a map of your voice\'s resonances that will be applied to your repertoire to determine how well it suits your voice. Follow the prompts. This wizard assumes you read IPA. You need a working microphone and a quiet place. Ilya builds your profile from seven core vowels, which together trace the outline of your vowel space. Record all seven in one sitting, and Ilya saves your profile. Then record the other three to complete your profile. If they are still new to you, Ilya can synthesize them until you do.', fr: 'Ilya mesurera votre voix afin de constituer un profil de résonances, c\u2019est-à-dire une carte des résonances de votre voix, qui sera ensuite appliquée à votre répertoire pour en évaluer la correspondance. Suivez les indications. Cet assistant présume que vous lisez l\u2019API. Il vous faut un microphone qui fonctionne et un endroit calme. Ilya établit votre profil à partir de sept voyelles de base, qui tracent ensemble le contour de votre espace vocalique. Captez les sept en une seule séance, et Ilya enregistre votre profil. Captez ensuite les trois autres pour compléter votre profil. Si elles vous sont encore nouvelles, Ilya peut les synthétiser d’ici là.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	'calib.welcome.fryQuestion': { en: 'What is vocal fry?', fr: 'Qu\u2019est-ce que la friture vocale?' },
	// LANE 106 (brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, item 6): English RULED by Dann 2026-12-04 19:37; the French is the desk's DRAFT, NOT RULED, pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts` until his French sitting.
	'calib.welcome.fryAnswer': { en: 'A gentle, creaky sound that your vocal folds make, easy on the voice. Above them, your tongue, jaw, and lips are free to shape any vowel.', fr: 'Un son doux et grésillant que produisent vos cordes vocales, sans effort pour la voix. Au-dessus d’elles, votre langue, votre mâchoire et vos lèvres restent libres de façonner n’importe quelle voyelle.' }, // RULED by Dann 2026-12-30 02:22 UTC; French Claude's
	'calib.welcome.beginButton': { en: 'Begin', fr: 'Commencer' },
	'calib.readiness.title': { en: 'Getting ready', fr: 'Préparation' },
	// The readiness gate's copy, and `calib.roster.noiseFloorTitle` and `calib.challengingInvite.*`:
	// RATIFIED by Dann 2026-09-30 23:42 ("yes"), desk-drafted; they were PLACEHOLDER.
	// N.203 lane 60 Step 4: the test fry's words. RATIFIED by Dann 2026-11-16 (English sheet r2 lines 9 to 14, French sheet r1), character for character. `quiet`, `captureLede`, and `noFry` below took lines 12 and 13 (the review's key map, amendment 18). 'Breathe' and 'Fry' on the line are lane 59's `capture.part.breathe` and `.fry`; the cue 'Breathe.' is `capture.cue.breathe`; Try again is `calib.roster.tryAgain`; Continue is `calib.common.continue`.
	// LANE 170 (Dann 2026-12-19 19:03 UTC, "a visual warning ... before"): the last sentence of each language is NEW, RULED by Dann 2026-12-19 23:29 UTC ("yes"), as drafted (Fable-reviewed twice, Calm Authority); the rest is as ratified 2026-11-16.
	'calib.readiness.intro': { en: 'First, Ilya listens to the room for a moment. Then it asks you for three seconds of vocal fry, to check that the microphone hears you. Three soft clicks lead you in, with time for an easy breath on the third.', fr: 'D’abord, Ilya écoute un moment le bruit ambiant. Puis il vous demande trois secondes de friture vocale, pour vérifier que le microphone vous entend. Trois clics discrets annoncent le début de l’enregistrement, en laissant le temps de prendre une respiration calme au troisième clic.' }, // RULED by Dann 2026-12-28, 06:57 UTC. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	'calib.readiness.start': { en: 'Start', fr: 'Commencer' },
	// LANE 117 (brief `brief-code-microphone-step_r2_2026-12-08.md` step 2): the line before the browser's microphone prompt, shown by `voice/MicBefore.svelte` on the
	// readiness screen and the capture screen. English: RULED by Dann, 2026-12-08 21:24 Toronto, in his words. French: the desk's draft, RULED by Dann, 2026-12-08 21:28 Toronto. Pinned in `voice/chart/ratified-strings.test.ts`.
	'calib.mic.before': { en: 'Tap Start, then allow your browser to use your microphone. Ilya listens while you intone your vowels in fry. It keeps only the measurements of that fry, but discards the audio. Your microphone shuts off once you leave the recording. Your voice never leaves this device.', fr: 'Appuyez sur «\u00a0Commencer\u00a0», puis autorisez votre navigateur à accéder à votre microphone. Ilya écoute pendant que vous produisez vos voyelles en friture vocale. Il ne garde que les mesures de cette friture et efface le son. Votre microphone s’éteint dès que vous quittez l’enregistrement. Votre voix ne quitte jamais cet appareil.' }, // RULED by Dann 2026-12-28, 06:57 UTC. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	'calib.readiness.partQuiet': { en: 'Quiet', fr: 'Silence' },
	'calib.readiness.quiet': { en: 'Stay silent.', fr: 'Restez en silence.' },
	// LANE 170: the test fry's Breathe cue, with three clicks and three dots on the line (the vowel takes keep `capture.cue.breathe`). EN and FR RULED by Dann 2026-12-19 23:28 UTC ("yes"), as drafted.
	'calib.readiness.countIn': { en: 'Breathe in on the third click, then begin.', fr: 'Inspirez au troisième clic, puis commencez.' },
	// UNUSED SINCE N.203 lane 60 Step 4 (the spoken count and its lede left; the line says Breathe). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.readiness.prepareLede': { en: 'Next, a short test fry, so Ilya can check that the microphone hears you.', fr: 'Ensuite, une courte friture d\u2019essai, pour qu\u2019Ilya vérifie que le micro vous entend.' },
	// UNUSED SINCE N.203 lane 60 Step 4 (the spoken count left). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.readiness.countThree': { en: 'Three.', fr: 'Trois.' },
	// UNUSED SINCE N.203 lane 60 Step 4 (the spoken count left). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.readiness.countTwo': { en: 'Two.', fr: 'Deux.' },
	// UNUSED SINCE N.203 lane 60 Step 4 (the spoken count left). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.readiness.countOne': { en: 'One.', fr: 'Un.' },
	'calib.readiness.captureLede': { en: 'Fry now, until the line fills.', fr: 'Faites la friture maintenant, jusqu\u2019à ce que la ligne se remplisse.' },
	'calib.readiness.captureAria': { en: 'Recording your test fry', fr: 'Enregistrement de votre friture d\u2019essai' },
	'calib.readiness.noMic': { en: 'Ilya can’t reach your microphone. Please check that it’s connected, and that your browser lets Ilya use it.', fr: 'Ilya n’a pas accès à votre microphone. Veuillez vérifier qu’il est branché et que votre navigateur permet à Ilya de l’utiliser.' },
	'calib.readiness.noFry': { en: 'Ilya heard the room, but no vocal fry. Try again, or continue: each vowel listens for fry on its own.', fr: 'Ilya a entendu le bruit ambiant, mais pas de friture vocale. Réessayez ou continuez\u00a0: chaque voyelle vérifie la friture à son tour.' }, // RULED by Dann 2026-12-28, 06:57 UTC. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	// UNUSED SINCE N.203 lane 60 Step 4 (each vowel no longer asks for the microphone again: it is one visit, and line 13's own clause replaces this). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.readiness.guidance': { en: 'You can carry on; each vowel asks for the microphone again.', fr: 'Vous pouvez poursuivre\u00a0: chaque voyelle redemande le microphone.' },
	'calib.readiness.complete': { en: 'Readiness check complete.', fr: 'Vérification préalable terminée.' },
	'calib.readiness.marginal': { en: 'Your fry is at the edge of what Ilya can measure. Try a slower or a faster creak.', fr: 'Votre friture est à la limite de ce qu’Ilya peut mesurer. Essayez un grésillement plus lent ou plus rapide.' }, // RULED by Dann 2026-12-30 02:22 UTC; French Claude's
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the wheel's capture branch of the wizard (queue, hold banner, Pause) is deleted and nothing reads this key. Kept and marked in place, with its ratified French.
	'calib.capture.allSet': { en: 'All set.', fr: 'Tout est prêt.' },
	// UNUSED SINCE N.203 lane 59 Step 7 (`cuePrefix` and `cueSuffix`): `capture.firstTime` holds the whole sentence. Kept, as the tree keeps its retired keys.
	'calib.capture.cuePrefix': { en: 'Tap the', fr: 'Touchez la voyelle' },
	// Row 2d part 3: cueSuffix, pacifier.singFirst, pacifier.pause, and
	// pacifier.beginPhonating RATIFIED by Dann 2026-09-30 21:00, English and
	// French (`docs/sessions/draft-sing-first-cue_r1_2026-09-30.md`, REVISION 21:05).
	'calib.capture.cueSuffix': { en: 'vowel to begin. First sing it as you usually do, to set the shape of your vocal tract. Then stop, keep that shape, and begin again in vocal fry. Ilya measures only the fry.', fr: 'pour commencer. Chantez-la d\u2019abord comme d\u2019habitude, pour régler la forme de votre conduit vocal. Puis arrêtez, gardez cette forme et recommencez en friture vocale. Ilya ne mesure que la friture.' },
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the wheel's capture branch of the wizard (queue, hold banner, Pause) is deleted and nothing reads this key. Kept and marked in place, with its ratified French.
	'calib.capture.paused': { en: 'Paused. Resume when you\'re ready.', fr: 'En pause. Reprenez au moment qui vous convient.' },
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the wheel's capture branch of the wizard (queue, hold banner, Pause) is deleted and nothing reads this key. Kept and marked in place, with its ratified French.
	'calib.capture.resumeButton': { en: 'Resume', fr: 'Reprendre' },
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the wheel's capture branch of the wizard (queue, hold banner, Pause) is deleted and nothing reads this key. Kept and marked in place, with its ratified French.
	'calib.capture.hold.captured': { en: ', captured.', fr: ', captée.' },
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the wheel's capture branch of the wizard (queue, hold banner, Pause) is deleted and nothing reads this key. Kept and marked in place, with its ratified French.
	'calib.capture.hold.rolledBack': { en: 'New sample was less certain, so the previous one was kept.', fr: 'Le nouvel échantillon était moins certain, donc le précédent a été conservé.' },
	// The implausible hold, its "Try again?", and "Keep my reading" are gone (Dann, 2026-09-30 12:43):
	// capture asks nothing, and the summary's one note asks once
	// (`brief-code-calibration-first-moments_r1_2026-09-30.md`). RATIFIED by Dann 2026-09-30 12:49, verbatim.
	// UNUSED SINCE LANE 67 (Dann 2026-11-17 23:21 to 23:38: the summary no longer compares a reading with reference values; the mark is retired). Kept and marked in place, with its ratified French.
	'calib.voiceTypeFirst.heading': { en: 'Your voice type', fr: 'Votre type de voix' },
	// Re-ratified by Dann 2026-11-17 15:46 (en) and 15:47 (fr), after the block above was ratified 2026-09-30 verbatim: the voice type is scaffolding only (PRODUCT.md).
	'calib.voiceTypeFirst.hint': { en: 'To get started right away, choose a voice type, and Ilya shows research-based values for it until you record your seven core vowels. “Not sure” is a valid answer, but then Ilya has no values to work from, so MELODY and INSIGHTS have less to show you.', fr: 'Pour commencer tout de suite, choisissez un type de voix, et Ilya présente des valeurs fondées sur la recherche pour ce type jusqu’à ce que vous captiez vos sept voyelles de base. «\u00a0Je ne sais pas\u00a0» est une réponse valable, mais Ilya n’a alors aucune valeur sur laquelle s’appuyer, et le CHANT et les REMARQUES ont donc moins à vous montrer.' },
	// UNUSED SINCE LANE 67 (same: the one note is on the take's own steadiness, `calib.summary.unstable`). Kept and marked in place, with its ratified French.
	// UNUSED SINCE LANE 67 (same). Kept and marked in place, with its ratified French.
	// The far-off [ɨ] message, RATIFIED by Dann 2026-11-13 15:29 (`docs/memory/OPEN.md`, "THE FAR-OFF [ɨ] MESSAGE"). Shown at the summary beside
	// "use Ilya's estimate for now" (`calib.summary.useEstimate`); read by `voice/OutsideNote.svelte`, kind 'igh' (lane 67, Step 7).
	// RATIFIED by Dann 2026-11-18 10:49, English and French (lane 67 brief r2, section 6). French: U+00A0 before the colon (OQLF).
	// Lane 68 (Dann 2026-11-18 14:00, RATIFIED): the note for one unstable reading. Its button is `calib.summary.keepOne`.
	// Lane 107 (brief `brief-code-reading-outside-its-zone_r4_2026-12-06.md`, item 5, as replaced): the note on a reading outside its own vowel's coloured oval, read by
	// `voice/OutsideNote.svelte`, kind 'zone'. English RATIFIED by Dann 2026-12-07 00:47 UTC ("Yes, your editied message is more helpful"), replacing the brief's r4
	// wording; "Re‑take" carries U+2011, a non-breaking hyphen, so it never breaks across a line (DESK DEFAULT, lane 107 follow-up; words unchanged). French: the desk's DRAFT, NOT RULED. Buttons reuse `calib.summary.keepOne`, `calib.summary.keepAll`, and `calib.common.retake` (« Le garder » against a
	// feminine « voyelle » is open, `OPEN.md`). These two lines are the only place the words live.
	// RATIFIED by Dann 2026-11-18 10:49, English and French (lane 67 brief r2, section 6): the far-off [ɨ]'s two buttons. « Le garder »: a vowel named alone is masculine.
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the wheel's capture branch of the wizard (queue, hold banner, Pause) is deleted and nothing reads this key. Kept and marked in place, with its ratified French.
	'calib.capture.hold.noted': { en: 'Noted, moving on. You can re-take it from the summary.', fr: 'C\u2019est noté, on poursuit. Vous pourrez la refaire depuis le sommaire.' },
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the wheel's capture branch of the wizard (queue, hold banner, Pause) is deleted and nothing reads this key. Kept and marked in place, with its ratified French.
	'calib.capture.pauseButton': { en: 'Pause', fr: 'Pause' },
	// UNUSED SINCE N.203 lane 59 Step 6: the foot of the capture screen says "Use what I’ve recorded" or "Let Ilya work out ..." (`capture.finish.*`). Kept.
	'calib.capture.returnToSummary': { en: 'Return to summary', fr: 'Retour au sommaire' },
	// RULED by Dann 2026-12-26. It stands until the singer closes it.
	'calib.capture.toast': { en: 'Ilya hears background noise in your room. For a clearer reading of your vowels, please find a quieter space, or move closer to the microphone.', fr: 'Ilya entend du bruit de fond autour de vous. Pour une lecture plus claire de vos voyelles, veuillez choisir un endroit plus silencieux ou vous rapprocher du microphone.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'calib.capture.toastDismissAria': { en: 'Dismiss', fr: 'Fermer' },

	// ── Vowel names ── Mitton (2020) §4.6's speakable nicknames, keyed by IPA glyph. [o] and [u] named by Dann 2026-08-12:
	//    Russian-o after Grayson (2012) Appendix K, 'The Story of /o/', cited at LearnContent.svelte; cardinal-u to parallel
	//    cardinal-i and stand off horseshoe-u. Five of the French forms are LEARN's and GUIDE's own: i vélaire, e fermé,
	//    e ouvert, a clair, and a sombre. The other five RATIFIED by Dann 2026-08-12.
	'vowel.name.i': { en: 'cardinal-i', fr: 'i cardinal' },
	'vowel.name.e': { en: 'close-e', fr: 'e fermé' },
	'vowel.name.ɪ': { en: 'smallcaps-i', fr: 'i petite capitale' },
	'vowel.name.ɨ': { en: 'velar-i', fr: 'i vélaire' },
	'vowel.name.ɛ': { en: 'open-e', fr: 'e ouvert' },
	'vowel.name.a': { en: 'bright-a', fr: 'a clair' },
	'vowel.name.ɑ': { en: 'dark-a', fr: 'a sombre' },
	'vowel.name.ʌ': { en: 'turned-v', fr: 'v culbuté' },
	'vowel.name.o': { en: 'Russian-o', fr: 'o russe' },
	'vowel.name.u': { en: 'cardinal-u', fr: 'u cardinal' },
	'vowel.spoken': { en: 'the {name} vowel', fr: 'la voyelle {name}' },

	// ── Pacifier captions (N.35) ──────────────────
	//    {v} is the whole phrase from 'vowel.spoken'. Dann ruled on
	//    2026-08-12 that {v} never opens a French sentence, so the
	//    French shapes differ from the English deliberately.
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the vowel wheel is deleted and nothing reads this key. Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'pacifier.tapToCapture': { en: 'Tap a vowel to capture it.', fr: 'Touchez une voyelle pour la capter.' },
	// singFirst, pause, and beginPhonating: RATIFIED by Dann 2026-09-30 21:00 (row 2d part 3).
	// N.203 sheet line 16 (RATIFIED 2026-11-16): the spoken count left the take.
	// LANE 106 (brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, item 6): English RULED by Dann 2026-12-04 19:23; the French is the desk's DRAFT, NOT RULED, pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts` until his French sitting.
	'pacifier.singFirst': { en: 'Sing {v} as you usually do, comfortably on a low or middle note.', fr: 'Chantez {v} comme d’habitude, confortablement, dans le grave ou le médium.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	// N.199 Step 7: the pause line, new English (Dann 2026-11-13 01:05) and French (10:30); it replaces "Stop, and keep the shape." (ratified 2026-09-30 21:00).
	// Lane 134: "Hold" became "Maintain" (Dann's rule, lane 134: singer-facing copy never says "hold"). The French « Gardez » stands.
	'pacifier.pause': { en: 'Stop. Maintain that shape, silently.', fr: 'Arrêtez. Gardez cette forme, en silence.' },
	'pacifier.beginPhonating': { en: 'Now {v} in vocal fry.', fr: 'Maintenant, {v} en friture vocale.' },
	// N.203 words supplement item 8 (RATIFIED 2026-11-16 01:38), overriding sheet line 16's last cue.
	'pacifier.nowSustain': { en: 'Now sustain. Ilya is measuring.', fr: 'Prolongez le son. Ilya mesure.' }, // RULED by Dann 2026-12-28, 06:51 UTC.
	'pacifier.captured': { en: '{v} captured.', fr: 'Vous avez capté {v}.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the vowel wheel is deleted and nothing reads this key. Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'pacifier.sampleUncertain': { en: '{v} sample uncertain. Tap to retry.', fr: 'Échantillon incertain pour {v}. Touchez pour réessayer.' },
	'pacifier.cancelled': { en: 'Capture cancelled.', fr: 'Capture annulée.' },
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the vowel wheel is deleted and nothing reads this key. Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'pacifier.skipped': { en: '{v} skipped.', fr: 'Capture ignorée pour {v}.' },
	'pacifier.error.micPermission': { en: 'Your browser is blocking the microphone. Please allow it, then try again.', fr: 'Votre navigateur bloque le microphone. Veuillez l’autoriser, puis réessayer.' },
	'pacifier.error.micNotFound': { en: 'Ilya can’t find a microphone. Please connect one, then try again.', fr: 'Ilya ne trouve aucun microphone. Veuillez en brancher un, puis réessayer.' },
	'pacifier.error.noAudio': { en: 'No sound came through. Can you check the microphone and try again?', fr: 'Aucun son n\u2019est parvenu. Pouvez-vous vérifier le microphone et réessayer?' },
	'pacifier.error.tooShort': { en: 'That sample was a little short. Can you sustain the fry a moment longer?', fr: 'Cet échantillon était un peu court. Pouvez-vous prolonger la friture un instant de plus?' }, // RULED by Dann 2026-12-28, 06:51 UTC (« prolonger »).
	'pacifier.error.default': { en: 'Ilya couldn’t read that take. Please record it again.', fr: 'Ilya n’a pas pu lire cette prise. Veuillez la refaire.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	// One tap begins (row 2d part 3). Both strings drafted by Code in
	// report-code-sing-first-then-fry_r1_2026-09-30.md and RATIFIED by Dann
	// 2026-09-30 22:16. `pacifier.ready` (UNUSED SINCE N.199) was the wheel's pointer caption; {v}
	// stays mid-sentence in French, per the 2026-08-12 ruling.
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the vowel wheel is deleted and nothing reads this key. Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'pacifier.wheelAria': { en: 'Vowel calibration. Tap a vowel to begin, tap again to cancel, long-press to skip.', fr: 'Calibration des voyelles. Touchez une voyelle pour commencer, touchez-la de nouveau pour annuler, appuyez longuement pour l\u2019ignorer.' },
	// UNUSED SINCE N.199 (Step 8, Dann 2026-11-14 21:03): the vowel wheel is deleted and nothing reads this key. Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'pacifier.ready': { en: 'Tap {v} to begin.', fr: 'Touchez {v} pour commencer.' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": no title above the sheet). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.summary.title': { en: 'Profile summary', fr: 'Sommaire du profil' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": the ledes left). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.summary.savedLede': { en: 'Your profile is saved on this device. You can keep refining any reading below.', fr: 'Votre profil est enregistré sur cet appareil. Vous pouvez continuer à affiner n\u2019importe quelle lecture ci-dessous.' },
	// UNUSED SINCE N.203 lane 60 Step 5 (the summary became "Your vowel space": the ledes left). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.summary.progressLedeSuffix': { en: 'vowels sampled. Review each reading and re-take anything uncertain before you finish.', fr: 'voyelles échantillonnées. Passez en revue chaque lecture et refaites tout ce qui est incertain avant de terminer.' },
	// N.203 lane 60 Step 2: the VOICE pane at rest. Every word below is RATIFIED by Dann 2026-11-16 (English sheet r2 lines 1 to 8, with the 01:28, 01:35, and 02:07 amendments; French sheet r1), character for character.
	'calib.pane.none': { en: 'Record the seven core vowels, and Ilya builds your resonance profile. Or choose a voice type, and Ilya uses research-based values for the voice type you chose.', fr: 'Captez les sept voyelles de base, et Ilya établit votre profil de résonances. Ou choisissez un type de voix, et Ilya utilise des valeurs fondées sur la recherche pour le type de voix que vous avez choisi.' },
	'calib.pane.typedGeneric': { en: 'Ilya is using research-based values for a {voiceType} voice. Record the seven core vowels to make your findings your own.', fr: 'Ilya utilise des valeurs fondées sur la recherche pour le type de voix {voiceType}. Captez les sept voyelles de base pour que vos constats reposent sur votre propre voix.' },
	// UNUSED SINCE LANE 71 (QUEUE row 167: all eight declared types have a placeholder profile, so the pane has no "typed, no generic values" state; "Not sure" has its own sentence). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.pane.typedNone': { en: 'Ilya has no generic values for a {voiceType} voice yet, so it works from your own vowels. Record them to begin.', fr: 'Ilya n\u2019a pas encore de valeurs par défaut pour une voix de {voiceType}; il travaille donc à partir de vos propres voyelles. Captez-les pour commencer.' },
	// RATIFIED by Dann 2026-11-19 11:59 (`docs/sessions/ratified-voice-type-stand-ins_2026-11-19.md`, section 8), replacing the earlier text whole: "Not sure" takes no starting profile, so the sentence invites a sample and offers a voice type.
	'calib.pane.notSure': { en: 'Not knowing is a fine answer. Record the seven core vowels in vocal fry, and Ilya works from your own voice, which also gives you information as you work out your own voice type. Or choose a voice type, and Ilya uses research-based values for it.', fr: 'Ne pas savoir est une réponse valable. Captez les sept voyelles de base en friture vocale, et Ilya travaille à partir de votre propre voix, ce qui vous donne aussi des informations pendant que vous cernez votre propre type de voix. Ou choisissez un type de voix, et Ilya utilise des valeurs fondées sur la recherche pour celui-ci.' },
	'calib.pane.fills': { en: 'Your profile is built from your seven core vowels. From those seven, Ilya synthesizes {vowels} until you record them too.', fr: 'Votre profil est établi à partir de vos sept voyelles de base. À partir de celles-ci, Ilya synthétise {vowels} jusqu’à ce que vous les captiez aussi.' },
	'calib.pane.fillsOne': { en: 'Your profile is built from your seven core vowels. From those seven, Ilya synthesizes {vowels} until you record it too.', fr: 'Votre profil est établi à partir de vos sept voyelles de base. À partir de celles-ci, Ilya synthétise {vowels} jusqu’à ce que vous la captiez aussi.' },
	// UNUSED SINCE LANE 68 (the four keys `calib.pane.coreGeneric`, `coreGenericOne`, `core`, and `coreOne`: below five stable core vowels one sentence serves every type, `calib.pane.belowCore`). Kept and marked in place, with their ratified French, the way this file's other retired strings are. Lane 67 (Dann 2026-11-17 23:31; RATIFIED 2026-11-18 10:49): under five of the six core vowels. {n} is the core count, {m} is 5 minus {n}.
	// Lane 68 (Dann 2026-11-18 13:57 and 14:00; RATIFIED 13:53 to 14:00, English and French, brief r2 section 5): under five stable core vowels, for every type. {n} is the stable core count, {m} is 5 minus {n}, {vowels} the stable core vowels sampled in roster order; with none the list and its parentheses are left out (`voice-pane.ts`).
	'calib.pane.all': { en: 'You have recorded all ten vowels. Your resonance profile is complete.', fr: 'Vous avez capté les dix voyelles. Votre profil de résonances est complet.' },
	'calib.pane.door.record': { en: 'Record your vowels', fr: 'Capter vos voyelles' },
	'calib.pane.door.carryOn': { en: 'Carry on recording', fr: 'Continuer la captation' },
	'calib.pane.door.again': { en: 'Record your vowel again', fr: 'Capter de nouveau votre voyelle' }, // RULED by Dann 2026-12-28, 06:54 UTC.
	'calib.pane.door.space': { en: 'Your vowel space', fr: 'Votre espace vocalique' },
	'calib.pane.door.describe': { en: 'Describe your voice', fr: 'D\u00e9crire votre voix' },
	'calib.pane.door.insights': { en: 'What INSIGHTS shares, and how', fr: 'Ce que disent les REMARQUES, et comment' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'calib.pane.chooseType': { en: 'Choose a voice type', fr: 'Choisir un type de voix' },
	// Lane 113 (brief A1 r2 item 5, DESK DEFAULT): the first line of "What INSIGHTS shares, and how", as `calib.characteristics.lede` opens "Describe your voice". Read by `voice/InsightsShares.svelte`. French RULED by Dann, 2026-12-08 (his wording, « la façon dont ils présentent »); English a DESK DEFAULT.
	'calib.insights.lede': { en: 'These answers shape what INSIGHTS comments on and how it presents each comment. Change them anytime.', fr: 'Ces réponses déterminent ce que les REMARQUES commentent et la façon dont elles présentent chaque commentaire. Modifiez-les à tout moment.' },
	// Sheet line 25, RATIFIED by Dann 2026-11-16 01:13 and 01:20 (English sheet r2, French sheet r1).
	'calib.summary.backToTen': { en: 'Back to the ten vowels', fr: 'Retour aux dix voyelles' },
	'calib.summary.finishButton': { en: 'Finish', fr: 'Terminer' },
	'calib.summary.resetConfirm': { en: 'This clears every reading saved for this voice. Start fresh?', fr: 'Ceci efface toutes les lectures enregistrées pour cette voix. Recommencer?' },
	'calib.summary.startFreshButton': { en: 'Start fresh', fr: 'Recommencer' },
	'calib.summary.keepProfileButton': { en: 'Keep my profile', fr: 'Conserver mon profil' },
	'calib.summary.startOverButton': { en: 'Start over', fr: 'Tout recommencer' },
	// UNUSED SINCE N.203 lane 61 Step 2 (the characteristics screen left the takeover; the stations name themselves with `calib.pane.door.*`). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.characteristics.title': { en: 'Voice characteristics', fr: 'Caractéristiques vocales' },
	// Lane 113 (brief A1 r2 item 8, DESK DEFAULT): "simply" and « simplement » dropped; nothing else changed. French RULED by Dann, 2026-12-08; English a DESK DEFAULT.
	'calib.characteristics.lede': { en: 'These optional values sharpen MELODY and INSIGHTS. Any field can stay blank; where a value is missing, the analysis stays broad for that dimension.', fr: 'Ces valeurs facultatives précisent le CHANT et les REMARQUES. Tout champ peut rester vide. Là où une valeur manque, l\u2019analyse demeure générale sur ce point.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'calib.characteristics.rangeHeading': { en: 'Range', fr: 'Étendue' },
	'calib.characteristics.rangeLowLabel': { en: 'Lowest comfortable note', fr: 'Note la plus grave confortable' },
	'calib.characteristics.rangeHighLabel': { en: 'Highest comfortable note', fr: 'Note la plus aiguë confortable' },
	'calib.characteristics.rangeInvertedNote': { en: 'The lowest note is set above the highest.', fr: 'La note la plus grave est placée au-dessus de la plus aiguë.' },
	'calib.characteristics.tessituraHeading': { en: 'Comfortable working zone', fr: 'Zone de travail confortable' },
	'calib.characteristics.tessituraHint': { en: 'Where you live, not your edges.', fr: 'Dans votre zone de confort, et non aux extrémités de votre étendue.' },
	'calib.characteristics.tessituraLowLabel': { en: 'Working zone floor', fr: 'Plancher de la zone de travail' },
	'calib.characteristics.tessituraHighLabel': { en: 'Working zone ceiling', fr: 'Plafond de la zone de travail' },
	'calib.characteristics.tessituraInvertedNote': { en: 'The working zone\'s floor is set above its ceiling.', fr: 'Le plancher de la zone de travail est placé au-dessus de son plafond.' },
	'calib.characteristics.passaggioHeading': { en: 'Passaggio', fr: '*Passaggio*' },
	'calib.characteristics.passaggioHint': { en: 'The zona lies between two turns, a lower and an upper. Enter both to flag it; with either blank it stays unmarked, which does not mean it is absent.', fr: 'La *zona* se situe entre deux événements vocaux acoustiques, l\u2019un inférieur et l\u2019autre supérieur. Saisissez les deux pour la signaler. Si l\u2019un des deux reste vide, elle demeure non marquée, ce qui ne veut pas dire qu\u2019elle est absente.' },
	'calib.characteristics.passaggioPrimaryLabel': { en: 'Primo passaggio', fr: '*Primo passaggio*' },
	'calib.characteristics.passaggioSecondaryLabel': { en: 'Secondo passaggio', fr: '*Secondo passaggio*' },
	// UNUSED SINCE N.203 lane 61 Step 2 (the characteristics screen left the takeover; the stations name themselves with `calib.pane.door.*`). Kept and marked in place, with its ratified French, the way this file's other retired strings are.
	'calib.characteristics.doneButton': { en: 'Done', fr: 'Terminé' },

	// ── Voice profile pane (N.22 extraction; French placeholder = English
	//    verbatim except profile.withheld.*, which carries Dann's own French,
	//    migrated verbatim from the old inline WITHHELD_COPY object) ──────
	'profile.subtitleNamed': { en: 'Resonance profile: a map of {voice}\u2019s resonances', fr: 'Profil de résonances\u00a0: une carte des résonances de la voix \u00ab\u00a0{voice}\u00a0\u00bb' },
	// Lane 171, RULED by Dann 2026-12-20 18:29 UTC (card, option C): no voice values at all, so no map to claim. Fits one line in capitals at desktop width, EN and FR.
	'profile.subtitleNoVoice': { en: 'Your resonances can appear here. In VOICE, intone your vowels in fry or choose a voice type.', fr: 'Vos résonances pourront paraître ici. Dans VOIX\u00a0: voyelles en friture ou type de voix.' },
	'profile.subtitleYours': { en: 'Resonance profile: a map of your voice\u2019s resonances', fr: 'Profil de résonances\u00a0: une carte des résonances de votre voix' },
	// QUEUE row 166, RATIFIED by Dann 2026-11-10 (12:54 to 12:59): printed in place of the two above when the voice has only placeholder values (`melody/subtitle.ts`).
	'profile.subtitlePlaceholder': { en: 'Resonance profile: research-based values for a {voiceType} voice. These are not yet your personal resonances.', fr: 'Profil de résonances\u00a0: des valeurs fondées sur la recherche pour le type de voix {voiceType}. Ce ne sont pas encore vos résonances personnelles.' },
	'profile.count.1': { en: 'One', fr: 'Une' },
	'profile.count.2': { en: 'Two', fr: 'Deux' },
	'profile.count.3': { en: 'Three', fr: 'Trois' },
	'profile.count.4': { en: 'Four', fr: 'Quatre' },
	'profile.count.5': { en: 'Five', fr: 'Cinq' },
	'profile.count.6': { en: 'Six', fr: 'Six' },
	'profile.count.7': { en: 'Seven', fr: 'Sept' },
	'profile.count.8': { en: 'Eight', fr: 'Huit' },
	'profile.count.9': { en: 'Nine', fr: 'Neuf' },
	'profile.count.10': { en: 'Ten', fr: 'Dix' },
	'profile.statusSetPlain': { en: 'Your profile is now set.', fr: 'Votre profil est maintenant établi.' },
	// Lane 113 (brief A1 r2 item 7, DESK DEFAULT): MELODY's count takes the VOICE pane's verb from five stable core vowels, "recorded" / « capté »
	// (`calib.pane.*`); these two reach the singer only when the profile is personal (`melody/profile-status.ts`). Was "measured" / « mesurée ». French RULED by Dann, 2026-12-08; English a DESK DEFAULT.
	'profile.statusSetMeasuredPlural': { en: 'Your profile is now set with {count} vowels recorded.', fr: 'Votre profil est maintenant établi, avec {count} voyelles captées.' },
	// RATIFIED by Dann 2026-11-19 09:25 (plural) and 2026-11-20 17:17 (singular): the sentence names VOICE, which is a link on the blank page, and no direction.

	// ── List separators (N.34) ───────────────────
	//    listSep hardcoded English joins. French takes no serial comma,
	//    so its pair and final joins are the same word. The medial is
	//    keyed although it is invariant, on the tab bar's precedent above.
	'profile.provisional.listSepPair': { en: ' and ', fr: ' et ' },
	'profile.provisional.listSepFinal': { en: ', and ', fr: ' et ' },
	'profile.provisional.listSepMedial': { en: ', ', fr: ', ' },
	// The MELODY page's blank state, RATIFIED by Dann 2026-11-19 09:25. Its ask is one of the three `insights.silence.*` lines, chosen by what the page is missing. Replaces `profile.emptyState` (Sheet line 30, 2026-11-16) and `profile.lede`.
	'profile.blank': { en: 'MELODY marks your own resonances as it draws your score.', fr: 'Le CHANT trace votre partition en y marquant vos propres résonances.' },
	// RETIRED FROM MARKUP by row 47 (Dann's ruling of 2026-10-08, 01:11 to 01:20)
	// and DRAWN BY NOTHING since: both tabs now say it in one quiet line, the five
	// `octave.*` keys below. The copy was approved by Dann on 2026-07-18 and is
	// kept as the record, not deleted.
	'profile.octaveNotice': { en: 'This voice line is notated in treble clef but sits an octave above the range you gave, so it\'s being read an octave lower to match your voice, as lower voices often sing treble parts. Check the score\'s clef if that\'s not right.', fr: 'Cette ligne vocale est notée en clé de sol, mais se situe une octave au-dessus de l\u2019étendue que vous avez indiquée. Elle est donc lue une octave plus bas pour correspondre à votre voix, comme les voix graves chantent souvent des parties en clé de sol. Vérifiez la clé de la partition si ce n\u2019est pas le cas.' },
	// ── The voice line read an octave up or down for the singer's range (row 47) ──
	//    RATIFIED by Dann 2026-10-08 01:20, in this wording, for both tabs. The line
	//    reads: a circled 8, the state sentence, a middle dot, the tap. French
	//    carries the typographic apostrophe.
	'octave.readLower': { en: 'Voice line read an octave lower, for your range', fr: 'Ligne vocale lue une octave plus bas, pour votre étendue' },
	'octave.readHigher': { en: 'Voice line read an octave higher, for your range', fr: 'Ligne vocale lue une octave plus haut, pour votre étendue' },
	'octave.asWrittenState': { en: 'Voice line as written', fr: 'Ligne vocale telle qu\u2019\u00e9crite' },
	'octave.toAsWritten': { en: 'As written', fr: 'Telle qu\u2019\u00e9crite' },
	'octave.toForRange': { en: 'Read for your range', fr: 'Lire pour votre étendue' },
	// Lane 180: a man's voice type with no range typed. Both RULED by Dann 2026-12-21 22:13 UTC.
	'octave.readLowerVoiceType': { en: 'These notes sit an octave below the printed page, where your voice type sings them. Ilya places them there so that what it tells you matches your voice. To see the notes as printed, choose As written.', fr: 'Ces notes sont placées une octave sous leur hauteur imprimée, là où votre type de voix les chante. Ilya les place ainsi pour que ce qu\u2019il vous indique corresponde à votre voix. Pour voir les notes telles qu\u2019imprimées, choisissez «\u00a0Telle qu\u2019écrite\u00a0».' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	// Lane 195: a song that changes clef, where only one clef's bars take the octave (the Varangian Guest and its chorus). Two sentences: which notes,
	// then where Ilya writes them. Paper has no As written button, so each second sentence has a `Print` form without it.
	// A low voice, drawn in bass clef: RULED by Dann 2026-12-25 03:58 UTC, EN and FR (`tradition`, then `atPitchBass`).
	'octave.tradition': { en: 'Notation tradition writes treble-clef notes for your voice that you are meant to sing an octave below their printed values.', fr: 'La tradition veut que l\u2019on note en clé de sol, pour votre voix, des notes que vous devez chanter une octave sous leur hauteur imprimée.' },
	'octave.atPitchBass': { en: 'Ilya writes them at pitch on an F clef by default, unless you choose As written to restore their printed values.', fr: 'Par défaut, Ilya les écrit à leur hauteur réelle, en clé de fa, à moins que vous ne choisissiez «\u00a0Telle qu\u2019écrite\u00a0» pour rétablir leur hauteur imprimée.' },
	'octave.atPitchBassPrint': { en: 'Ilya writes them at pitch on an F clef.', fr: 'Ilya les écrit à leur hauteur réelle, en clé de fa.' },
	// Its three companions, with `restore` after each on screen: A, a low voice whose song stays in treble (after `tradition`); B, a typed range;
	// C, a bass clef that a high voice chose. RULED by Dann 2026-12-25 04:58 UTC, EN and FR.
	'octave.atPitchOttava': { en: 'Ilya writes them at pitch, with a small 8 below the treble clef.', fr: 'Ilya les écrit à leur hauteur réelle, avec un petit 8 sous la clé de sol.' },
	'octave.trebleFitsLower': { en: 'The notes printed in treble clef fit your range better an octave lower, so Ilya writes them there.', fr: 'Les notes imprimées en clé de sol conviennent mieux à votre étendue une octave plus bas\u00a0: Ilya les écrit donc à cette hauteur.' },
	'octave.trebleFitsHigher': { en: 'The notes printed in treble clef fit your range better an octave higher, so Ilya writes them there.', fr: 'Les notes imprimées en clé de sol conviennent mieux à votre étendue une octave plus haut\u00a0: Ilya les écrit donc à cette hauteur.' },
	'octave.bassFitsLower': { en: 'The notes printed in bass clef fit your range better an octave lower, so Ilya writes them there.', fr: 'Les notes imprimées en clé de fa conviennent mieux à votre étendue une octave plus bas\u00a0: Ilya les écrit donc à cette hauteur.' },
	'octave.bassFitsHigher': { en: 'The notes printed in bass clef fit your range better an octave higher, so Ilya writes them there.', fr: 'Les notes imprimées en clé de fa conviennent mieux à votre étendue une octave plus haut\u00a0: Ilya les écrit donc à cette hauteur.' },
	'octave.chosenBass': { en: 'The treble-clef notes have moved an octave lower to match the bass clef you chose.', fr: 'Les notes de la clé de sol sont descendues d\u2019une octave pour correspondre à la clé de fa que vous avez choisie.' },
	'octave.restore': { en: 'To restore their printed values, please choose As written.', fr: 'Pour rétablir leur hauteur imprimée, veuillez choisir «\u00a0Telle qu\u2019écrite\u00a0».' },
	// Two rare forms that A and C are not true for: a treble clef without the 8, and the 8-below clef chosen. RULED by Dann 2026-12-26, EN and FR: `atPitch`
	// 06:48 UTC, `chosenOttava` 06:49 UTC, and with it `chosenBass`, its twin, in the same words.
	'octave.atPitch': { en: 'Ilya writes them at pitch.', fr: 'Ilya les écrit à leur hauteur réelle.' },
	'octave.chosenOttava': { en: 'The treble-clef notes have moved an octave lower to match the clef you chose.', fr: 'Les notes de la clé de sol sont descendues d\u2019une octave pour correspondre à la clé que vous avez choisie.' },
	'octave.toForVoiceType': { en: 'Where your voice sings it', fr: 'Là où votre voix les chante' },
	// The same note on paper (coordinator, 2026-12-21 22:34 UTC): its last sentence names a button paper lacks, so print leaves it out. Screen wording untouched.
	'octave.readLowerVoiceTypePrint': { en: 'These notes sit an octave below the printed page, where your voice type sings them. Ilya places them there so that what it tells you matches your voice.', fr: 'Ces notes sont placées une octave sous leur hauteur imprimée, là où votre type de voix les chante. Ilya les place ainsi pour que ce qu\u2019il vous indique corresponde à votre voix.' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	'profile.scoreRegionAria': { en: 'Melody', fr: 'Chant' },
	'profile.scorePageAria': { en: 'Score page {n} of {total}', fr: 'Page {n} sur {total} de la partition' },
	'profile.notesPageAria': { en: 'Analysis notes', fr: 'Notes d\u2019analyse' },
	'profile.emptyStateAria': { en: 'Voice profile', fr: 'Profil vocal' },
	'profile.withheld.heading': { en: 'Ilya doesn’t know your voice yet', fr: 'Ilya ne connaît pas encore votre voix' },
	'profile.withheld.lede': { en: 'To see how this song fits your voice, please choose a voice type in VOICE, or record your seven core vowels.', fr: 'Pour voir comment cette pièce convient à votre voix, veuillez choisir un type de voix dans VOIX ou y capter vos sept voyelles de base.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// ── NotePicker (N.50) ─────────────────
	//    Scope B, ruled by Dann E.43: the three aria-labels, Clear, the
	//    empty readout, and the five accidental options. The accidental
	//    OPTIONS carry no glyph: a native iOS picker wheel ignores CSS, so
	//    the glyph could be neither kerned nor set in the notation font,
	//    and a word reads better on a wheel than a mis-set symbol.
	//    French adopted from GuideContent.svelte, which names this exact
	//    control: "choisissez la lettre, l'altération et l'octave".
	//    dièse, bécarre and double dièse are COINED, E.43.
	'notePicker.letterAria':      { en: 'Note letter', fr: 'Lettre de la note' },
	'notePicker.accidentalAria':  { en: 'Accidental',  fr: 'Altération' },
	'notePicker.octaveAria':      { en: 'Octave',      fr: 'Octave' },
	'notePicker.clear':           { en: 'Clear',       fr: 'Effacer' },
	'notePicker.empty':           { en: 'No note set', fr: 'Aucune note définie' },
	'notePicker.acc.doubleFlat':  { en: 'double flat',  fr: 'double bémol' },
	'notePicker.acc.flat':        { en: 'flat',         fr: 'bémol' },
	'notePicker.acc.natural':     { en: 'natural',      fr: 'bécarre' },
	'notePicker.acc.sharp':       { en: 'sharp',        fr: 'dièse' },
	'notePicker.acc.doubleSharp': { en: 'double sharp', fr: 'double dièse' },
	// N.55a/N.55b (Dann's ruling, E.47; French ratified by Dann, E.47).
	// %s is the file name, substituted with .replace('%s', ...) at the
	// call site, the convention 'upload.err.xmlRootIs' already uses.
	// QUEUE row 95 (ratified by Dann 2026-10-14 16:36). This string carries no
	// %s slot any more, so the .replace('%s', ...) at the call site is a no-op.
	// Row 125 (ratified by Dann 2026-10-19 22:25): the second sentence is true before and after words arrive.
	'upload.banner.noLyrics': { en: 'This score has no words in it. Paste the poem into POEM, and Ilya places its words under the notes, one syllable per note. Select a note to move a syllable.', fr: 'Cette partition n’a pas de paroles. Collez le poème dans le champ POÈME, et Ilya en placera les mots sous les notes, à raison d’une syllabe par note. Sélectionnez une note pour déplacer une syllabe.' }, // RULED by Dann 2026-12-28, 06:57 UTC. 2026-12-28, follows the rulings of 06:57 and 07:00 UTC; « Sélectionnez » not shown to Dann.
	// Row 95: the same courtesy message for a scan or photograph, where the
	// print may well carry words that Ilya does not read. Chosen by
	// noLyricsNoticeKey (lib/score/ingestion/ingest.ts).
	'upload.banner.noLyricsScan': { en: 'Ilya read the notes, but not the lyrics underneath. Paste the poem into POEM, and Ilya places its words under the notes. To move a syllable, use the Loupe’s SYLLABLES controls.', fr: 'Ilya a lu les notes, mais pas les paroles en dessous. Collez le poème dans le champ POÈME, et Ilya en placera les mots sous les notes. Pour déplacer une syllabe, utilisez les commandes SYLLABES de la loupe.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	// DRAFT, EN AND FR, NOT RULED (N.204, k-D3): a page homr could not read, twice, while the others were.
	'upload.banner.pageUnread': { en: 'Ilya could not read page {pages} of your scan, so its music and words are missing here. The other pages are in place. To try again, add the file once more.', fr: 'Ilya n’a pas pu lire la page {pages} de votre partition numérisée : sa musique et ses paroles manquent ici. Les autres pages sont en place. Pour réessayer, ajoutez le fichier de nouveau.' },
	'upload.banner.pagesUnread': { en: 'Ilya could not read pages {pages} of your scan, so their music and words are missing here. The other pages are in place. To try again, add the file once more.', fr: 'Ilya n’a pas pu lire les pages {pages} de votre partition numérisée : leur musique et leurs paroles manquent ici. Les autres pages sont en place. Pour réessayer, ajoutez le fichier de nouveau.' },
	// N.135 stage 2b, brief r5 step 2: a scan whose printed words were read on
	// some systems and not others. RATIFIED by Dann, EN and FR, 2026-10-28 23:12;
	// the single bar 2026-10-29 00:00 (`docs/sessions/ratified-banner-words-partly-read_2026-10-28.md`).
	// {bars} is «23 to 30», «23 to 30 and 41 to 48», «4, 9 to 12, and 39»
	// (`barsText`, lib/score/bar-ranges.ts); apostrophes U+2019. Chosen by
	// scanNotice, only for a scan the reader read with the hidden switch on.
	'upload.banner.wordsPartlyRead': { en: 'Ilya’s reading of printed words is still imperfect; it could not read the words in bars {bars}. Choose a bar to see your score’s print there and fill the missing words. Check every word against your score.', fr: 'Ilya lit encore imparfaitement les paroles imprimées et n’a pas pu lire celles des mesures {bars}. Choisissez une mesure pour la voir telle qu’imprimée et compléter les paroles manquantes. Vérifiez chaque mot sur votre partition.' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	'upload.banner.wordsPartlyReadOne': { en: 'Ilya’s reading of printed words is still imperfect; it could not read the words in bar {bar}. Choose the bar to see your score’s print there and fill the missing words. Check every word against your score.', fr: 'Ilya lit encore imparfaitement les paroles imprimées et n’a pas pu lire celles de la mesure {bar}. Choisissez la mesure pour la voir telle qu’imprimée et compléter les paroles manquantes. Vérifiez chaque mot sur votre partition.' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	// A chorus takes over from the soloist, and Ilya ends the singer's part there (Dann 2026-12-26 07:07 UTC, "leave the
	// chorus out"). {bar} is the song's first bar of the chorus. Wording RULED by Dann 2026-12-26 08:22 UTC, EN and FR; `chorus.label` 2026-12-28 02:24 UTC.
	// "From the solo line" in `chorus.leftOut` is Dann's (2026-12-28 02:24 UTC); its French was shown to Dann and stands (02:28 UTC).
	'chorus.leftOut': { en: 'At bar {bar}, a chorus takes over from the solo line in your score, so Ilya ends your part there. If you sing the chorus too, bring it back.', fr: 'À la mesure {bar}, un chœur prend le relais de la ligne soliste dans votre partition\u00a0: Ilya y termine donc votre partie. Si vous chantez aussi le chœur, rétablissez-le.' },
	'chorus.bringBack': { en: 'Bring it back', fr: 'Rétablir le chœur' },
	'chorus.kept': { en: 'From bar {bar}, your part follows the top line of your score.', fr: 'À partir de la mesure {bar}, votre partie suit la ligne supérieure de votre partition.' },
	'chorus.leaveOut': { en: 'Leave the chorus out', fr: 'Retirer le chœur' },
	'chorus.label': { en: 'The chorus', fr: 'Le chœur' },
	// Cloud-lane-88, round 3. The record a verse carries when its slur gate failed: ONE sentence, the words RATIFIED by Dann 2026-11-24 21:43 in both languages.
	// {n} is the verse's syllables and {m} its sung notes, the two counts a singer can make on her own page. Not a derived figure.
	// Row 227, lane 196 (2026-12-24). RULED by Dann 2026-12-26 06:47 UTC, EN and FR. "Non-Cyrillic" holds: a second line in Cyrillic, Ukrainian say, doesn't raise it
	// (`omr/other-lines.ts`, `omr/underlay-script.ts`).
	'upload.banner.otherLines': { en: 'Your score prints its words in more than one language. Ilya transcribed the Russian line and ignored the other, non-Cyrillic text.', fr: 'Votre partition donne les paroles en plusieurs langues. Ilya a transcrit la ligne en russe et a ignoré le reste du texte, qui n’est pas en cyrillique.' },
	'upload.banner.slurEvidenceUnchecked': { en: 'This verse has {n} syllables for {m} sung notes, and its slurs do not account for the difference. Ilya has left the words where your score prints them rather than choose which notes carry a melisma. Check the melismas here.', fr: 'Ce couplet compte {n} syllabes pour {m} notes chantées, et ses liaisons de phrasé n’expliquent pas l’écart. Ilya laisse donc les paroles telles qu’imprimées dans votre partition, plutôt que de choisir quelles notes portent un mélisme. Vérifiez les mélismes ici.' },
	// N.65 ship B. `station.syllables` IS DELETED. Dann ruled the SYLLABLES
	// header away on 2026-08-21 and its text became the first element under
	// SHIFT LYRICS. Checked before deleting, the way ship A checked its six:
	// `SyllableStation.svelte`'s `<h3>` was the only consumer in the tree,
	// and no test and no end-to-end spec named it.
	// N.112. `station.textChanged` IS DELETED, en 'Text changed' and fr
	// 'Texte modifié', ratified by Dann 2026-08-14. It labelled the Underlay
	// station's drift count, and drift retires with N.112: a seat follows its
	// word now, so nothing is left to report. Its only consumer was
	// `SyllableStation.svelte`, checked before deleting the way N.65 ship B
	// checked its own six. The register it established survives in the two
	// notes below, which cite it.
	// N.55b Shift Lyrics. English ADOPTED verbatim from Finale's own manual
	// (`e46-n55b-click-assignment-design_2026-08-13.md` §8; cross-verified,
	// `ILYA-REGISTER_2026-08-11.md`). French COINED and ratified by Dann,
	// 2026-08-14: Finale's French localization could not be confirmed (its
	// Lyrics-tool chapter at finalemusic.fr refuses WebFetch, robots.txt).
	// Reuses the register already ratified at 'station.textChanged' (texte).
	// Rotate syllables was ratified in the same pass but is PARKED, dropped
	// from N.55b's active scope (no selection UI exists to drive it), so it
	// has no key here; add one only if it is ever un-parked.
	'shiftLyrics.title': { en: 'Shift Lyrics', fr: 'Décaler les paroles' },
	'shiftLyrics.toEndOfLyric': { en: 'to the End of the Lyric', fr: 'jusqu’à la fin du texte' },
	'shiftLyrics.toNextOpenNote': { en: 'to the Next Open Note', fr: 'jusqu’à la prochaine note libre' },
	// Direction is icon-only in the UI (arrows), never visible text, per
	// Dann's ruling, 2026-08-14. These two strings exist ONLY as aria-label
	// text for screen readers; nothing renders them.
	'shiftLyrics.forwardAria': { en: 'Forward', fr: "Vers l'avant" },
	'shiftLyrics.backAria': { en: 'Back', fr: "Vers l'arrière" },
	// N.27 / N.55b storage (R5). COINED, ratified by Dann, 2026-08-14, one
	// correction along the way: "lorsque", not "si" — leaving the page WILL
	// lose the work, it is not conditional, and the English already said
	// "when". Reuses 'enregistré' (calib.summary.savedLede) and
	// 'syllabe' (upload.banner.noLyrics). THE SAVE DOES NOT SWALLOW ITS
	// EXCEPTION (`savePairings`, pairings.ts): 'no-storage' and 'write-failed' share
	// storage.saveFailed.generic, Dann's own collapse. Quota HAD its own line
	// here, 'storage.saveFailed.quota'; N.67 step 6 replaced it at the render
	// site with 'storage.quotaFull', which says the same thing about the whole
	// song rather than about the pairing map alone and carries the figures, and
	// DANN RULED IT DELETED 2026-08-18. Load's reasons now split rather than
	// share: see 'song.unreadable' and 'song.newerIlya' below.
	// THE WORDS BELOW ARE DANN'S OWN, 2026-12-25 04:06 UTC, and the French is approved by Dann. They speak of the whole song, which is what is lost.
	'storage.saveFailed.generic': { en: 'WARNING: Ilya can’t save this song. If you close this tab, you will lose your latest changes. To keep your file, please choose Export this song.', fr: 'ATTENTION\u00a0: Ilya ne peut pas enregistrer cette pièce. Si vous fermez cet onglet, vous perdrez vos dernières modifications. Pour garder votre fichier, veuillez choisir Exporter cette pièce.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// N.67 step 6, THE SWEEP. Design §4's failure handling, finalized in both
	// languages. **Ratified by Dann as a whole table, 2026-08-18, French seen
	// first, before a word of it entered the tree.** Singer-facing copy says
	// "your songs" and never "binder", which is a ratified DEVIATION from §4's
	// draft prose. Nothing is coined: 'chant' and 'bibliothèque' are already
	// ratified in this file, and every other word is ordinary.
	//
	// FOUR NEW HARD-SPACE SITES, all French colons: storage.quotaFull,
	// storage.quotaNumbers, storage.partialLoss, and collide.title's revision.
	// The English colons carry an ordinary space, which is this file's own
	// English practice ('inspector.notationDefault' sets it).
	//
	// TYPOGRAPHY: the ratified table was written with straight apostrophes and
	// this file has used the typographic ’ for every possessive and elision
	// since 'storage.saveFailed'. The character was matched to the tree rather
	// than to the table, which is a change of glyph and not of wording.
	// **RATIFIED BY DANN 2026-08-18**, after the fact and on the record.
	'storage.quotaFull': { en: 'Ilya could not save: this browser’s storage is full. Your work is still on screen. Export your songs now to keep them, or free space and try again.', fr: 'Ilya n’a pas pu enregistrer\u00a0: le stockage de ce navigateur est plein. Votre travail est toujours à l’écran. Exportez vos pièces maintenant pour les conserver ou libérez de l’espace et réessayez.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// Appended to the line above, and ONLY where `navigator.storage.estimate()`
	// returned real figures. A notice that says "of undefined" is worse than a
	// notice that says nothing about size at all.
	'storage.quotaNumbers': { en: 'Storage: %s of %s used.', fr: 'Stockage\u00a0: %s utilisés sur %s.' },
	// Shown ONCE per device, when `navigator.storage.persisted()` reports false.
	// Design §4 is honest about what detection can do: a full eviction takes
	// localStorage, IndexedDB, and the Cache API together, so nothing survives
	// to detect it with. This is the warning BEFORE, not a report after.
	'storage.evictionRisk': { en: 'Your browser may delete your songs if you don’t open Ilya for a while. To ensure a saved copy, please export them.', fr: 'Votre navigateur pourrait supprimer vos pièces si vous n’ouvrez pas Ilya pendant un certain temps. Pour vous assurer d’en avoir une copie, veuillez les exporter.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// The partial-loss oddity: the pointer in localStorage names a song the
	// vault does not hold, while the vault holds others. Design §4's "plain
	// notice naming what happened".
	'storage.partialLoss': { en: 'Ilya can’t find the last song you had open. If you exported it earlier, please import that file to bring it back.', fr: 'Ilya ne trouve pas la dernière pièce que vous aviez ouverte. Si vous l’avez déjà exportée, veuillez importer ce fichier pour la retrouver.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// A record that fails validation. An export of it carries the same damage, so the way back is an earlier export, which takes this
	// song's place without a question (`importBinder`). Ruled by Dann on 25 December.
	'song.unreadable': { en: 'Ilya can’t read this song. If you exported it earlier, please import that file to bring it back.', fr: 'Ilya ne peut pas lire cette pièce. Si vous l’avez déjà exportée, veuillez importer ce fichier pour la retrouver.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// A record the BROWSER refused to read (lane 184, 2026-12-23; it replaces
	// 'storage.loadFailed', which named syllable placements only). The page shows
	// an empty song and saves nothing over the stored one. The first line
	// is drawn under the song's row in REPERTOIRE; '.open' follows it there while
	// that song is the one on screen. RULED BY DANN 2026-12-23.
	'song.readFailed': { en: 'Ilya can’t read this song just now. Please reload Ilya to try again.', fr: 'Ilya ne peut pas lire cette pièce pour l’instant. Veuillez recharger Ilya pour réessayer.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'song.readFailed.open': { en: 'Ilya can’t save anything on this page. To keep working, please start a new song or open another one.', fr: 'Ilya ne peut rien enregistrer sur cette page. Pour continuer à travailler, veuillez créer une nouvelle pièce ou en ouvrir une autre.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// A record whose `schema` exceeds what this code knows. Read-never, written
	// never. Unlike 'binder.err.newer', a reload CAN deliver a newer Ilya here,
	// because this is the app's own origin rather than a file from elsewhere.
	'song.newerIlya': { en: 'This song needs a newer version of Ilya. Please reload Ilya, then open the song again.', fr: 'Cette pièce exige une version plus récente d’Ilya. Veuillez recharger Ilya, puis ouvrir de nouveau la pièce.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// No storage at all: neither IndexedDB nor localStorage would answer. Ilya
	// runs in memory and says so rather than pretending it saved.
	'storage.none': { en: 'WARNING: Ilya can’t save in this browsing mode. If you close this tab, you will lose your work. To keep it, please export your songs, then import them in a regular window.', fr: 'ATTENTION\u00a0: Ilya ne peut pas enregistrer dans ce mode de navigation. Si vous fermez cet onglet, vous perdrez votre travail. Pour le garder, veuillez exporter vos pièces, puis les importer dans une fenêtre ordinaire.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// The library would not open (another Ilya tab holds it, or the browser refused),
	// so this tab keeps one song without its score (lane 185). RULED BY DANN
	// 2026-12-24, English and French.
	'storage.libraryClosed': { en: 'Ilya could not open your song library. Close any other Ilya tabs, then reload. Your text is kept here until then. Keep your score file too, because you will need to add it again.', fr: 'Ilya n’a pas pu ouvrir votre bibliothèque de pièces. Fermez les autres onglets d’Ilya, puis rechargez la page. D’ici là, votre texte est conservé ici. Gardez aussi le fichier de votre partition, car vous devrez l’ajouter de nouveau.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// N.67 step 1, socket §4.1. Two tabs, one song: the tab that has unsaved
	// work KEEPS it and says this. The second sentence is the whole point of
	// the notice, because the failure it replaces was silence.
	// French written 2026-08-16 and shown to Dann before this shipped.
	// 'onglet' and 'chant' are both adopted, ordinary words; nothing is coined.
	'storage.otherTab': { en: 'The version in this tab will replace the changes you made in your other Ilya tab. To protect your work, please keep each song open in only one tab.', fr: 'La version de cet onglet remplacera les modifications faites dans votre autre onglet d’Ilya. Pour protéger votre travail, veuillez garder chaque pièce ouverte dans un seul onglet.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// N.67 step 3, design §2.6. The singer's own destructive act, and the only
	// one: an upload never rebuilds. 'Recommencer' and not 'Reprendre', which
	// also means to RESUME and would read as the opposite of what this does.
	// 'partition' is the register already ratified across upload.* and meta.*.
	// French written 2026-08-16 and shown to Dann before this shipped.
	// N.67 step 5, the binder. Dann's labels, 2026-08-16: the buttons say what
	// they do rather than carrying a metaphor. 'binder' stays the file
	// extension and the internal word; 'classeur' was rejected because it reads
	// as spreadsheet in French. §8's backup framing lives in the Guide instead,
	// in prose a singer can read, which is Dann's ruling and a DIVERGENCE from
	// §8's own line that "the UI copy says backup" (recorded in STATE.md).
	'binder.export': { en: 'Export this song', fr: 'Exporter cette pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// ILYA 2027, Fable's review 2026-12-10: the file Export everything writes
	// comes back through this button, which claimed to take a song. RULED BY
	// DANN 2026-12-10; it was 'Import a song' / 'Importer un chant'.
	'binder.import': { en: 'Import a file', fr: 'Importer un fichier' },
	// The third choice, added once export existed: before it, the warning below
	// truthfully said Ilya could not keep the old song. It still cannot. The
	// singer now can.
	'binder.exportFirst': { en: 'Export this song first', fr: 'Exporter cette pièce d’abord' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// Five conditions, three sentences: to a singer, "not an archive" and "an
	// archive that is not Ilya's" are one situation, and "no songs" and
	// "damaged" are another. All three end the same way, so that none of them
	// invites the reader to infer their file was harmed by the others.
	'binder.err.notIlya': { en: 'To add a score or a poem, please use INPUT.', fr: 'Pour ajouter une partition ou un poème, veuillez utiliser ENTRÉE.' },
	// It asks for a reload since the worker fetches the page from the network first (`networkFirstPage`, `static/sw.js`). Before that a
	// reload could bring back the same Ilya (N.72, measured 2026-08-16), and this line did not offer one.
	'binder.err.newer': { en: 'This file needs a newer version of Ilya. Please reload Ilya, then import the file again.', fr: 'Ce fichier exige une version plus récente d’Ilya. Veuillez recharger Ilya, puis importer de nouveau le fichier.' },
	'binder.err.damaged': { en: 'Ilya can’t read this file, because it’s damaged. If you still have the songs, please export them again.', fr: 'Ilya ne peut pas lire ce fichier, car il est endommagé. Si vous avez toujours les pièces, veuillez les exporter de nouveau.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// A file Ilya could not MAKE; it said `damaged` before, about a file that did not exist.
	'binder.err.notMade': { en: 'Ilya couldn’t make your export file. Please try again.', fr: 'Ilya n’a pas pu créer votre fichier d’exportation. Veuillez réessayer.' },
	// Importing. An import adds songs and never touches the song you are in (Dann 2026-08-18), so the only question it raises is
	// the id collision below. The dates are ISO, YYYY-MM-DD, as `placeholderName` sets them: they read the same in both
	// languages. The first %s is the singer's own copy, the second is the file's.
	//
	// The export carries the singer's voices, personal glossary, and IPA preferences beside every song (`library/backup.ts`;
	// Dann 2026-12-10). The songs the browser refused to read, left out of the file: Dann 2026-12-23.
	'binder.unreadOne': { en: 'This export is missing one song that Ilya couldn’t read. To include it, please reload Ilya and export again.', fr: 'Il manque à cette exportation une pièce qu’Ilya n’a pas pu lire. Pour l’inclure, veuillez recharger Ilya et exporter de nouveau.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'binder.unreadMany': { en: 'This export is missing %s songs that Ilya couldn’t read. To include them, please reload Ilya and export again.', fr: 'Il manque à cette exportation %s pièces qu’Ilya n’a pas pu lire. Pour les inclure, veuillez recharger Ilya et exporter de nouveau.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'binder.exportAll': { en: 'Export everything', fr: 'Tout exporter' },
	// REVISED for N.67 step 6, walk finding W1, approved by Dann 2026-08-18. The
	// dialog never named the song it was asking about, so two collisions in a
	// row read as one stubborn dialog and, with equal dates, the singer could
	// not tell which song each answer touched. %s is the colliding song's own
	// name, or the placeholder the list draws for it when it has none.
	'collide.title': { en: 'You already have this song: %s.', fr: 'Vous avez déjà cette pièce\u00a0: %s.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'collide.body': { en: 'The song in this file has the same identity as one you already have. Yours was last changed %s. The one in this file was last changed %s. Ilya cannot undo taking the one in this file.', fr: 'La pièce de ce fichier a la même identité qu’une pièce que vous avez déjà. La vôtre a été modifiée pour la dernière fois le %s. Celle de ce fichier a été modifiée pour la dernière fois le %s. Ilya ne peut pas annuler le remplacement.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'collide.take': { en: 'Take the one in this file', fr: 'Prendre celle de ce fichier' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'collide.both': { en: 'Keep both', fr: 'Conserver les deux' },
	'collide.mine': { en: 'Keep mine', fr: 'Conserver la mienne' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// ILYA 2027: the same three answers for a VOICE that shares an id with one
	// on this device and differs from it (`library/backup.ts`). Their own keys
	// because French agrees with « voix », which is feminine: « celle »,
	// « la mienne », where the song's dialog says « celui », « le mien ». English
	// is the song dialog's, word for word. RULED BY DANN 2026-12-10.
	'collide.voice.title': { en: 'You already have this voice: %s.', fr: 'Vous avez déjà cette voix\u00a0: %s.' },
	'collide.voice.body': { en: 'The voice in this file has the same identity as one you already have. Yours was last changed %s. The one in this file was last changed %s. Ilya cannot undo taking the one in this file.', fr: 'La voix de ce fichier a la même identité qu’une voix que vous avez déjà. La vôtre a été modifiée pour la dernière fois le %s. Celle de ce fichier a été modifiée pour la dernière fois le %s. Ilya ne peut pas annuler le remplacement.' },
	'collide.voice.take': { en: 'Take the one in this file', fr: 'Prendre celle de ce fichier' },
	'collide.voice.mine': { en: 'Keep mine', fr: 'Conserver la mienne' },
	// TWO KEYS RATHER THAN A PLURAL SYSTEM. `i18n.ts` has no plural mechanism
	// and this step does not invent one. Picked on `n === 1`, which is correct
	// in French and correct in English except at zero, and zero cannot occur:
	// a binder with no songs is refused as `no-songs` before it gets here.
	'binder.importedOne': { en: 'Ilya added one song to REPERTOIRE.', fr: 'Ilya a ajouté une pièce dans RÉPERTOIRE.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'binder.importedMany': { en: 'Ilya added %s songs to REPERTOIRE.', fr: 'Ilya a ajouté %s pièces dans RÉPERTOIRE.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// ILYA 2027: the voices an import added, said after the songs' sentence,
	// on the same two-key pattern. RULED BY DANN 2026-12-10.
	'binder.importedVoiceOne': { en: 'Ilya added one voice to VOICE.', fr: 'Ilya a ajouté une voix dans VOIX.' },
	'binder.importedVoiceMany': { en: 'Ilya added %s voices to VOICE.', fr: 'Ilya a ajouté %s voix dans VOIX.' },
	// ILYA 2027, Fable's review 2026-12-10: said only when neither sentence
	// above is and nothing failed, so an import that brought glossary words or
	// IPA preferences, or replaced a voice, is not answered by silence. It names
	// nothing new. RULED BY DANN 2026-12-10.
	'binder.importedPlain': { en: 'Ilya found no new songs or voices in this file.', fr: 'Ilya n’a trouvé aucune nouvelle pièce ni aucune nouvelle voix dans ce fichier.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// The count of placements whose note the new score does not contain. They
	// are KEPT; this only says how many no longer have a note to sit on. %s is
	// the number. Twins 'station.textChanged' in restraint: a count, not alarm.
	// N.67 step 4a (Dann's ruling, 2026-08-16). THE CHIMERA WARNING. Before
	// this, a second score overwrote the song's title and file in place while
	// its placements survived onto music they were never made for. Shown only
	// when the fingerprint differs AND at least one placement would be orphaned:
	// a corrected note keeps every position, so it never asks, which is what
	// design §2.4 promised. French shown to Dann and approved 2026-08-16; no
	// colon, question mark, or exclamation, so it adds no ninth hard-space site.
	// Nothing coined: 'chant', 'partition', and 'placement' are all already
	// ratified elsewhere in this file.
	'replace.title': { en: 'This is not the same music.', fr: 'Ce n’est pas la même musique.' },
	'replace.body': { en: 'If you replace this song, you will lose its title, its score, and every syllable you placed. To keep a copy, please choose Keep this song, export it, then add your score again.', fr: 'Si vous remplacez cette pièce, vous perdrez son titre, sa partition et toutes les syllabes que vous avez placées. Pour en garder une copie, veuillez choisir Conserver cette pièce, l’exporter, puis ajouter de nouveau votre partition.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// Where the old words are not the new score's (`score-arrival.svelte.ts`), and where that score has none. RULED by Dann 2026-12-26, 07:01 to 07:02 UTC.
	'replace.bodyWords': { en: 'If you replace this song, you will lose its title, its poem, its lyrics, its score, and every syllable you placed. To keep a copy, please choose Keep this song, export it, then add your score again.', fr: 'Si vous remplacez cette pièce, vous perdrez son titre, son poème, ses paroles, sa partition et toutes les syllabes que vous avez placées. Pour en garder une copie, veuillez choisir Conserver cette pièce, l’exporter, puis ajouter de nouveau votre partition.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'replace.words.title': { en: 'Keep your words?', fr: 'Conserver votre texte?' },
	'replace.words.body': { en: 'Ilya found no words in your new score, so it can’t tell whether your poem and lyrics belong there. If the new score is another copy of the song you were working on, please keep them. If the new score is a different song, please clear them.', fr: 'Ilya n’a pas trouvé de paroles dans votre nouvelle partition et ne peut donc pas savoir si votre poème et vos paroles y correspondent. S’il s’agit d’une autre édition de la pièce sur laquelle vous travailliez, veuillez les conserver. S’il s’agit d’une autre pièce, veuillez les effacer.' }, // 2026-12-28, follows the ruling of 06:57 UTC; first sentence not shown to Dann. RULED by Dann 2026-12-28, 06:57 UTC. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	'replace.words.keep': { en: 'Keep the words', fr: 'Conserver le texte' },
	'replace.words.clear': { en: 'Clear the words', fr: 'Effacer le texte' },
	// One placement without a note, and the only placement there is.
	'replace.keep': { en: 'Keep this song', fr: 'Conserver cette pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'replace.replace': { en: 'Replace this song', fr: 'Remplacer cette pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'station.orphaned': { en: 'This score has no note for %s of the syllables you placed. To place them again, please use SYLLABLES in the Loupe.', fr: 'Cette partition n’a aucune note pour %s des syllabes que vous avez placées. Pour les replacer, veuillez utiliser SYLLABES dans la loupe.' },
	'station.orphanedOne': { en: 'This score has no note for one of the syllables you placed. To place it again, please use SYLLABLES in the Loupe.', fr: 'Cette partition n’a aucune note pour une des syllabes que vous avez placées. Pour la replacer, veuillez utiliser SYLLABES dans la loupe.' },
	// N.67 step 4b, THE LIBRARY DOOR. The surface that makes songs plural.
	// Every French word below is ADOPTED, not coined: 'chant', 'partition', and
	// 'placement' are ratified across upload.*, binder.*, and replace.*, and
	// 'Renommer', 'Supprimer', 'Enregistrer', 'Annuler' and the
	// naming-label pattern (« Nom de cette voix », agentless since walk 5) are lifted verbatim from
	// calib.switcher.*, which shipped for voice profiles. A rename and delete
	// pattern that a singer has already met should not be re-worded here.
	/* REPERTOIRE, not Songs. Both words are Dann's, ruled 2026-08-20 on his
	   walk of the silhouette ship. Neither is coined: `Repertoire` and
	   « répertoire » are already house vocabulary at `profile.scoreRegionAria`
	   ('Repertoire fit score'), `profile.lede`, and `calib.welcome.lede`.

	   THE KEY IS UNCHANGED and it is not a lie: it addresses the songs
	   feature, whose other twenty strings still speak of one song at a time
	   ('New song', 'Delete this song'), which stays correct English because a
	   repertoire is made of songs. Only the STATION's name changed, which is
	   only what Dann ruled. */
	'songs.heading': { en: 'Repertoire', fr: 'Répertoire' },
	'songs.new': { en: 'New song', fr: 'Nouvelle pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// N.201, RATIFIED by Dann 2026-11-14 20:38, English and French (*"Yes I ratify the English and French."*). REPERTOIRE's closed line. Digits in both languages (Dann 2026-11-13 11:52). Fill with `tv`.
	'songs.count.one': { en: '1 song', fr: '1 pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'songs.count.many': { en: '{n} songs', fr: '{n} pièces' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// The word a song is drawn under before it has anything to be named after.
	// A KEY AND NOT A LITERAL: it was English in the French drawer for exactly as
	// long as it took to look, because the placeholder is built in plain
	// TypeScript where the dictionary is not in hand. The module takes the word
	// as an argument instead, so it stays free of the table and still says it in
	// the singer's language.
	'songs.untitled': { en: 'Untitled', fr: 'Sans titre' },
	'songs.rename': { en: 'Rename', fr: 'Renommer' },
	'songs.delete': { en: 'Delete', fr: 'Supprimer' },
	'songs.nameLabel': { en: 'Name this song', fr: 'Nom de cette pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'songs.save': { en: 'Save', fr: 'Enregistrer' },
	'songs.cancel': { en: 'Cancel', fr: 'Annuler' },
	// %s is the song's name. The row is a button, and its own text is the name,
	// so the label says what pressing it does.
	'songs.openAria': { en: 'Open %s', fr: 'Ouvrir %s' },
	// Delete wears the same shape as every other irreversible act in Ilya: name
	// what is lost, say there is no undo, and offer the export that makes the
	// loss avoidable. %s is the song's name.
	'songs.deleteTitle': { en: 'Delete this song?', fr: 'Supprimer cette pièce?' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'songs.deleteBody': { en: 'This deletes %s from this device, with its score file and every placement it holds. Ilya cannot undo that.', fr: 'Ceci supprime %s de cet appareil, avec son fichier de partition et tous les placements qu’elle contient. Ilya ne peut pas annuler cette action.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'songs.deleteConfirm': { en: 'Delete this song', fr: 'Supprimer cette pièce' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// One notice for create, rename, and delete. All three end the same way for
	// the reason binder.err.* does: the singer must not infer damage from a
	// refusal. N.27: no save site is silent.
	'songs.err.write': { en: 'Ilya could not change your library. Nothing has changed.', fr: 'Ilya n\u2019a pas pu modifier votre biblioth\u00e8que. Rien n\u2019a \u00e9t\u00e9 modifi\u00e9.' },
	// Design \u00a72.3 layer 2, RECOGNITION. A hash may guide; only the singer
	// decides, so this is always a prompt and never an action. Raised only from a
	// neutral state, so nothing is at risk either way and neither answer is the
	// dangerous one. Staying put is the default, because it keeps the singer
	// where they chose to be. %s is the matched song's name.
	'recognize.title': { en: 'Ilya has met this music before.', fr: 'Ilya a d\u00e9j\u00e0 rencontr\u00e9 cette musique.' },
	'recognize.body': { en: 'You already worked on this score in %s. Would you like to open that song, or start again in this one?', fr: 'Vous avez déjà travaillé cette partition dans %s. Voulez-vous ouvrir cette pièce ou recommencer ici?' }, // RULED by Dann 2026-12-28, 06:56 UTC. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	'recognize.open': { en: 'Open that song', fr: 'Ouvrir l’autre pièce' }, // RULED by Dann 2026-12-28, 06:56 UTC. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	'recognize.here': { en: 'Put it in this song', fr: 'Recommencer ici' }, // RULED by Dann 2026-12-28, 06:56 UTC.

	// ── N.127 Insights, increment 1 ─────────────────────────────
	//    FRENCH IS OWED ON EVERY KEY IN THIS BLOCK. The English stands in both
	//    slots because `t()` prints `[MISSING: key]` for an absent variant,
	//    which would put that literal on a French session's page. That is the
	//    tree's own precedent for owed names (the N.108 group names at the top
	//    of this table), and it is not a translation. Dann rules the whole
	//    table, coined and adopted marked, before the French is written.
	//
	//    Two things on this page are NOT new strings and carry ratified French
	//    already: the measure tag reuses `loupe.measureTagShort`, and the page
	//    with no measured voice reuses `profile.withheld.heading` and
	//    `profile.withheld.item3`.
	//
	//    The finding descriptions adapt `watchlist.ts`'s CLOSED copy (§A.150,
	//    Dann 2026-07-22) with its leading "Bar N:" removed, because the tag
	//    above each description already names the measure.
	'insights.identity':           { en: 'INSIGHTS for {voice} · {voiceType} · calibrated {date}', fr: 'REMARQUES pour {voice} · {voiceType} · voyelles captées le {date}' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'insights.identityUncalibrated': { en: 'INSIGHTS for {voice} · {voiceType} · not calibrated', fr: 'REMARQUES pour {voice} · {voiceType} · aucune voyelle captée' }, // 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.
	'insights.yourVoice':          { en: 'your voice',                   fr: 'votre voix' },
	'insights.pageAria':           { en: 'Insights, page {n} of {total}', fr: 'Remarques, page {n} sur {total}' },
	// WHY `insights.fit.*` KEEPS ITS NAME. INSIGHTS was shown as Fit until 2026-09. N.174 (2026-09-27) renamed the code to Text, Markup, and
	// Insights and the screen to TEXT, MELODY, and INSIGHTS, but renamed no string key: these keys are cited by name in
	// `lib/insights/singer-blocks.ts` and in tests, and a key's name is not shown to a singer. A rename is mechanical and changes no word on the screen.
	// The heading: English ruled by Dann 2026-09-22 (OWED.md "Rulings Dann owes"
	// item 2), French drafted by the desk and RATIFIED by Dann 2026-09-30 21:30.
	// « relevés », not « mesures », which also means a bar. It replaces "The
	// fit, in its terms" / « La correspondance, terme par terme ».
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.heading':        { en: 'Ilya reads your compatibility from these three measurements.', fr: 'Ilya évalue votre compatibilité à partir de ces trois relevés.' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.colTerm':        { en: 'Term',                         fr: 'Terme' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.colMeasured':    { en: 'Measured in this piece',       fr: 'Mesuré dans cette pièce' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.colReference':   { en: 'Your references',              fr: 'Vos repères' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.colFlag':        { en: 'Flag',                         fr: 'Signalement' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.range':          { en: 'Range containment',            fr: 'Inclusion dans votre étendue' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.crossings':      { en: 'Passaggio crossings',          fr: 'Croisements de *passaggio*' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.tessitura':      { en: 'Tessitura containment',        fr: 'Inclusion de la tessiture' },
	'insights.fit.compass':        { en: 'Compass {low} to {high}',      fr: 'Ambitus {low} à {high}' },
	'insights.fit.span':           { en: '{low} to {high}',              fr: '{low} à {high}' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.spanTyped':      { en: '{low} to {high}, typed',       fr: '{low} à {high}, indiqué' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.notTyped':       { en: 'Not typed',                    fr: 'Non indiqué' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.noPitches':      { en: 'No sung pitch',                fr: 'Aucune hauteur chantée' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.crossingsCount': { en: '{primo} of the primo passaggio, {secondo} of the secondo passaggio', fr: '{primo} du *primo passaggio*, {secondo} du *secondo passaggio*' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.crossingsUncounted': { en: 'Not counted without both passaggi', fr: 'Non comptés sans les deux *passaggi*' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.passaggiTyped':  { en: 'Primo passaggio {primo}, secondo passaggio {secondo}, typed', fr: '*Primo passaggio* {primo}, *secondo passaggio* {secondo}, indiqués' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.tessituraFallback': { en: 'cut at half the second-longest pitch, because the published rule gave one note', fr: 'coupure à la moitié de la deuxième hauteur la plus longue, car la règle publiée n\u2019en donnait qu\u2019une' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.tessituraMarginal': { en: 'a pitch sits within half a quaver of the cut, so the band could move', fr: 'une hauteur se situe à moins d\u2019une demi-croche de la coupure, de sorte que la bande pourrait se déplacer' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.withheldOne':    { en: 'Not printed: measure {measures} does not add up to its time signature', fr: 'Non imprimé\u00a0: la mesure {measures} ne correspond pas à son chiffrage de mesure' },
	// UNUSED SINCE lane 123 (the Fit table, `FitTable.svelte`, was removed). Kept and marked in place, with its ratified French.
	'insights.fit.withheldMany':   { en: 'Not printed: measures {measures} do not add up to their time signatures', fr: 'Non imprimé\u00a0: les mesures {measures} ne correspondent pas à leur chiffrage de mesure' },
	'insights.fit.nothingSung':    { en: 'Nothing sung to measure',      fr: 'Rien de chanté à mesurer' },
	// UNUSED SINCE lane 123 (the Fit table's flag column, read through the built key `insights.flag.${flag}`, was removed). Kept and marked in place, with its ratified French.
	'insights.flag.contained':     { en: 'Contained',                    fr: 'Inclus' },
	// UNUSED SINCE lane 123 (the Fit table's flag column, read through the built key `insights.flag.${flag}`, was removed). Kept and marked in place, with its ratified French.
	'insights.flag.above':         { en: 'Above',                        fr: 'Au-dessus' },
	// UNUSED SINCE lane 123 (the Fit table's flag column, read through the built key `insights.flag.${flag}`, was removed). Kept and marked in place, with its ratified French.
	'insights.flag.below':         { en: 'Below',                        fr: 'En dessous' },
	// UNUSED SINCE lane 123 (the Fit table's flag column, read through the built key `insights.flag.${flag}`, was removed). Kept and marked in place, with its ratified French.
	'insights.flag.wider':         { en: 'Wider',                        fr: 'Plus large' },
	// UNUSED SINCE lane 123 (the Fit table's flag column, read through the built key `insights.flag.${flag}`, was removed). Kept and marked in place, with its ratified French.
	'insights.flag.noThreshold':   { en: 'No threshold',                 fr: 'Aucun seuil' },
	// The closing verdict's heading. "Your compatibility, in short" (ratified 2026-10-09 01:47) was replaced the same morning
	// for a warmer register: Dann chose option A of three, English and French, 2026-10-09 (`docs/memory/OPEN.md`, "THE INSIGHTS PAGE, REARRANGED").
	'insights.verdict.heading':    { en: 'How this key sits for you', fr: 'Cette tonalité vous convient-elle?' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'insights.verdict.fit':        { en: 'This key seems like a good fit for you.', fr: 'Cette tonalité semble vous convenir.' },
	'insights.verdict.outsideRange': { en: 'This key takes the piece outside the range you typed.', fr: 'Cette tonalité place la pièce hors de l\u2019étendue que vous avez indiquée.' },
	'insights.verdict.outsideTessitura': { en: 'The compass fits the range you typed, but the piece\'s tessitura sits outside the comfortable working zone you typed.', fr: 'L\u2019ambitus de la pièce entre dans l’étendue que vous avez indiquée, mais la tessiture de la pièce se situe hors de la zone de travail confortable que vous avez indiquée.' },
	// RULED by Dann 2026-12-26 07:50 UTC, English and French: in place of the line before it where the song lies high (`singer-blocks.ts`).
	'insights.verdict.highLine': { en: 'Every note of this song fits your range, yet about {share} of your singing lies above your comfortable working zone. Faure (1886, p.\u00a025) calls it a serious mistake to judge a piece by its extreme notes and forget its tessitura. Where does the line come down and let you recover?', fr: 'Toutes les notes de cette pièce sont dans votre étendue, mais environ {share} de votre chant se situe au-dessus de votre zone de travail confortable. Selon Faure (1886, p.\u00a025), c’est «\u00a0une grave erreur\u00a0» de juger un morceau d’après ses notes extrêmes en oubliant sa tessiture. Où la ligne redescend-elle pour vous laisser récupérer?' },
	'insights.verdict.rangeOnly':  { en: 'The compass fits the range you typed, and nothing on this page compares the tessitura.', fr: 'L\u2019ambitus de la pièce entre dans l’étendue que vous avez indiquée, et rien sur cette page ne compare la tessiture.' },
	// N.164, ruled by Dann 2026-09-25: `cannotSay` is no longer rendered. With no range typed,
	// Insights offers the range instead (`insights.offer.*`). Kept so the ruling's history reads.
	'insights.verdict.cannotSay':  { en: 'Without the range you typed, this page cannot say whether this key suits you.', fr: 'Sans l\u2019étendue que vous avez indiquée, cette page ne peut pas dire si cette tonalité vous convient.' },
	// N.164: one sentence around a link, then a quiet decline. Both languages ratified by Dann 2026-09-25.
	'insights.offer.before':      { en: 'This page doesn\u2019t know your range yet.', fr: 'Cette page ne connaît pas encore votre étendue.' },
	'insights.offer.link':        { en: 'Add your range', fr: 'Indiquez votre étendue' },
	'insights.offer.after':       { en: ', and it can tell you whether this key suits you.', fr: ', et elle pourra vous dire si cette tonalité vous convient.' },
	'insights.offer.decline':     { en: 'No thanks', fr: 'Non merci' },
	'insights.findings.heading':   { en: 'What is flagged, by how much time you spend singing it', fr: 'Ce qui est signalé, selon le temps de chant que vous y consacrez' },
	'insights.findings.none':      { en: 'Nothing in this piece is flagged for your voice.', fr: 'Rien dans cette pièce n\u2019est signalé pour votre voix.' },
	'insights.findings.remainderOne': { en: 'One further finding prints in full on page 2.', fr: 'Une autre observation est imprimée en entier à la page 2.' },
	'insights.findings.remainderMany': { en: '{n} further findings print in full on page 2.', fr: '{n} autres observations sont imprimées en entier à la page 2.' },
	'insights.findings.deferredHeading': { en: 'The findings page one deferred', fr: 'Les observations reportées par la page 1' },
	'insights.finding.rangeAbove': { en: 'The note rises above the range you typed.', fr: 'La note monte au-dessus de l\u2019étendue que vous avez indiquée.' },
	'insights.finding.rangeBelow': { en: 'The note drops below the range you typed.', fr: 'La note descend sous l\u2019étendue que vous avez indiquée.' },
	'insights.finding.crossing':   { en: 'Your {vowel} meets your first resonance here, so the tone will want to turn full and heady, toward a whoop.', fr: 'Votre {vowel} rencontre ici votre première résonance\u00a0: le son voudra devenir plein et de tête, vers le youhou.' },
	'insights.finding.tighten':    { en: 'The {vowel} at the top of your range and sustained here is an exposed spot where the vowel can tighten.', fr: 'Le {vowel}, prolongé au sommet de votre étendue, est exposé : la voyelle peut se resserrer.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'insights.finding.turnover':   { en: 'The {vowel} at the top of your range and sustained here is an exposed spot where the tone can spread or press.', fr: 'Le {vowel}, prolongé au sommet de votre étendue, est exposé : le son peut s’étaler ou se serrer.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'insights.finding.passaggio':  { en: 'This falls near your passaggio; expect to manage the turn.', fr: 'Cela tombe près de votre *passaggio*; préparez le changement de timbre.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'insights.finding.timbreOpenToClose': { en: 'Your {vowel} turns open to close inside the word, so the colour shifts as you sing it.', fr: 'Votre {vowel} passe du timbre ouvert au timbre fermé à l’intérieur du mot\u00a0: la couleur change pendant que vous le chantez.' }, // RULED by Dann 2026-12-28, 06:55 UTC, Dann’s own words for open to close.
	'insights.finding.timbreCloseToOpen': { en: 'Your {vowel} turns close to open inside the word, so the colour shifts as you sing it.', fr: 'Votre {vowel} passe du timbre fermé au timbre ouvert à l’intérieur du mot\u00a0: la couleur change pendant que vous le chantez.' }, // RULED by Dann 2026-12-28, 06:55 UTC, Dann’s own words for open to close.
	'insights.finding.sustain':    { en: 'The longer {vowel} here sits on its pitch of turning, so the colour may feel unsteady as you sustain it.', fr: 'Ce {vowel} prolongé se pose sur sa hauteur de changement de timbre; la couleur peut sembler instable.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'insights.footnote.tessitura': { en: 'Tessitura by Pacheco’s method: the span from the lowest to the highest pitch sung for at least half as long as the longest-sung pitch. Alberto José Vieira Pacheco, “Angelica Catalani’s Voice According to a Method of Statistical Analysis,” <em>Journal of Singing</em> 69, no. 5 (2013), p. 559.', fr: 'Tessiture selon la méthode de Pacheco\u00a0: l\u2019étendue de la hauteur la plus grave à la hauteur la plus aiguë chantée au moins la moitié du temps de la hauteur la plus longuement chantée. Alberto José Vieira Pacheco, “Angelica Catalani\u2019s Voice According to a Method of Statistical Analysis,” <em>Journal of Singing</em> 69, no. 5 (2013), p. 559. [\u00ab\u00a0La voix d\u2019Angelica Catalani selon une méthode d\u2019analyse statistique\u00a0\u00bb.]' },
	// Printed by nothing since QUEUE row 50 (2026-10-08: Pacheco 2013 verified); kept for a future unverified source.
	'insights.citationUnverified': { en: 'CITATION NOT YET VERIFIED',    fr: 'CITATION NON ENCORE VÉRIFIÉE' },
	'insights.method.typed':       { en: 'Method: computed from your calibration of {date}, the voice characteristics you typed, and the score as sung, including repeats.', fr: 'Méthode\u00a0: calculé à partir de vos voyelles captées le {date}, des caractéristiques vocales que vous avez indiquées et de la partition telle que chantée, reprises comprises.' }, // 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.
	'insights.method.untyped':     { en: 'Method: computed from your calibration of {date} and the score as sung, including repeats.', fr: 'Méthode\u00a0: calculé à partir de vos voyelles captées le {date} et de la partition telle que chantée, reprises comprises.' }, // 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.
	// QUEUE row 166. RATIFIED: the lede, Dann 2026-11-09 16:13, cut to its first sentence by Dann 2026-11-10 12:56 (pinned in `ratified-lines.test.ts`). It is shown only for a
	// voice declared as one of eight types and not calibrated (`analyze-score-adapter.ts`, `generic`); {voiceType} is the staff the values came from (`borrowedStaffLabel`, `voiceTypes.ts`, on the Tier 1 id alone), so a bass who typed octavist reads "bass" (lane 74, item 3).
	'insights.generic.lede':       { en: 'INSIGHTS is using research-based values for a {voiceType} voice, not your own samples. Sample the seven core vowels in vocal fry, in VOICE, to make these findings yours.', fr: 'Les REMARQUES utilisent des valeurs fondées sur la recherche pour le type de voix {voiceType}, et non vos propres échantillons. Échantillonnez les sept voyelles de base en friture vocale, dans VOIX, pour que ces constats deviennent les vôtres.' },
	// RATIFIED by Dann 2026-11-10 (row 166): the method line for those findings, which names no calibration and no date.
	'insights.method.generic.typed':   { en: 'Method: drawn from research-based values for the voice type you chose (Bozeman 2021; Mitton 2020), the voice characteristics you typed, and the score as sung, including repeats.', fr: 'Méthode\u00a0: tiré de valeurs fondées sur la recherche pour le type de voix que vous avez choisi (Bozeman 2021; Mitton 2020), des caractéristiques vocales que vous avez indiquées et de la partition telle que chantée, reprises comprises.' },
	'insights.method.generic.untyped': { en: 'Method: drawn from research-based values for the voice type you chose (Bozeman 2021; Mitton 2020) and the score as sung, including repeats.', fr: 'Méthode\u00a0: tiré de valeurs fondées sur la recherche pour le type de voix que vous avez choisi (Bozeman 2021; Mitton 2020) et de la partition telle que chantée, reprises comprises.' },
	// Lane 148 fix 4 (Dann 2026-12-14): the page with a score and no measured voice. They replace `insights.silence.unmeasured` and `.findings`.
	'insights.silence.begins':     { en: 'INSIGHTS begins with your voice. In VOICE, sample your seven core vowels in vocal fry or choose a voice type, and this page shows how the piece sits in it.', fr: 'Les REMARQUES commencent par votre voix. Dans VOIX, échantillonnez vos sept voyelles de base en friture vocale ou choisissez un type de voix, et cette page montre comment la pièce s’y place.' },
	'insights.silence.openVoice':  { en: 'Open VOICE', fr: 'Ouvrir VOIX' },
	// The blank-state ask, three forms, RATIFIED by Dann 2026-11-19 09:13 to 09:25 (`ratified-blank-state-blurbs_2026-11-19.md`, sections 3 and 4): the voice comes before the score. `noScore` was N.203's line 27 (RATIFIED 2026-11-16) and is reworded: the blurb that stood in its first sentence is now the page's own (`insights.blank`, `profile.blank`), and "the INPUT pane" loses its direction word. `noVoice` is ratified and read by nothing yet: a page with a score and no voice is not blank (lane 78, brief section 4, step 2).
	'insights.silence.noScore':    { en: 'Add a score in INPUT to begin.', fr: 'Ajoutez une partition dans ENTRÉE pour commencer.' },
	'insights.silence.noVoice':    { en: 'Set up your voice in VOICE to begin.', fr: 'Commencez par VOIX.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'insights.silence.noBoth':     { en: 'Set up your voice in VOICE, and add a score in INPUT, to begin.', fr: 'Commencez par VOIX, puis ajoutez une partition dans ENTRÉE.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	// The INSIGHTS page's blank state, RATIFIED by Dann 2026-11-19 09:25. The French plural article and verb are the file's own for « Les REMARQUES ».
	'insights.blank': { en: 'INSIGHTS looks at how your voice meets your score, and comments on what it finds.', fr: 'Les REMARQUES observent la rencontre de votre voix et de votre partition, et commentent ce qu\u2019elles y trouvent.' },
	// The method line of the page with no score (sheet lines 28 and 29, RATIFIED 2026-11-16). The third line, for a voice with nothing usable and no placeholder profile, `insights.method.noScore.none` (RATIFIED 2026-11-16 01:28), is RETIRED: the companion's table (`ratified-blank-state-blurbs_2026-11-19.md`, section 2 and its 2026-11-20 correction 1) gives that page both asks and no NOTES.
	'insights.method.noScore.samples': { en: 'Method: from your resonance profile, measured in VOICE.', fr: 'Méthode\u00a0: à partir de votre profil de résonances, mesuré dans VOIX.' },
	'insights.method.noScore.generic': { en: 'Method: drawn from research-based values for the voice type you chose (Bozeman 2021; Mitton 2020), until you sample the seven core vowels in vocal fry, in VOICE.', fr: 'Méthode\u00a0: tiré de valeurs fondées sur la recherche pour le type de voix que vous avez choisi (Bozeman 2021; Mitton 2020), jusqu’à ce que vous échantillonniez les sept voyelles de base en friture vocale, dans VOIX.' },
	// N.123, phonation time: all RATIFIED by Dann 2026-09-23 unless marked
	// (`docs/sessions/insights-phonation-time_r1_2026-09-22.md`).
	'insights.phonation.heading':  { en: 'Phonation time',               fr: 'Temps de phonation' },
	'insights.phonation.headline': { en: 'You phonate for about {phonation} of this {length} piece, at {tempo}.', fr: 'Votre phonation occupe environ {phonation} des {length} de la pièce, à {tempo}.' },
	// ── Row 48: every song gets a tempo, estimated when none is printed, and the singer can change it ──
	//    RATIFIED by Dann 2026-10-08 01:40, except the two `estimated*` sentences, whose replacements he
	//    RATIFIED 2026-10-15 09:09 (the old ones began "This score states no tempo", which Ilya cannot
	//    know of a scan: it reads no words from one). `{beat}` is a metronome note drawn in the notation face.
	'insights.phonation.estimatedMetre': { en: 'Ilya estimates {beat} = {low} to {high} from this score\'s {metre} time signature, so you phonate for about {t1} to {t2}.', fr: 'Ilya estime le tempo \u00e0 {beat} = {low} \u00e0 {high} d\u2019apr\u00e8s le chiffrage de mesure {metre} de cette partition; votre phonation occupe donc environ {t1} \u00e0 {t2}.' },
	'insights.phonation.estimatedWalking': { en: 'Ilya estimates {beat} = {low} to {high}, a walking pace, so you phonate for about {t1} to {t2}.', fr: 'Ilya estime le tempo \u00e0 {beat} = {low} \u00e0 {high}, l\u2019allure de la marche; votre phonation occupe donc environ {t1} \u00e0 {t2}.' },
	'insights.phonation.headlineYours': { en: 'You phonate for about {phonation} of this {length} piece, at {tempo}, your tempo.', fr: 'Votre phonation occupe environ {phonation} des {length} de la pi\u00e8ce, \u00e0 {tempo}, votre tempo.' },
	'tempo.change': { en: 'Change the tempo', fr: 'Modifier le tempo' },
	'tempo.hint': { en: 'Your tempo. Every figure follows.', fr: 'Votre tempo. Tous les r\u00e9sultats en tiennent compte.' },
	'tempo.usePrinted': { en: 'Use the printed tempo', fr: 'Utiliser le tempo imprim\u00e9' },
	'tempo.useEstimate': { en: 'Use Ilya\'s estimate', fr: 'Utiliser l\u2019estimation d\u2019Ilya' },
	'intake.tempo.label': { en: 'Tempo', fr: 'Tempo' },
	'intake.tempo.estimated': { en: 'estimated', fr: 'estim\u00e9' },
	'intake.tempo.printed': { en: 'printed', fr: 'imprim\u00e9' },
	'intake.tempo.yours': { en: 'your tempo', fr: 'votre tempo' },
	// The KEY receipt (`melody/KeyReceipt.svelte`). RULED by Dann 2026-11-26 09:35 ("transposed"); the words agree with the feminine
	// « tonalité » and « armure ». `labelSignature` is for a score that states no mode: route 1, Dann 2026-11-26. English "key" covers both.
	'intake.key.label': { en: 'KEY', fr: 'TONALIT\u00c9' },
	'intake.key.labelSignature': { en: 'KEY', fr: 'ARMURE' },
	'intake.key.printed': { en: 'printed', fr: 'imprim\u00e9e' },
	'intake.key.transposed': { en: 'transposed', fr: 'transpos\u00e9e' },
	'legend.tempo-estimated': { en: 'tempo estimated by Ilya', fr: 'tempo estim\u00e9 par Ilya' },
	'insights.phonation.headlineInferred': { en: 'Your phonation takes about {low} to {high} of this piece, at the speed {tempoWord} usually means.', fr: 'Votre phonation occupe environ {low} à {high} de la pièce, au tempo qu’indique habituellement {tempoWord}.' },
	// DRAWN BY NOTHING since row 48 (2026-10-15). `resolveTempo` no longer abstains, so a score always
	// has a tempo and this sentence cannot be reached. Dann, 2026-10-14 03:10: "We must not declare
	// indefensible statements with confidence." Kept as the record, not deleted.
	'insights.phonation.noTempo':  { en: 'This score states no tempo, so phonation time cannot be given in seconds.', fr: 'Cette partition n’indique aucun tempo; le temps de phonation ne peut donc pas être donné en secondes.' },
	// RATIFIED by Dann 2026-09-23 03:14, with the vowel chart's fixed order
	// (`docs/memory/OPEN.md`, N.123, "THE VOWEL CHART'S ORDER").
	'insights.phonation.byVowel':  { en: 'Seconds of phonation per vowel', fr: 'Secondes de phonation par voyelle' },
	// The same chart's heading when the score states no tempo, so it prints
	// shares. RATIFIED by Dann 2026-09-23 03:39 (desk-offered).
	'insights.phonation.byVowelShare': { en: 'Share of phonation per vowel', fr: 'Part de la phonation par voyelle' },
	'insights.phonation.finding':  { en: '{n} instances, {seconds} of phonation in all.', fr: '{n} occurrences, {seconds} de phonation en tout.' },
	// The singular of the line above, for a finding with one instance, where
	// "1 instances" would be wrong in both languages. RATIFIED by Dann 2026-09-23 01:35.
	'insights.phonation.findingOne': { en: 'One instance, {seconds} of phonation in all.', fr: 'Une occurrence, {seconds} de phonation en tout.' },
	// DESK DEFAULT: a share as the page prints it. French sets a space before %.
	'insights.phonation.share':    { en: '{n}%',                         fr: '{n} %' },
	// An untrusted bar is counted as written and named. The French reuses the
	// ratified fragment of `insights.fit.withheldOne`. Both lines RATIFIED by
	// Dann 2026-09-23 01:35.
	'insights.phonation.untrustedOne': { en: 'Measure {measures} does not add up to its time signature, so its notes are counted as written.', fr: 'La mesure {measures} ne correspond pas à son chiffrage de mesure; ses notes sont comptées telles qu’écrites.' },
	'insights.phonation.untrustedMany': { en: 'Measures {measures} do not add up to their time signatures, so their notes are counted as written.', fr: 'Les mesures {measures} ne correspondent pas à leur chiffrage de mesure; leurs notes sont comptées telles qu’écrites.' },
	// WRITTEN, NOT SHOWN. Rendered nowhere until the Loupe carries a tempo
	// control (N.120, ruled 2026-09-23 to live in the Loupe). Printing it now
	// would send a singer to a control that does not exist. English is Dann's
	// (2026-09-23 01:05); the French is PROPOSED, NOT RATIFIED.
	'insights.phonation.tempoPointer': { en: 'You may assign tempi manually using the LOUPE.', fr: 'Vous pouvez indiquer vos tempi vous-même dans la LOUPE.' },
	// N.123 with N.127 increment 2, the tessituragram: English is the desk's,
	// every French row RATIFIED by Dann 2026-09-23 01:57
	// (`docs/sessions/brief-code-tessituragram_r1_2026-09-23.md` §5).
	// Unrendered since r2 (the range field is gone), kept as ratified.
	'insights.figure.rangeLabel':  { en: 'your range, {low} to {high}',  fr: 'votre étendue, {low} à {high}' },
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.tessitura':   { en: 'tessitura',                    fr: 'tessiture' },
	'insights.figure.lowest':      { en: '{pitch} lowest',               fr: '{pitch} la plus grave' },
	'insights.figure.highest':     { en: '{pitch} highest',              fr: '{pitch} la plus aiguë' },
	'insights.figure.primo':       { en: 'primo passaggio',                        fr: '*primo passaggio*' },
	'insights.figure.secondo':     { en: 'secondo passaggio',                      fr: '*secondo passaggio*' },
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.zoneAbove':   { en: 'above · {share}',              fr: 'au-dessus · {share}' },
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.zoneBetween': { en: 'between · {share}',            fr: 'entre · {share}' },
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.zoneBelow':   { en: 'below · {share}',              fr: 'au-dessous · {share}' },
	'insights.figure.caption':     { en: 'Seconds of phonation per pitch', fr: 'Secondes de phonation par hauteur' },
	// N.123 part 2 (brief-code-n123-part2_r1_2026-09-30.md), design approved by
	// Dann 2026-09-30 21:52 to 22:04. The bracket's label "half the singing" is
	// Dann's wording; "centre", stacked over the pitch, is the approved drawing's.
	// French RATIFIED by Dann 2026-09-30 23:21 ("yes"): « la moitié du temps
	// chanté », desk-drafted, replacing Code's « la moitié du chant », which could
	// read as "half the song"; « centre » ratified as built.
	// The cycle-dose line is RATIFIED in both languages (22:03 to 22:04; the
	// parenthetical is Dann's, the French the desk's; caveat struck 22:04).
	// The French term changed by Dann's ruling of 2026-10-11 04:12: « plis
	// vocaux » replaces « cordes vocales » (QUEUE row 65).
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.halfMass':    { en: 'half the singing',             fr: 'la moitié du temps chanté' },
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.centre':      { en: 'centre',                       fr: 'centre' },
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.cycleDose':   { en: 'Cycle dose: about {cycles} (number of fold collisions in this piece)', fr: 'Dose de cycles\u00a0: environ {cycles} (nombre de collisions des plis vocaux dans cette pièce)' },
	// The key under the tessituragram (QUEUE row 42), RATIFIED in both languages
	// by Dann 2026-10-07 22:48. Each names a mark the figure draws; none prints
	// when the figure does not draw its mark.
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.key.tessitura': { en: 'tessitura',                 fr: 'tessiture' },
	'insights.figure.key.passaggi':  { en: 'your passaggi',             fr: 'vos *passaggi*' },
	// UNUSED SINCE lane 123 (the tessituragram was removed; `PitchSeconds.svelte` draws the figure now). Kept and marked in place, with its ratified French.
	'insights.figure.key.ledger':    { en: 'ledger line',               fr: 'ligne supplémentaire' },
	'insights.figure.captionQuavers': { en: 'Phonation per pitch, in quavers', fr: 'Phonation par hauteur, en croches' },
	// Unrendered since r2 (the focus segment is gone), kept as ratified.
	'insights.figure.captionFocus': { en: 'dark: sung on {vowels}',      fr: 'en foncé\u00a0: chanté sur {vowels}' },
	// ── INSIGHTS FOR THE SINGER, Design round 2 (QUEUE row 66; accepted by Dann
	// 2026-10-11 03:50). RATIFIED unless a line says `[FR: desk draft owed]`:
	// the French table `docs/sessions/french-insights-r2_r1_2026-10-11.md` (rows
	// cited by number; ratified 04:12 and 04:14, « plis vocaux » ruled 04:12),
	// the teacher lines (`OPEN.md`, THE TEACHER LINE, 00:12 to 00:21), and the
	// "unlikely" sentence (`OPEN.md`, 03:19). A line marked owed carries its
	// English in both languages until the desk drafts the French.
	// The frame line REWRITTEN and RATIFIED by Dann 2026-10-11 21:21 (English) and 21:27 (French), `OPEN.md`,
	// "INSIGHTS' FRAME LINE REWRITTEN"; it replaces the line of 00:12 to 00:21.
	'insights.r2.frame':           { en: 'Ilya’s advice is drawn from the intersection of your voice as you calibrate and describe it, and the demands of the music you are investigating. Citations connect Ilya’s findings to specific voice pedagogy literature. Since a computer program cannot experience your actual singing, discuss anything Ilya suggests with your voice teacher.', fr: 'Les conseils d’Ilya sont tirés de la rencontre entre votre voix, telle que vous la captez et la décrivez, et les exigences de la musique que vous étudiez. Des citations relient les constats d’Ilya à des passages précis de la littérature en pédagogie du chant. Comme un logiciel ne peut pas vous entendre chanter, discutez des suggestions d’Ilya avec votre professeure ou professeur de chant.' }, // RULED by Dann 2026-12-28, 06:59 UTC. 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.
	// teacherA RATIFIED by Dann 2026-10-11 21:32 (« lors de vos cours de chant », never « en cours de chant »); teacherC
	// RATIFIED 21:34 in French, its English the desk's default following the French (`OPEN.md`).
	'insights.r2.teacherA':        { en: 'Discuss this approach with your voice teacher.', fr: 'Discutez de cette approche lors de vos cours de chant.' },
	// teacherA.many RATIFIED by Dann 2026-11-04 09:34 (English and French), from Fable's review of Further reading: it stands in
	// for teacherA under an observation that has a second paragraph of other approaches (`singer-blocks.ts`, the teacher line A site).
	'insights.r2.teacherA.many':   { en: 'Discuss these approaches with your voice teacher.', fr: 'Discutez de ces approches lors de vos cours de chant.' },
	'insights.r2.teacherC':        { en: 'Review these sources with your voice teacher, who can weigh in on which of them actually apply to your voice.', fr: 'Passez ces sources en revue avec votre professeure ou professeur de chant, qui pourra donner son avis sur celles qui s’appliquent effectivement à votre voix.' },
	'insights.r2.unlikely.shareHeld': { en: 'In this key, {n} percent of the singing lies at or above your primo passaggio, {primo}, and bar {bar} holds {a} {pitch} {vowel} for about {s} seconds, above your secondo passaggio, {secondo}.', fr: 'Dans cette tonalité, {n} % du chant se situe à la hauteur de votre *primo passaggio*, {primo}, ou au-dessus, et la mesure {bar} prolonge un {vowel} sur {pitch} pendant environ {s} secondes, au-dessus de votre *secondo passaggio*, {secondo}.' }, // RULED by Dann 2026-12-28, 06:50 UTC.
	// insights.r2.unlikely.together and .alone: English and French RULED by Dann, 2026-12-08 22:15 Toronto (project thread), his redraft.
	'insights.r2.unlikely.together': { en: 'These features make this song an unlikely fit for your voice as written.', fr: 'Ces éléments font que cette pièce, telle qu’écrite, a peu de chances de convenir à votre voix.' },
	// TIME ABOVE THE PRIMO (`primo-load.ts`): `.suits` and `.rest` are one paragraph, RULED by Dann in English and French, 2026-12-24 20:34 UTC
	// (project chat); "at or above" by his card, 2026-12-28, since the count takes in the notes on the primo itself. `.alone` and `.noShare` are the same words cut short, for a verdict that says something else.
	'insights.load.suits':         { en: 'This song seems to suit your range. That being said, about {n} percent of your sung time lies at or above your primo passaggio, and you can see the longest stretch without a rest {where}.', fr: 'Cette pièce semble convenir à votre étendue. Cela dit, environ {n}\u00a0% de votre temps chanté se situe à la hauteur de votre *primo passaggio* ou au-dessus, et le plus long passage sans silence se trouve {where}.' },
	'insights.load.alone':         { en: 'About {n} percent of your sung time lies at or above your primo passaggio, and you can see the longest stretch without a rest {where}.', fr: 'Environ {n}\u00a0% de votre temps chanté se situe à la hauteur de votre *primo passaggio* ou au-dessus, et le plus long passage sans silence se trouve {where}.' },
	'insights.load.noShare':       { en: 'You can see the longest stretch without a rest {where}.', fr: 'Le plus long passage sans silence se trouve {where}.' },
	'insights.load.rest':          { en: 'Staying long in this part of the voice can tire some singers {citation}. It may be useful to plan where you can release and renew your breath along the way.', fr: 'Rester longtemps dans cette partie de la voix peut fatiguer certaines voix {citation}. Il peut être utile de prévoir où vous pourrez relâcher et renouveler votre souffle en cours de route.' },
	'insights.load.where.one':     { en: 'in bar {to}', fr: 'à la mesure {to}' },
	'insights.load.where.many':    { en: 'in bars {from} to {to}', fr: 'aux mesures {from} à {to}' },
	// The "unlikely" paragraph when only one reason, or a note out of range, exists: the next five, French RATIFIED by Dann 2026-10-12 11:48 (`docs/sessions/draft-french-owed_r1_2026-10-12.md`, section A); primo and secondo passaggio in full, 11:49 (`PRODUCT.md`).
	'insights.r2.unlikely.share':  { en: 'In this key, {n} percent of the singing lies at or above your primo passaggio, {primo}.', fr: 'Dans cette tonalité, {n} % du chant se situe à la hauteur de votre *primo passaggio*, {primo}, ou au-dessus.' }, // RULED by Dann 2026-12-28, 06:50 UTC.
	'insights.r2.unlikely.held':   { en: 'In this key, bar {bar} holds {a} {pitch} {vowel} for about {s} seconds, above your secondo passaggio, {secondo}.', fr: 'Dans cette tonalité, la mesure {bar} prolonge un {vowel} sur {pitch} pendant environ {s} secondes, au-dessus de votre *secondo passaggio*, {secondo}.' },
	'insights.r2.unlikely.range':  { en: 'Bar {bar} reaches {a} {pitch}, outside the range you typed, {low} to {high}.', fr: 'La mesure {bar} atteint {pitch}, hors de votre étendue, {low} à {high}, telle que vous l’avez indiquée.' },
	'insights.r2.unlikely.alone':  { en: 'This feature makes this song an unlikely fit for your voice as written.', fr: 'Cet élément fait que cette pièce, telle qu’écrite, a peu de chances de convenir à votre voix.' },
	// The same two lines after the singer moves the song to another key: « dans cette tonalité » for « telle qu’écrite », RULED by Dann
	// 2026-12-09 01:17 Toronto (walk 5, project thread). The English follows the French.
	'insights.r2.unlikely.together.inKey': { en: 'These features make this song an unlikely fit for your voice in this key.', fr: 'Ces éléments font que cette pièce, dans cette tonalité, a peu de chances de convenir à votre voix.' },
	'insights.r2.unlikely.alone.inKey':  { en: 'This feature makes this song an unlikely fit for your voice in this key.', fr: 'Cet élément fait que cette pièce, dans cette tonalité, a peu de chances de convenir à votre voix.' },
	// RETIRED by N.182 (row 71, 2026-11-01), with their pins, `CONTRACT.md` section 1 item 11a: `insights.r2.noBetterKey`, `.better.tone`, `.better.interval`, `.inKey`, `.inKeyShare`, `.compare`. Each named one key as the better one; the search's words are `insights.key.*`.
	// Rows 3 and 4.
	'insights.r2.reason.range':    { en: 'Range',                         fr: 'Étendue' },
	'insights.r2.reason.key':      { en: 'What another key would change', fr: 'Ce que changerait une autre tonalité' },
	// Row 6; its outside form: French RATIFIED by Dann 2026-10-12 11:48 (`docs/sessions/draft-french-owed_r1_2026-10-12.md`, section A); primo and secondo passaggio in full, 11:49 (`PRODUCT.md`).
	'insights.r2.range.inside':    { en: 'Compass {low} to {high} sits inside your range, {lo} to {hi}, typed.', fr: 'L’ambitus de la pièce, {low} à {high}, entre dans votre étendue, {lo} à {hi}, telle que vous l’avez indiquée.' },
	'insights.r2.range.outside':   { en: 'Compass {low} to {high} reaches outside your range, {lo} to {hi}, typed.', fr: 'L’ambitus de la pièce, {low} à {high}, dépasse votre étendue, {lo} à {hi}, telle que vous l’avez indiquée.' },
	// Row 7; its form with time above the secondo passaggio: French RATIFIED by Dann 2026-10-12 11:48 (`docs/sessions/draft-french-owed_r1_2026-10-12.md`, section A); primo and secondo passaggio in full, 11:49 (`PRODUCT.md`). « à la hauteur de » since 2026-12-28, after the phrase that Dann ruled for `unlikely.share`; not yet shown to Dann in these lines.
	'insights.r2.primo.none':      { en: '{n} percent of the singing lies at or above your primo passaggio, {p}, and none above your secondo passaggio, {s}.', fr: '{n} % du chant se situe à la hauteur de votre *primo passaggio*, {p}, ou au-dessus, et rien au-dessus de votre *secondo passaggio*, {s}.' },
	'insights.r2.primo.some':      { en: '{n} percent of the singing lies at or above your primo passaggio, {p}, and {m} percent above your secondo passaggio, {s}.', fr: '{n} % du chant se situe à la hauteur de votre *primo passaggio*, {p}, ou au-dessus, et {m} % au-dessus de votre *secondo passaggio*, {s}.' },
	// Row 8; more than one note: French RATIFIED by Dann 2026-10-12 11:48 (`docs/sessions/draft-french-owed_r1_2026-10-12.md`, section A); primo and secondo passaggio in full, 11:49 (`PRODUCT.md`).
	'insights.r2.fr1.one':         { en: 'One note meets a vowel’s first resonance (fR1): the {vowel} of bar {bar}, in “{heading}.”', fr: 'Une note rencontre la première résonance (fR1) d’une voyelle : le {vowel} de la mesure {bar}, dans « {heading} ».' },
	'insights.r2.fr1.many':        { en: '{count} notes meet a vowel’s first resonance (fR1), in “{heading}.”', fr: '{count} notes rencontrent la première résonance (fR1) de leur voyelle, dans « {heading} ».' },
	// Row 9; one bar: French RATIFIED by Dann 2026-10-12 11:48 (`docs/sessions/draft-french-owed_r1_2026-10-12.md`, section A); primo and secondo passaggio in full, 11:49 (`PRODUCT.md`).
	'insights.r2.nearPassaggio':   { en: 'Notes in {count} bars sit near your passaggio: {bars}.', fr: 'Dans {count} mesures, des notes se situent près de votre *passaggio* : {bars}.' },
	'insights.r2.nearPassaggioOne': { en: 'Notes in bar {bars} sit near your passaggio.', fr: 'À la mesure {bars}, des notes se situent près de votre *passaggio*.' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	// The three squircles: row 8's quoted heading, the existing tap, row 10.
	'insights.r2.moments':         { en: 'Where this piece meets your voice', fr: 'Là où cette pièce rencontre votre voix' },
	'insights.r2.totals':          { en: 'The measures behind these reasons', fr: 'Ce sur quoi reposent ces constats' },
	// Rows 11 to 14, « plis vocaux » by the ruling of 04:12. The cycles line RATIFIED by Dann 2026-10-11 21:52 (`OPEN.md`):
	// "from beginning to end" cut so it sits on one line, "as you sing" for "while singing".
	'insights.r2.cycles':          { en: 'Your vocal folds contact about {n} times as you sing this piece.', fr: 'Vos plis vocaux entrent en contact environ {n} fois pendant que vous chantez cette pièce.' },
	'insights.r2.cycles.under':    { en: '{n} under your comfortable working zone',      fr: '{n} sous votre zone de travail confortable' },
	'insights.r2.cycles.within':   { en: '{n} within your comfortable working zone, {low} to {high}, typed', fr: '{n} dans votre zone de travail confortable, {low} à {high}, telle que vous l’avez indiquée' },
	'insights.r2.cycles.above':    { en: '{n} above your comfortable working zone',      fr: '{n} au-dessus de votre zone de travail confortable' },
	// Rows 15 to 20, and a vowel with no fR1.
	'insights.r2.vowels.against':  { en: 'where each vowel changes timbre in your voice', fr: 'où chaque voyelle change de timbre dans votre voix' },
	'insights.r2.vowels.against.generic': { en: 'where each vowel changes timbre in a {voiceType} voice', fr: 'où chaque voyelle change de timbre pour le type de voix {voiceType}' },
	'insights.r2.vowels.ring':     { en: '{n}% of your singing lies past the turn.', fr: '{n} % de votre chant se situe après le changement de timbre.' },
	'insights.r2.vowels.before':   { en: 'before the turn',               fr: 'avant le changement de timbre' },
	'insights.r2.vowels.past':     { en: 'past the turn',                 fr: 'après le changement de timbre' },
	'insights.r2.vowels.allPast':  { en: '{s}, all past the turn',        fr: '{s}, entièrement après le changement' },
	'insights.r2.vowels.somePast': { en: '{s}, {p} past',                 fr: '{s}, dont {p} après le changement' },
	'insights.r2.vowels.turns':    { en: 'turns about {pitch}',           fr: 'change de timbre autour de {pitch}' },
	'insights.r2.vowels.noTurn':   { en: '{s}, no first resonance in your calibration', fr: '{s}, aucune première résonance mesurée dans VOIX' }, // 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.

	// QUEUE row 167, RATIFIED by Dann 2026-11-19 09:43 (English) and 09:52 (French) (`docs/sessions/ratified-voice-type-stand-ins_2026-11-19.md`, sections 3 and 5): the line on the page that names a borrowing. {type} is the Tier 1 name of the singer's declared type, so the French is masculine for all three; {borrowed} is the staff (`voiceType.staff.*`).

	// ── Placeholder vowels (QUEUE row 69; Dann 2026-10-11, `OPEN.md` "STAND-INS ARE LABELLED") ──
	//    A vowel the singer has not sampled carries a stand-in fR1 (row 17). The
	//    line at the top of Markup and Insights: English RATIFIED 12:41, the French
	//    plural RATIFIED 12:42 (« valeur par défaut », OQLF GDT), the French
	//    singular RATIFIED by Dann 2026-10-11 19:51 (`OPEN.md`, "ROW 69's FRENCH AND
	//    THE WORD \"SUNG\""). Insights uses these two; Markup uses the `.markup`
	//    pair below, whose last sentence names the hollow head (Dann 20:06, `OPEN.md`,
	//    "PLACEHOLDER TURNING NOTES ARE HOLLOW").
	'placeholder.line.many': { en: 'Your {vowels} use synthetic values until you sample them in vocal fry, which you can do anytime in VOICE. Findings that rest on synthetic values are drawn dashed.', fr: 'Vos voyelles {vowels} reposent sur des valeurs de synthèse jusqu’à ce que vous les échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui reposent sur des valeurs de synthèse sont tracés en pointillé.' },
	'placeholder.line.one': { en: 'Your {vowels} uses a synthetic value until you sample it in vocal fry, which you can do anytime in VOICE. Findings that rest on a synthetic value are drawn dashed.', fr: 'Votre voyelle {vowels} repose sur une valeur de synthèse jusqu’à ce que vous l’échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui reposent sur une valeur de synthèse sont tracés en pointillé.' },
	// Lane 68 (Dann 2026-11-18 13:53 to 14:00; English his own words, French RATIFIED 13:56): the line at the top of INSIGHTS and MELODY when something is sampled and the voice is not yet personal (fewer than 5 stable core vowels). {n}, {m}, {vowels} as `calib.pane.belowCore`; with {n} 0 the list and its parentheses are left out (`placeholder-line.ts`). It replaces `placeholder.line.many` and `.one` while it shows.
	// Strophic lane A, RATIFIED by Dann 2026-11-12 12:58 (`OPEN.md`, "STROPHIC VERSE LABELS, EN AND FR"): the label above a later pass's first bar (%s the verse), and the tag on the bar number at a system start inside a later pass (%m the printed bar, %v the verse). Full word, no abbreviation.
	'markup.verseLabel': { en: 'Verse %s', fr: 'Couplet %s' },
	'markup.verseTag': { en: '%m \u00b7 verse %v', fr: '%m \u00b7 couplet %v' },
	// LANE 180, body and button RULED by Dann 2026-12-21 22:14 UTC (label for screen readers only, lane's wording): the card over MELODY after a score arrives with no words (`components/WordlessHint.svelte`).
	'markup.wordless.label': { en: 'Words for these notes', fr: 'Paroles pour ces notes' },
	'markup.wordless.body': { en: 'Ilya read the notes, but not the lyrics underneath. Paste the poem into POEM, and Ilya places its words under the notes.', fr: 'Ilya a lu les notes, mais pas les paroles en dessous. Collez le poème dans le champ POÈME, et Ilya en placera les mots sous les notes.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	'markup.wordless.openPoem': { en: 'Open POEM', fr: 'Ouvrir POÈME' },
	'placeholder.line.markup.many': { en: 'Your {vowels} use synthetic values until you sample them in vocal fry, which you can do anytime in VOICE. Findings that rest on synthetic values are drawn hollow or dashed.', fr: 'Vos voyelles {vowels} reposent sur des valeurs de synthèse jusqu’à ce que vous les échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui reposent sur des valeurs de synthèse sont tracés évidés ou en pointillé.' },
	'placeholder.line.markup.one': { en: 'Your {vowels} uses a synthetic value until you sample it in vocal fry, which you can do anytime in VOICE. Findings that rest on a synthetic value are drawn hollow or dashed.', fr: 'Votre voyelle {vowels} repose sur une valeur de synthèse jusqu’à ce que vous l’échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui reposent sur une valeur de synthèse sont tracés évidés ou en pointillé.' },
	//    A comment, and the vowel figure's caption, saying in their own sentence
	//    that they rest on a placeholder. RATIFIED by Dann 2026-10-11 19:42 to 19:51,
	//    both languages (`OPEN.md`, "ROW 69's FRENCH AND THE WORD \"SUNG\""); the
	//    comment's second sentence, the remedy, RATIFIED 19:49.
	'placeholder.comment': { en: 'This finding rests on a synthetic value for {vowel}. To replace it with your own value, sample {vowel} in vocal fry.', fr: 'Ce constat repose sur une valeur de synthèse pour la voyelle {vowel}. Pour obtenir votre propre valeur, échantillonnez {vowel} en friture vocale.' },
	// Step 8 (Dann's rule of 2026-11-10 12:56, one gentle pointer to personalizing per page): for a voice with only placeholder values the page and the lede already point to sampling, so a finding keeps the line above less its remedy sentence. Text: `placeholder.comment`, character for character, less its last sentence.
	// LANE 120: an acoustic-event note whose places rest on several placeholder vowels. DESK DRAFT, English and French, not ruled.
	'placeholder.event.many': { en: 'This finding rests on synthetic values for {vowels}. To replace them with your own values, sample these vowels in vocal fry.', fr: 'Ce constat repose sur des valeurs de synthèse pour les voyelles {vowels}. Pour obtenir vos propres valeurs, échantillonnez ces voyelles en friture vocale.' },
	'placeholder.turns.one': { en: 'The turn of {vowels} rests on a synthetic value, so its bar is drawn dashed.', fr: 'Le changement de timbre de la voyelle {vowels} repose sur une valeur de synthèse\u00a0: sa barre est tracée en pointillé.' },
	'placeholder.turns.many': { en: 'The turns of {vowels} rest on synthetic values, so their bars are drawn dashed.', fr: 'Les changements de timbre des voyelles {vowels} reposent sur des valeurs de synthèse\u00a0: leurs barres sont tracées en pointillé.' },
	// Row 21, « plis vocaux » by the ruling of 04:12.
	// QUEUE row 79: Insights' notes are endnotes (Dann 2026-10-11 21:54, `PRODUCT.md` "No empty space mid-document", rule 7):
	// a section headed "Notes" / « Notes » at the end, before the sources box, the method line its last item.
	'insights.r2.notes':           { en: 'Notes', fr: 'Notes' },
	'insights.r2.sourcesLine':     { en: 'A vowel turns about an octave under its first resonance in your voice (Bozeman 2010 and 2014; Titze 2007, p. 200; Titze 2012, p. 544). The cycle dose counts vocal-fold cycles (Titze, Švec, and Popolo 2003), set beside your comfortable working zone after Titze 2008.', fr: 'Dans votre voix, une voyelle change de timbre environ une octave sous sa première résonance (Bozeman 2010 et 2014; Titze 2007, p. 200; Titze 2012, p. 544). La dose de cycles compte les cycles des plis vocaux (Titze, Švec et Popolo 2003); elle est placée à côté de votre zone de travail confortable d’après Titze 2008.' },
	// LANE 120, INSIGHTS NAMES THE ACOUSTIC EVENT FOR EACH VOICE TYPE (brief `brief-code-insights-acoustic-events_r3_2026-12-08.md`).
	// Every English line of the cue register is RULED by Dann, 2026-12-08 15:23 to 15:40 Toronto, one at a time; the time is on each.
	// Lines marked DESK DRAFT in English are the desk's, not ruled. EVERY FRENCH LINE HERE IS A DRAFT, NOT RULED, for Dann before the ship.
	// A ruled "Here …" sentence prints with "Here" replaced by its places (Dann, 2026-12-08 21:48, "yes"): `insights.event.lead.*`.
	// Lane 120's event notes: every French line below, and the new English (the plural bass line, mezzo.moved, leap.lead.*,
	// readingTopic.*, placeholder.event.*), RULED by Dann on 2026-12-08 at 23:54 Toronto in project chat ("ok these look good"),
	// with « une sonorité de type « youhou » » (23:53) and « pièce » for « mélodie » (23:53).
	'insights.event.whoop.treble.fact': { en: '{where} the pitch reaches the vowel’s first resonance.', fr: '{where} la hauteur atteint la première résonance de la voyelle.' }, // RULED 15:23
	'insights.event.whoop.treble.question': { en: 'What helps the vowel open as the pitch rises?', fr: 'Qu\u2019est-ce qui aide la voyelle à s\u2019ouvrir à mesure que la hauteur monte?' }, // RULED 15:23
	'insights.event.whoop.men.fact': { en: '{where} the pitch reaches the vowel’s first resonance, and the sound tends to grow rounder (a \u201chooty\u201d quality).', fr: '{where} la hauteur atteint la première résonance de la voyelle, et le son tend à s\u2019arrondir (une sonorité de type «\u00a0youhou\u00a0»).' }, // RULED 15:24
	'insights.event.whoop.men.question': { en: 'What helps the vowel keep its own colour here?', fr: 'Qu\u2019est-ce qui aide la voyelle à garder ici sa propre couleur?' }, // RULED 15:24
	'insights.event.whoop.bass.fact': { en: 'This note also sits near the top of your range.', fr: 'Cette note se situe aussi près du sommet de votre étendue.' }, // RULED 15:25
	'insights.event.whoop.bass.fact.many': { en: 'These notes also sit near the top of your range.', fr: 'Ces notes se situent aussi près du sommet de votre étendue.' }, // DESK DRAFT: the ruled line for several notes
	'insights.event.whoop.close': { en: 'For close vowels such as [i] and [u], this point comes at a lower pitch than for open vowels.', fr: 'Pour les voyelles fermées comme [i] et [u], ce point se situe à une hauteur plus grave que pour les voyelles ouvertes.' }, // RULED 15:27
	'insights.event.handoff.fact': { en: '{where} the sustained vowel sits where the strongest part of the tone passes from the vowel’s second resonance to its first.', fr: '{where} la voyelle prolongée se situe là où la partie la plus puissante du son passe de la deuxième résonance de la voyelle à la première.' }, // RULED 15:28 RULED by Dann 2026-12-28, 06:51 UTC (« prolonger »).
	'insights.event.handoff.question': { en: 'What helps the tone stay even through the change?', fr: 'Qu\u2019est-ce qui aide le son à rester égal pendant ce changement?' }, // RULED 15:28
	'insights.event.mezzo.share': { en: 'In this song, about {share} of your sung time falls between {low} and {high}, where your register changes and the colour of your vowels changes too.', fr: 'Dans cette pièce, environ {share} de votre temps chanté se situe entre {low} et {high}, là où votre registre change et où la couleur de vos voyelles change aussi.' }, // RULED 15:30, with {low} and {high} E♭4 and G4; they follow a typed primo (Dann 21:50)
	'insights.event.mezzo.question': { en: 'What helps you move through this zone with ease?', fr: 'Qu\u2019est-ce qui vous aide à traverser cette zone avec aisance?' }, // RULED 15:30
	'insights.event.mezzo.moved': { en: 'This span starts at your own primo passaggio; the span Bozeman publishes is {low} to {high}.', fr: 'Cette zone part de votre propre *primo passaggio*; la zone que publie Bozeman va de {low} à {high}.' }, // DESK DRAFT (Dann 21:50: "a note comparing it to Bozeman's published values")
	'insights.event.mezzo.place': { en: '{where} a sustained {vowel} sits where your register changes and the pitch reaches the vowel’s first resonance.', fr: '{where} un {vowel} prolongé se situe là où votre registre change et où la hauteur atteint la première résonance de la voyelle.' }, // RULED 15:35 RULED by Dann 2026-12-28, 06:51 UTC (« prolonger »).
	// insights.event.colour.fact: amended by Dann on 2026-12-08 at 23:35 Toronto to Bozeman's own wording (2010, p. 293); French DRAFT.
	'insights.event.colour.fact': { en: '{where} the octave above the sung pitch reaches the vowel’s first resonance, and the vowel tends to shift toward a closer vowel.', fr: '{where} l\u2019octave au-dessus de la hauteur chantée atteint la première résonance de la voyelle, et la voyelle tend à glisser vers une voyelle plus fermée.' }, // RULED 15:36; amended (see the line above)
	'insights.event.colour.question': { en: 'What helps the colour change smoothly?', fr: 'Qu\u2019est-ce qui aide la couleur à changer en douceur?' }, // RULED 15:36
	'insights.event.tenorClose.fact': { en: '{where} a close vowel sits above its first resonance, where vowels become harder to tell apart.', fr: '{where} une voyelle fermée se situe au-dessus de sa première résonance, là où les voyelles deviennent plus difficiles à distinguer.' }, // RULED 15:37
	'insights.event.tenorClose.question': { en: 'What helps the word stay clear?', fr: 'Qu\u2019est-ce qui aide le mot à rester clair?' }, // RULED 15:37
	'insights.event.leap.fact': { en: 'This leap crosses a resonance change for the vowel.', fr: 'Ce saut franchit un changement de résonance pour la voyelle.' }, // RULED 15:39
	'insights.event.leap.question': { en: 'What helps the vowel carry across the leap?', fr: 'Qu\u2019est-ce qui aide la voyelle à traverser le saut?' }, // RULED 15:39
	'insights.event.leap.lead.one': { en: 'In bar {bars}, the leap crosses a resonance change for the vowel.', fr: 'À la mesure {bars}, le saut franchit un changement de résonance pour la voyelle.' }, // DESK DRAFT: the ruled line, placed, where no comment carries it
	'insights.event.leap.lead.many': { en: 'In bars {bars}, each leap crosses a resonance change for its vowel.', fr: 'Aux mesures {bars}, chaque saut franchit un changement de résonance pour sa voyelle.' }, // DESK DRAFT
	'insights.event.pointer': { en: 'Explore these questions in your practice and with your teacher.', fr: 'Explorez ces questions dans votre travail personnel et avec votre professeure ou professeur.' }, // RULED 15:40
	'insights.event.pencil.many': { en: 'Mark these notes in your score.', fr: 'Marquez ces notes sur votre partition.' }, // RULED 15:40
	'insights.event.pencil.one': { en: 'Mark this note in your score.', fr: 'Marquez cette note sur votre partition.' }, // RULED 15:40
	'insights.event.lead.one': { en: 'In bar {bars},', fr: 'À la mesure {bars},' }, // RULED 21:48 ("In bar 15, the pitch reaches …")
	// THE PLACE of a finding about one note (`place-text.ts`): its beat, or the word being sung where the beat isn't sure. WHERE is RULED (Dann 2026-12-29 03:00 UTC). The wording is RULED (Dann 2026-12-29 18:20 UTC; the French decided by Claude, as Dann asked at 18:18).
	'insights.event.lead.beat.on': { en: 'On beat {beat} of bar {bars},', fr: 'Au {ordinal} temps de la mesure {bars},' },
	'insights.event.lead.beat.after': { en: 'After beat {beat} of bar {bars},', fr: 'Après le {ordinal} temps de la mesure {bars},' },
	'insights.event.lead.word': { en: 'On {place} in bar {bars},', fr: 'Sur {place}, à la mesure {bars},' },
	'insights.event.leap.lead.beat.on': { en: 'The leap that lands on beat {beat} of bar {bars} crosses a resonance change for the vowel.', fr: 'Le saut qui aboutit au {ordinal} temps de la mesure {bars} franchit un changement de résonance pour la voyelle.' },
	'insights.event.leap.lead.beat.after': { en: 'The leap that lands after beat {beat} of bar {bars} crosses a resonance change for the vowel.', fr: 'Le saut qui aboutit après le {ordinal} temps de la mesure {bars} franchit un changement de résonance pour la voyelle.' },
	'insights.event.leap.lead.word': { en: 'The leap that lands on {place} in bar {bars} crosses a resonance change for the vowel.', fr: 'Le saut qui aboutit sur {place}, à la mesure {bars}, franchit un changement de résonance pour la voyelle.' },
	'insights.event.leap.lead.within': { en: 'The leap within {place} in bar {bars} crosses a resonance change for the vowel.', fr: 'Le saut à l’intérieur {of}, à la mesure {bars}, franchit un changement de résonance pour la voyelle.' },
	'insights.place.word': { en: '“{text}”', fr: '«\u00a0{text}\u00a0»' },
	'insights.place.word.nth': { en: 'the {nth} “{text}”', fr: 'le {nth} «\u00a0{text}\u00a0»' },
	'insights.place.syllable': { en: 'the “{text}” {of}', fr: 'le «\u00a0{text}\u00a0» {of}' },
	'insights.place.syllable.nth': { en: 'the {nth} “{text}” {of}', fr: 'le {nth} «\u00a0{text}\u00a0» {of}' },
	'insights.place.of': { en: 'of “{text}”', fr: 'de «\u00a0{text}\u00a0»' },
	'insights.place.of.nth': { en: 'of the {nth} “{text}”', fr: 'du {nth} «\u00a0{text}\u00a0»' },
	'insights.tag.beat.on': { en: 'beat {beat}', fr: 'temps {beat}' },
	'insights.tag.beat.after': { en: 'after beat {beat}', fr: 'après le temps {beat}' },
	'insights.event.lead.many': { en: 'In bars {bars},', fr: 'Aux mesures {bars},' }, // RULED 21:48
	'insights.event.barRange': { en: '{a} to {b}', fr: '{a} à {b}' }, // DESK DRAFT: a place that spans bars
	'insights.event.readingTopic.one': { en: 'Bar {bars}:', fr: 'Mesure {bars}\u00a0:' }, // DESK DRAFT: an event note's topic in Further reading
	'insights.event.readingTopic.many': { en: 'Bars {bars}:', fr: 'Mesures {bars}\u00a0:' }, // DESK DRAFT
	'insights.event.readingTopic.song': { en: 'This song:', fr: 'Cette pièce\u00a0:' }, // DESK DRAFT: the topic of the mezzo share line when it prints alone
	// THE LINES from what teachers and researchers observe (`insights/voice-lines.ts`). RULED by Dann on 2026-12-26, English and
	// French, one at a time; each line's number in his list and the time (UTC) are on it. Their citations stand in the sentence.
	'insights.event.sopranoMiddle': { en: 'About {share} of your singing in this song lies between {low} and {high}. Sopranos often experience a register shift here, midway through the middle voice (Miller 2000, p.\u00a0116). What helps your tone stay even through these notes?', fr: 'Environ {share} de votre chant dans cette pièce se situe entre {low} et {high}. Les sopranos y ressentent souvent un changement de registre, au milieu du médium (Miller 2000, p.\u00a0116). Qu’est-ce qui aide votre son à rester égal dans ces notes?' }, // RULED line 1, 07:45; "the middle voice" and « du médium », 2026-12-28
	'insights.event.voicedOnset': { en: '{where} [{consonant}] starts a high note. Nix (2002, p.\u00a0219) writes that voiced consonants “can be quite problematic on high pitches”. Garcia (n.d., p.\u00a047) writes that [m], [n], [d], and [b] “greatly assist the utterance of high notes”. Which do you find here?', fr: '{where} [{consonant}] commence une note aiguë. Selon Nix (2002, p.\u00a0219), les consonnes sonores peuvent poser problème dans l’aigu. Selon Garcia (1901, p.\u00a055), le léger bruit de [m], [n], [d] ou [b] peut «\u00a0dans quelques cas\u00a0» faciliter l’attaque de la note élevée. Que constatez-vous ici?' }, // RULED line 2, 07:46 and 07:47; "n.d.", 2026-12-28
	'insights.event.pretonicYa': { en: '{where} the я of “{word}” comes before the stress, on a higher note than the stressed syllable. *Ilya* writes [{vowel}]. In recordings of Russian art songs, singers reduced я more often in such places, usually toward [e], though they varied widely (Konoshenko 2020, pp. 73, 78). Which colour serves the word and the note for you?', fr: '{where} le я de «\u00a0{word}\u00a0» précède l’accent, sur une note plus haute que la syllabe accentuée. *Ilya* écrit [{vowel}]. Dans des enregistrements de mélodies russes, les interprètes réduisaient plus souvent le я à de tels endroits, en général vers [e], avec de grandes différences d’une personne à l’autre (Konoshenko 2020, p. 73, 78). Quelle couleur sert le mot et la note, selon vous?' }, // RULED line 3, 07:47
	'insights.event.mezzoClimb': { en: '{count} phrases in this song climb to your secondo passaggio or past it. For a mezzo-soprano, that climb moves away from the “comfort zone”, and may ask more of you than of a soprano (Lauricella 2021, p.\u00a024). How does your voice change as the line rises?', fr: '{count} phrases de cette pièce montent jusqu’à votre *secondo passaggio* ou au-delà. Chez la mezzo-soprano, cette montée s’éloigne de la zone de confort, et elle peut vous demander davantage qu’à une soprano (Lauricella 2021, p.\u00a024). Comment votre voix change-t-elle quand la ligne monte?' }, // RULED line 4, 07:48; {count} is always two or more
	'insights.event.tenorE4': { en: 'The line rises through E4 to G4 in bar {up}, and comes back down through E4 in bar {down}. In exercises on this pattern, tenors’ E4 “not infrequently” has the better timbre on the way down from G4 (Miller 1993, p.\u00a055). What can your falling E4 teach your rising one?', fr: 'La ligne monte au G4 en passant par le E4 à la mesure {up}, puis redescend par le E4 à la mesure {down}. Dans les exercices sur ce motif, il n’est pas rare que le E4 du ténor ait un meilleur timbre en redescendant du G4 (Miller 1993, p.\u00a055). Que peut apprendre votre E4 de la descente à celui de la montée?' }, // RULED line 5, 07:48
	'insights.event.tenorE4.sameBar': { en: 'In bar {up}, the line rises through E4 to G4, and comes back down through E4. In exercises on this pattern, tenors’ E4 “not infrequently” has the better timbre on the way down from G4 (Miller 1993, p.\u00a055). What can your falling E4 teach your rising one?', fr: 'À la mesure {up}, la ligne monte au G4 en passant par le E4, puis redescend par le E4. Dans les exercices sur ce motif, il n’est pas rare que le E4 du ténor ait un meilleur timbre en redescendant du G4 (Miller 1993, p.\u00a055). Que peut apprendre votre E4 de la descente à celui de la montée?' }, // RULED 2026-12-28: line 5 where one bar holds both E4s; only its first sentence differs
	'insights.event.belowSecondo': { en: 'About {share} of your singing in this song lies just below your secondo passaggio. A great deal of full-voiced singing here can invite a singer “to carry a heavy production higher than is optimal” (Nix 2002, p.\u00a0218). Where in this song could you lighten your sound?', fr: 'Environ {share} de votre chant dans cette pièce se situe juste sous votre *secondo passaggio*. Chanter beaucoup à pleine voix dans cette zone peut inciter à porter une émission lourde plus haut qu’il n’est souhaitable (Nix 2002, p.\u00a0218). Où pourriez-vous alléger votre son dans cette pièce?' }, // RULED line 6, 07:48
	'insights.event.contraltoChange': { en: 'About {share} of your singing in this song lies between {low} and {high}. The lower register change may come here for a true contralto, a little higher than for a mezzo-soprano (Miller 2000, p.\u00a0145). What helps your colour stay even through these notes?', fr: 'Environ {share} de votre chant dans cette pièce se situe entre {low} et {high}. Chez la vraie contralto, le changement de registre du grave peut se produire ici, un peu plus haut que chez la mezzo-soprano (Miller 2000, p.\u00a0145). Qu’est-ce qui aide votre couleur à rester égale dans ces notes?' }, // RULED line 7, 07:49
	// The consonant-cluster note (`insights/clusters.ts`) and the pointers to LEARN (`insights/learn-pointers.ts`), English and French RULED by Dann 2026-12-28 07:21 UTC. A song with several places lists them after the colon.
	'insights.event.cluster.lead':      { en: 'Four or more consonants sound in a row here: {places}.', fr: 'Quatre consonnes ou plus se suivent ici\u00a0: {places}.' },
	'insights.event.cluster.place.one': { en: '[{ipa}] in {words} (bar {bars})', fr: '[{ipa}] dans {words} (mesure {bars})' },
	'insights.event.cluster.place.many': { en: '[{ipa}] in {words} (bars {bars})', fr: '[{ipa}] dans {words} (mesures {bars})' },
	'insights.event.cluster.fact':      { en: 'Grayson advises singing such clusters quickly and lightly, as close to the next vowel as possible, as the legato line continues.', fr: 'Grayson conseille de chanter ces groupes avec rapidité et légèreté, le plus près possible de la voyelle suivante, tout en maintenant la ligne *legato*.' }, // Grayson 2012, p. 310
	'insights.learn.vowel':             { en: 'For more on {vowels}, see “{heading}” in LEARN.', fr: 'Pour en savoir plus sur {vowels}, voyez «\u00a0{heading}\u00a0» dans les LEÇONS.' },
	'insights.learn.cluster':           { en: 'For more on soft consonants in clusters, see “{heading}” in LEARN.', fr: 'Pour en savoir plus sur les consonnes molles dans les groupes, voyez «\u00a0{heading}\u00a0» dans les LEÇONS.' },
	// At the end of “Where this piece meets your voice” while either passaggio is blank (`singer-blocks.ts`); VOICE is the link. English and French RULED by Dann 2026-12-28 07:22 UTC.
	'insights.r2.needPassaggi':    { en: 'To see which notes sit near your passaggi, please add both in VOICE. If you don’t know them yet, your teacher can help you find them.', fr: 'Pour voir quelles notes se situent près de vos *passaggi*, veuillez les indiquer tous les deux dans VOIX. Si vous ne les connaissez pas encore, votre professeure ou professeur peut vous aider à les trouver.' },
	// Rows 22 and 23.
	'insights.r2.pieceTessitura':  { en: 'this piece’s tessitura',   fr: 'la tessiture de la pièce' },
	'insights.r2.yourTessitura':   { en: 'your comfortable working zone, typed',         fr: 'votre zone de travail confortable, telle que vous l’avez indiquée' },
	// The key to the octave index, once, in the method line of a French page whose prose names a pitch (DESK DEFAULT). French pitches are letters with the American index since QUEUE row 68 (Dann 2026-10-11 04:58); the key stays because a French reader's own index puts 440 Hz at la3. The English is never printed.
	'insights.r2.pitchKey':        { en: '(A4\u00a0=\u00a0440\u00a0Hz)',                              fr: '(A4\u00a0=\u00a0440\u00a0Hz)' },

	// ── N.168, first slice: the note comments (`brief-code-n168-first-slice_r2`) ──
	//    `comment-text.ts` assembles them; `comment.<register>.<part>` falls back to
	//    `comment.working.<part>`, the only register written in this slice.
	//    RATIFIED: English by Dann 2026-09-25 13:48, French 13:52, as the three
	//    rendered comments of `docs/sessions/templates-n168-working-register_r1`.
	//    Parts marked COMPOSED join ratified parts in a combination Dann has not
	//    read; parts marked OWED carry the ENGLISH IN BOTH SLOTS, the tree's
	//    precedent (`drawer.paper`): `t()` prints `[MISSING: key]` for an absent
	//    variant. Their French is drafted in the session memo for his ruling.
	// r7 (`~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/draft-three-comments_r7_2026-09-29.md`).
	// ENGLISH RATIFIED by Dann 2026-09-28 23:37 (r6), with r7's changes of 2026-09-29 22:51 and 23:23, as the
	// three rendered comments; parts marked COMPOSED generalize them to notes Dann has not read (build of
	// 2026-09-30). FRENCH: the three consequence sentences below and the three leads (jaw, closePosture,
	// lean) RATIFIED by Dann 2026-09-30 12:08 (`docs/sessions/french-comments_r1_2026-09-30.md`, table A).
	// The frame and where parts: Code's draft of 2026-09-30, RATIFIED by Dann 2026-09-30 12:25 (same record,
	// section C), with « un peu en dessous de » for "a little under" and, by the desk's default shown to him,
	// « juste en dessous de » for "just under". Whoop is « youhou » and the turn « changement de timbre ».
	// Markers: {fR1} is "(fR1)" on its first appearance on the comments page and nothing after it; *…* sets
	// in italics (a term of art); {cite:ROW+ROW} is the short citation of those rows of one work.
	'comment.working.frame.sustained': { en: 'This [{vowel}] on {pitch} is sustained for about {seconds} seconds{where}.', fr: 'Ce [{vowel}] sur {pitch} se prolonge environ {seconds} secondes{where}.' },
	// COMPOSED: the singular, and a score that states no tempo.
	'comment.working.frame.sustainedOne': { en: 'This [{vowel}] on {pitch} is sustained for about {seconds} second{where}.', fr: 'Ce [{vowel}] sur {pitch} se prolonge environ {seconds} seconde{where}.' },
	'comment.working.frame.sustainedUntimed': { en: 'This [{vowel}] on {pitch} is sustained{where}.', fr: 'Ce [{vowel}] sur {pitch} se prolonge{where}.' },
	'comment.working.frame.sits': { en: 'This [{vowel}] on {pitch} sits {where}.', fr: 'Ce [{vowel}] sur {pitch} se situe {where}.' },
	'comment.working.where.and': { en: ' and ', fr: ' et ' },
	'comment.working.where.above': { en: 'above the first resonance{fR1} of your [{vowel}]', fr: 'au-dessus de la première résonance{fR1} de votre [{vowel}]' },
	'comment.working.where.under': { en: 'a little under the first resonance{fR1} of your [{vowel}]', fr: 'un peu en dessous de la première résonance{fR1} de votre [{vowel}]' },
	// No frame calls the vowel "sung": every calibration reading is taken in vocal fry (`calib.welcome.fryAnswer`).
	// Dann 2026-10-11 19:42, extended to every vowel as a DESK DEFAULT (`OPEN.md`, "ROW 69's FRENCH AND THE WORD \"SUNG\"").
	'comment.working.where.turnJustPast': { en: 'just past where your [{vowel}] turns (about {turn})', fr: 'juste au-dessus de la hauteur où votre [{vowel}] change de timbre (autour de {turn})' }, // 2026-12-28, follows the ruling of 06:59 UTC; not shown to Dann by itself.
	// COMPOSED: "past", at 2 semitones or more over the turning pitch.
	'comment.working.where.turnPast': { en: 'past where your [{vowel}] turns (about {turn})', fr: 'au-dessus de la hauteur où votre [{vowel}] change de timbre (autour de {turn})' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'comment.working.where.secondoJustAbove': { en: 'just above your secondo passaggio', fr: 'juste au-dessus de votre *secondo passaggio*' },
	// COMPOSED: the [u] note's other places against the secondo.
	'comment.working.where.secondoAt': { en: 'at your secondo passaggio', fr: 'sur votre *secondo passaggio*' },
	'comment.working.where.secondoAbove': { en: 'above your secondo passaggio', fr: 'au-dessus de votre *secondo passaggio*' },
	'comment.working.where.secondoJustUnder': { en: 'just under your secondo passaggio', fr: 'juste en dessous de votre *secondo passaggio*' },
	// The consequence sentence (Dann 23:14): what the voice tends to do here on its own; but what resisting it tends to bring.
	// French RATIFIED by Dann 2026-09-30 12:08, « cri » for yell included.
	'comment.working.consequence.resonance': { en: 'Here the [{vowel}] tends toward *whoop* timbre on its own; but narrowing it instead of opening the mouth tends to thin it {cite:KVP2-022+KVP2-026}.', fr: 'Ici, le [{vowel}] tend de lui-même vers un timbre *youhou*; mais le resserrer au lieu d’ouvrir la bouche tend à l’amincir {cite:KVP2-022+KVP2-026}.' },
	'comment.working.consequence.turn': { en: 'The colour tends to close here on its own; but keeping it open can nudge it toward a *yell* {cite:PVA2-A-046+PVA2-B-014}.', fr: 'La couleur tend ici à se fermer d’elle-même; mais la garder ouverte peut la pousser vers un *cri* {cite:PVA2-A-046+PVA2-B-014}.' },
	'comment.working.consequence.closedU': { en: 'Here the [{vowel}] tends to open a little on its own {cite:RMR-057}; but keeping it closed tends toward *whoop* timbre {cite:PVA2-C-025}.', fr: 'Ici, le [{vowel}] tend à s’ouvrir un peu de lui-même {cite:RMR-057}; mais, gardé fermé, il tend vers un timbre *youhou* {cite:PVA2-C-025}.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	// The openers (`PRODUCT.md`, "A SUGGESTION IS AN OFFER"; French settled or ruled 13:04 to 13:05). {de} is « de » or « d’ ».
	// 1 and 5 are RETIRED from both rotations 2026-09-30 ("no 'try'", Dann 2026-09-29 22:51, `docs/memory/OPEN.md` §N.168); kept, unused.
	'comment.opener.1': { en: 'You might try {action}', fr: 'Vous pourriez essayer {de}{action}' },
	'comment.opener.2': { en: 'Consider {action}', fr: 'Vous pouvez songer à {action}' },
	'comment.opener.3': { en: 'You can experiment with {action}', fr: 'Il peut être intéressant {de}{action}' },
	'comment.opener.4': { en: 'One thing to explore is {action}', fr: 'Une piste à explorer\u00a0: {action}' },
	'comment.opener.5': { en: 'Try {action}', fr: 'Essayez {de}{action}' },
	'comment.opener.7': { en: '{author} suggests {action}', fr: '{author} propose {de}{action}' },
	// The suggestions: the action, then the closer where the source states an outcome the singer can hear or feel.
	// jaw, closePosture, and lean are r7's three leads, ENGLISH RATIFIED; FRENCH RATIFIED by Dann 2026-09-30 12:08
	// (closePosture after « Bozeman propose de »). jaw and lean carry their own opening words, so they take no opener.
	'comment.working.try.jaw.action': { en: 'You might let the jaw drop with the pitch, tongue tip forward', fr: 'Vous pourriez laisser la mâchoire descendre avec la hauteur, la pointe de la langue vers l’avant' },
	'comment.working.try.jaw.closer': { en: ', and notice whether the [{vowel}] keeps its colour', fr: ', et observer si le [{vowel}] garde sa couleur' },
	'comment.working.try.closePosture.action': { en: 'keeping a fairly close vowel posture through the turn and a little beyond it', fr: 'garder une posture vocalique assez fermée tout au long du changement de timbre, et un peu au-delà' },
	'comment.working.try.closePosture.closer': { en: '. Notice whether the colour closes more easily', fr: '. Observez si la couleur se ferme plus facilement' },
	'comment.working.try.lean.action': { en: 'If it suits your voice, let it lean toward [ʊ]', fr: 'Si cela convient à votre voix, laissez-le pencher vers [ʊ]' },
	'comment.working.try.lean.closer': { en: ', and notice whether the [{vowel}] keeps its colour', fr: ', et observez si le [{vowel}] garde sa couleur' },
	// Ratified 2026-09-25 13:48 and 13:52; "holds" became "keeps" under Dann's retirement of "hold" (2026-09-29 23:23).
	'comment.working.try.decrescendo.action': { en: 'easing into the note with a slight decrescendo', fr: 'aborder la note avec un léger *decrescendo*' },
	'comment.working.try.decrescendo.closer': { en: ', to see whether the [{vowel}] keeps its shape', fr: ', pour voir si le [{vowel}] garde sa forme' },
	'comment.working.try.legato.action': { en: 'singing the leap legato, thinking of the {pitch} as a note that asks for more energy, space, and depth, not simply a high one', fr: 'chanter le saut *legato*, en pensant au {pitch} comme à une note qui demande plus d\u2019énergie, d\u2019espace et de profondeur, et non simplement comme à une note aiguë' },
	// Ratified by Dann 2026-10-09 in both languages (`docs/memory/OPEN.md`, N.168). Miller 2004, *Solutions for Singers*, p. 79 (mixed) and p. 77 (preface).
	'comment.working.try.mixed.action': { en: 'singing the passage first entirely on [œ], then beginning each note on the briefest [œ] and moving at once to the written vowel, before returning to the text', fr: 'chanter d\u2019abord le passage entièrement sur [œ], puis chaque note sur un [œ] très bref qui passe aussitôt à la voyelle écrite, avant de revenir au texte' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'comment.working.try.preface.action': { en: 'singing \u201cyou\u201d on a quick five-note descending scale, then dropping the [j] and singing only the [{vowel}], keeping the same shape of lips and face', fr: 'chanter «\u00a0you\u00a0» sur cinq notes descendantes rapides, puis le [{vowel}] seul, sans le [j], en gardant la même forme des lèvres et du visage' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	// The comment's furniture. The tap label and counts RATIFIED by Dann 2026-09-30 11:02 in both languages (the counts were removed
	// 2026-11-04: nothing drew them once the other approaches moved into the observation), "try" retired
	// 2026-09-29 (Dayme, pp. 21 to 22; `docs/memory/OPEN.md` §N.168). The other lines' French RATIFIED by Dann 2026-09-30
	// 12:08 (`docs/sessions/french-comments_r1_2026-09-30.md`, table B): « commentaires » as `voiceIntake.appear.heading`
	// says it, « selon vos choix » for "by your settings".
	'comment.heading': { en: 'Comments on this piece', fr: 'Commentaires sur cette pièce' },
	// The sources box's heading RENAMED by Dann 2026-10-11 21:40 and 21:51 (`OPEN.md`), replacing "More to explore, and why".
	'comment.tap': { en: 'Further reading', fr: 'Lectures complémentaires' },
	// DRAFTS, not ratified (desk, 2026-11-03, `docs/sessions/brief-code-insights-further-reading_r2_2026-11-03.md`): the first
	// sentence of an observation's second paragraph, which holds its other approaches. Sentence form, each ending in a period,
	// so the suggestion after it keeps its own capital and opener. Two variants per count; `rotate` picks one per observation.
	// French avoids « piste », which opener 4 uses. Dann rules on the words, and on the French in particular (`CONTRACT.md` §7).
	'insights.r2.otherApproaches.one.a': { en: 'There is another way in.', fr: 'Il existe une autre approche.' },
	'insights.r2.otherApproaches.one.b': { en: 'You can also come at it differently.', fr: 'On peut aussi s’y prendre autrement.' },
	'insights.r2.otherApproaches.many.a': { en: 'There are other ways in.', fr: 'Il existe d’autres approches.' },
	'insights.r2.otherApproaches.many.b': { en: 'You can also come at it differently.', fr: 'On peut aussi s’y prendre autrement.' },
	// QUEUE row 130 (Dann 2026-10-14, explain once, then point back; built 2026-12-14, lane 142). EN and FR;
	// `explain-once.ts`.
	// RULED by Dann 2026-12-14: alsoAt 05:10 UTC (option 1 of three), pointBack 05:11 UTC (as drafted).
	'insights.r2.alsoAt.one': { en: 'The same approach serves you again in bar {bars}.', fr: 'La même approche vous sert encore à la mesure {bars}.' },
	'insights.r2.alsoAt.many': { en: 'The same approach serves you again in bars {bars}.', fr: 'La même approche vous sert encore aux mesures {bars}.' },
	'insights.r2.pointBack': { en: 'The observation at bar {bar} explains what happens here and offers approaches, with their sources.', fr: 'L’observation de la mesure {bar} explique ce qui se passe ici et propose des approches, sources à l’appui.' },
	'insights.r2.pointBack.pitched': { en: 'The observation at bar {bar}, on {pitch}, explains what happens here and offers approaches, with their sources.', fr: 'L’observation de la mesure {bar}, sur {pitch}, explique ce qui se passe ici et propose des approches, sources à l’appui.' },
	// DRAFTS, not ratified (desk, 2026-11-03, same brief): the topic a Further reading passage is cited for, in words, where the
	// tag «m. 6 · A3 · [u]» encoded it. « mesure {bar} » is adopted from `insights.r2.unlikely.range`. The second line stands in
	// when the sung note has no pitch to name; the brief gave one string, so this one is the build's addition (flagged in the report).
	'insights.r2.readingTopic': { en: '[{vowel}] on {pitch}, bar {bar}:', fr: '[{vowel}] sur {pitch}, mesure {bar} :' },
	'insights.r2.readingTopicNoPitch': { en: '[{vowel}], bar {bar}:', fr: '[{vowel}], mesure {bar} :' },
	'comment.more.one': { en: 'One more observation', fr: 'Une observation de plus' },
	'comment.more.many': { en: '{n} more observations', fr: '{n} observations de plus' },
	'comment.hidden.one': { en: 'One observation hidden by your settings', fr: 'Une observation masquée selon vos choix' },
	'comment.hidden.many': { en: '{n} observations hidden by your settings', fr: '{n} observations masquées selon vos choix' },
	'comment.sourcesCited': { en: 'Sources cited', fr: 'Sources citées' },
	// The Guide's Sources section (`brief-code-guide-sources_r1_2026-09-27.md` §6). RATIFIED by Dann in both languages 2026-09-27 01:02.
	'guide.sources.heading': { en: 'Sources', fr: 'Sources' },
	'guide.sources.deck': { en: 'Every work Ilya cites or builds on, in full, so that each claim can be checked at its page.', fr: 'Tous les ouvrages qu\u2019Ilya cite ou sur lesquels il s\u2019appuie, en référence complète, pour que chaque affirmation puisse être vérifiée à sa page.' },
	// Keys built from the group: GuideSources.svelte.
	'guide.sources.group.diction': { en: 'Russian lyric diction', fr: 'La diction lyrique russe' },
	'guide.sources.group.voice': { en: 'The voice and its acoustics', fr: 'La voix et son acoustique' },
	'guide.sources.group.texts': { en: 'Song texts', fr: 'Les textes chantés' },

	// ── N.172: the Insights intake, RATIFIED by Dann 2026-09-25, English 14:32 to 14:45,
	//    French 14:46 to 14:51 (`draft-n172-intake-survey_r1`, `draft-n172-intake-french_r1`).
	//    *piano* and *forte* are <em> in the French, rendered with {@html} like `footer.attribution`.
	'voiceIntake.intro': { en: '{count} quick questions so INSIGHTS understands your voice. Skip any you like, and change your answers whenever you want.', fr: '{count} questions rapides pour que les REMARQUES comprennent votre voix. Passez celles que vous voulez, et modifiez vos réponses quand vous le souhaitez.' },
	'voiceIntake.count.2': { en: 'Two', fr: 'Deux' },
	'voiceIntake.count.3': { en: 'Three', fr: 'Trois' },
	'voiceIntake.count.4': { en: 'Four', fr: 'Quatre' },
	'voiceIntake.count.5': { en: 'Five', fr: 'Cinq' },
	'voiceIntake.count.6': { en: 'Six', fr: 'Six' },
	'voiceIntake.count.7': { en: 'Seven', fr: 'Sept' },
	'voiceIntake.count.8': { en: 'Eight', fr: 'Huit' },
	'voiceIntake.count.9': { en: 'Nine', fr: 'Neuf' },
	'voiceIntake.count.10': { en: 'Ten', fr: 'Dix' },
	// Lane 113 (brief A1 r2 item 6, DESK DEFAULT): a full stop, as its five siblings end. French RULED by Dann, 2026-12-08; English a DESK DEFAULT.
	'voiceIntake.notSure': { en: 'Not sure.', fr: 'Je ne sais pas.' },
	'voiceIntake.clear': { en: 'Clear answer', fr: 'Effacer la réponse' },
	'voiceIntake.top.stem': { en: 'How is the top of your voice right now, around and above your secondo passaggio?', fr: 'Où en est votre aigu en ce moment, autour de votre <em>secondo passaggio</em> et au-dessus?' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'voiceIntake.top.1': { en: 'I cannot reach it reliably yet.', fr: 'Je ne l\u2019atteins pas encore de façon fiable.' },
	'voiceIntake.top.2': { en: 'I can reach it, but it feels unpredictable.', fr: 'Je peux l\u2019atteindre, mais c\u2019est imprévisible.' },
	'voiceIntake.top.3': { en: 'It works in practice when I prepare it.', fr: 'Cela fonctionne en travail personnel quand je le prépare.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'voiceIntake.top.4': { en: 'It is reliable in performance most of the time.', fr: 'C\u2019est fiable en concert la plupart du temps.' },
	'voiceIntake.top.5': { en: 'It is reliable, and I can colour it as I choose.', fr: 'C\u2019est fiable, et je peux le colorer à mon gré.' },
	'voiceIntake.bottom.stem': { en: 'How is the bottom of your range right now?', fr: 'Où en sont vos notes graves en ce moment?' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'voiceIntake.bottom.1': { en: 'The lowest notes do not sound reliably yet.', fr: 'Les notes les plus graves ne sortent pas encore de façon fiable.' },
	'voiceIntake.bottom.2': { en: 'The notes sound, but they lack body.', fr: 'Les notes sortent, mais elles manquent de corps.' },
	'voiceIntake.bottom.3': { en: 'They carry when I prepare them.', fr: 'Elles portent quand je les prépare.' },
	'voiceIntake.bottom.4': { en: 'They carry in performance most of the time.', fr: 'Elles portent en concert la plupart du temps.' },
	'voiceIntake.bottom.5': { en: 'They carry reliably, and I can colour them as I choose.', fr: 'Elles portent de façon fiable, et je peux les colorer à mon gré.' },
	'voiceIntake.passaggi.stem': { en: 'How does moving through your passaggi feel in your singing right now?', fr: 'Comment se passe en ce moment la traversée de vos <em>passaggi</em> quand vous chantez?' },
	'voiceIntake.passaggi.1': { en: 'I notice a clear shift in my sound there.', fr: 'J\u2019entends un net changement dans mon son à cet endroit.' },
	'voiceIntake.passaggi.2': { en: 'I can smooth it in exercises, not yet in songs.', fr: 'Je peux la rendre homogène dans les exercices, pas encore dans le répertoire.' },
	'voiceIntake.passaggi.3': { en: 'It is smooth in songs when I prepare it.', fr: 'Elle est homogène dans le répertoire quand je la prépare.' },
	'voiceIntake.passaggi.4': { en: 'It is smooth in performance most of the time.', fr: 'Elle est homogène en concert la plupart du temps.' },
	'voiceIntake.passaggi.5': { en: 'It is even throughout, and I can choose where the colour changes.', fr: 'Elle est égale d\u2019un bout à l\u2019autre, et je choisis où la couleur change.' },
	'voiceIntake.sustained.stem': { en: 'How do long, sustained notes go for you right now?', fr: 'Comment se passent vos notes prolongées en ce moment?' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'voiceIntake.sustained.1': { en: 'Long notes tire me quickly.', fr: 'Les notes longues me fatiguent vite.' },
	'voiceIntake.sustained.2': { en: 'I can sustain them, but the tone wavers or thins.', fr: 'Je peux les mener jusqu\u2019au bout, mais le son vacille ou s\u2019amincit.' },
	'voiceIntake.sustained.3': { en: 'They stay steady when I plan the breath.', fr: 'Elles restent stables quand je prévois mon souffle.' },
	'voiceIntake.sustained.4': { en: 'They are steady in performance most of the time.', fr: 'Elles sont stables en concert la plupart du temps.' },
	'voiceIntake.sustained.5': { en: 'They are steady, and I can shape them as I choose.', fr: 'Elles sont stables, et je peux les façonner à mon gré.' },
	'voiceIntake.softHigh.stem': { en: 'How is soft singing up high for you right now?', fr: 'Où en est votre chant <em>piano</em> dans l\u2019aigu en ce moment?' },
	'voiceIntake.softHigh.1': { en: 'I cannot sing softly up high yet.', fr: 'Je ne peux pas encore chanter <em>piano</em> dans l\u2019aigu.' },
	'voiceIntake.softHigh.2': { en: 'I can sing softly there, but it feels fragile.', fr: 'Je peux chanter <em>piano</em> dans l\u2019aigu, mais cela reste fragile.' },
	'voiceIntake.softHigh.3': { en: 'It works when I prepare it.', fr: 'Cela fonctionne quand je le prépare.' },
	'voiceIntake.softHigh.4': { en: 'It is reliable in performance most of the time.', fr: 'C\u2019est fiable en concert la plupart du temps.' },
	'voiceIntake.softHigh.5': { en: 'It is reliable, and I can move freely between soft and loud there.', fr: 'C\u2019est fiable, et je passe librement du <em>piano</em> au <em>forte</em> à cet endroit.' },
	// Ruled 2026-09-29: English Dann's (00:06, on Titze et al. 2015's symbols), French the
	// desk's draft ratified 00:07. Plain text, so no subscripts (`notation-reference_Titze-2015.md`).
	'voiceIntake.acoustics.stem': { en: 'How comfortable are you with voice acoustics terms such as fundamental (fo), harmonic (nfo), resonance (fR1), and formant (F1)?', fr: 'Dans quelle mesure êtes-vous à l\u2019aise avec des termes comme fondamentale (fo), harmonique (nfo), résonance (fR1) et formant (F1)?' },
	'voiceIntake.acoustics.1': { en: 'These terms are new to me.', fr: 'Ces termes sont nouveaux pour moi.' },
	'voiceIntake.acoustics.2': { en: 'I have heard them, but I do not use them.', fr: 'Je les ai déjà entendus, sans les employer.' },
	'voiceIntake.acoustics.3': { en: 'I know the main ideas: resonance, harmonics, and turning over.', fr: 'J\u2019en connais les idées principales\u00a0: la résonance, les harmoniques, le changement de timbre.' },
	'voiceIntake.acoustics.4': { en: 'I use them in my teaching or my practice.', fr: 'Je les emploie dans mon enseignement ou ma pratique.' },
	'voiceIntake.acoustics.5': { en: 'I read and discuss voice acoustics research.', fr: 'Je lis et commente la recherche en acoustique vocale.' },
	// English and French RULED by Dann, 2026-12-08, reopening his ratification of 2026-09-25 (lane 113): a fieldset legend that ends with a full stop, as `voiceIntake.appear.count` does.
	'voiceIntake.topics.stem': { en: 'Choose what you would like INSIGHTS to comment on.', fr: 'Choisissez ce que vous aimeriez que les REMARQUES commentent.' },
	'voiceIntake.topic.high': { en: 'High notes', fr: 'Les notes aiguës' },
	'voiceIntake.topic.low': { en: 'Low notes', fr: 'Les notes graves' },
	'voiceIntake.topic.passaggi': { en: 'Moving through the passaggi', fr: 'La traversée des <em>passaggi</em>' },
	'voiceIntake.topic.sustained': { en: 'Sustained notes', fr: 'Les notes prolongées' },
	'voiceIntake.topic.softHigh': { en: 'Soft singing up high', fr: 'Le chant <em>piano</em> dans l\u2019aigu' },
	'voiceIntake.topic.other': { en: 'Other things worth noticing', fr: 'Les autres points à relever' },
	'voiceIntake.appear.heading': { en: 'How comments appear', fr: 'Présentation des commentaires' },
	// Lane 113 (brief A1 r2 item 9): no "should". English and French RULED by Dann, 2026-12-08, his wording: a fieldset legend that ends with a full stop, an instruction parallel with `voiceIntake.topics.stem`.
	'voiceIntake.appear.count': { en: 'Choose how many suggestions each comment shows.', fr: 'Choisissez combien de suggestions chaque commentaire affiche.' },
	'voiceIntake.appear.two': { en: 'Two, with the rest a tap away', fr: 'Deux, les autres affichées sur demande' },
	'voiceIntake.appear.all': { en: 'All of them', fr: 'Toutes' },
	// Voice type slice A (2026-09-30). RATIFIED by Dann: the heading, hint, both group labels, Tier 1,
	// and the identity lines 00:27; the 29 Tier 2 labels 00:32 (`draft-voice-labels_r2_2026-09-30.md`).
	// Menu in sentence case; `voiceTypes.ts` lowers the first letter mid-line, keeping a name's capital.
	'voiceType.heading': { en: 'Voice type', fr: 'Type de voix' },
	// QUEUE row 167, lane 74 item 4. RATIFIED by Dann 2026-11-19 18:36, English and French in one message: the concession made at the moment of choice,
	// shown under the Tier 1 group when the singer picks contralto, countertenor, or bass-baritone (`voiceTypeBorrowingNote`, `voiceTypes.ts`; both pickers). Assembled by the desk from
	// `placeholder.borrowing` (ratified 09:43 and 09:52) and `calib.pane.notSure` (ratified 11:59); the only new clause is the join, built on `sheet.provenance`. The key name is a DESK DEFAULT.
	// {type} is the Tier 1 name and {borrowed} the staff (`placeholder.borrowing`'s two tokens). The apostrophe in « n’a » is U+2019, as in every French string here (OQLF).
	'voiceType.hint': { en: 'Choose the category you use for yourself. You can add a more specific one.', fr: 'Choisissez la catégorie dans laquelle vous vous classez. Vous pouvez la préciser.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'voiceType.more': { en: 'More specific (optional)', fr: 'Plus précis (facultatif)' },
	'voiceType.other': { en: 'Other (type your own)', fr: 'Autre (saisissez le vôtre)' },
	'voiceType.type.soprano': { en: 'Soprano', fr: 'Soprano' },
	'voiceType.type.mezzo-soprano': { en: 'Mezzo-soprano', fr: 'Mezzo-soprano' },
	'voiceType.type.contralto': { en: 'Contralto', fr: 'Contralto' },
	'voiceType.type.countertenor': { en: 'Countertenor', fr: 'Contre-ténor' },
	'voiceType.type.tenor': { en: 'Tenor', fr: 'Ténor' },
	'voiceType.type.baritone': { en: 'Baritone', fr: 'Baryton' },
	'voiceType.type.bass-baritone': { en: 'Bass-baritone', fr: 'Baryton-basse' },
	'voiceType.type.bass': { en: 'Bass', fr: 'Basse' },
	'voiceType.type.not-sure': { en: 'Not sure', fr: 'Je ne sais pas' },
	// QUEUE row 167, RATIFIED by Dann 2026-11-19 09:43 and 09:52 (`docs/sessions/ratified-voice-type-stand-ins_2026-11-19.md`, sections 3 and 5): the staff a borrowing type's placeholder values came from.
	// A staff name, not a voice type, so it cannot reuse a `voiceType.type.*` key ("mezzo and tenor" is Bozeman's shared staff). `borrowedStaffLabel` (`voiceTypes.ts`) reads them.
	'voiceType.staff.mezzo-soprano': { en: 'mezzo-soprano', fr: 'mezzo-soprano' },
	'voiceType.staff.bass': { en: 'bass', fr: 'basse' },
	'voiceType.staff.mezzo-tenor': { en: 'mezzo and tenor', fr: 'mezzo et ténor' },
	'voiceType.specific.coloratura-soprano': { en: 'Coloratura soprano', fr: 'Soprano colorature' },
	'voiceType.specific.soubrette': { en: 'Soubrette', fr: 'Soubrette' },
	'voiceType.specific.lyric-soprano': { en: 'Lyric soprano', fr: 'Soprano lyrique' },
	'voiceType.specific.spinto-soprano': { en: 'Spinto soprano', fr: 'Soprano spinto' },
	'voiceType.specific.dramatic-soprano': { en: 'Dramatic soprano', fr: 'Soprano dramatique' },
	'voiceType.specific.coloratura-mezzo': { en: 'Coloratura mezzo', fr: 'Mezzo-soprano colorature' },
	'voiceType.specific.lyric-mezzo': { en: 'Lyric mezzo', fr: 'Mezzo-soprano lyrique' },
	'voiceType.specific.dramatic-mezzo': { en: 'Dramatic mezzo', fr: 'Mezzo-soprano dramatique' },
	'voiceType.specific.contralto': { en: 'Contralto', fr: 'Contralto' },
	'voiceType.specific.countertenor': { en: 'Countertenor', fr: 'Contre-ténor' },
	'voiceType.specific.male-alto': { en: 'Male alto', fr: 'Alto masculin' },
	'voiceType.specific.sopranist': { en: 'Sopranist', fr: 'Sopraniste' },
	'voiceType.specific.haute-contre': { en: 'Haute-contre', fr: 'Haute-contre' },
	'voiceType.specific.tenor-altino': { en: 'Tenor altino', fr: 'Ténor altino' },
	'voiceType.specific.light-tenor': { en: 'Light tenor', fr: 'Ténor léger' },
	'voiceType.specific.lyric-tenor': { en: 'Lyric tenor', fr: 'Ténor lyrique' },
	'voiceType.specific.spinto-tenor': { en: 'Spinto tenor', fr: 'Ténor spinto' },
	'voiceType.specific.dramatic-tenor': { en: 'Dramatic tenor', fr: 'Ténor dramatique' },
	'voiceType.specific.heldentenor': { en: 'Heldentenor', fr: 'Heldentenor' },
	'voiceType.specific.character-tenor': { en: 'Character tenor', fr: 'Ténor bouffe' },
	'voiceType.specific.baryton-martin': { en: 'Baryton Martin', fr: 'Baryton Martin' },
	'voiceType.specific.lyric-baritone': { en: 'Lyric baritone', fr: 'Baryton lyrique' },
	'voiceType.specific.dramatic-baritone': { en: 'Dramatic baritone', fr: 'Baryton dramatique' },
	'voiceType.specific.heldenbariton': { en: 'Heldenbariton', fr: 'Heldenbariton' },
	'voiceType.specific.bass-baritone': { en: 'Bass-baritone', fr: 'Baryton-basse' },
	'voiceType.specific.basso-cantante': { en: 'Basso cantante', fr: 'Basse chantante' },
	'voiceType.specific.basso-buffo': { en: 'Basso buffo', fr: 'Basse bouffe' },
	'voiceType.specific.basso-profondo': { en: 'Basso profondo', fr: 'Basse profonde' },
	'voiceType.specific.octavist': { en: 'Octavist', fr: 'Octaviste' },
	'voiceIntake.appear.imagery': { en: 'Include imagery and metaphor cues', fr: 'Inclure des images et des métaphores' },	// N.82: the Markup watch band ("For your consideration"), in both languages. Ruled by
	// Dann 2026-09-28 15:04 to 15:10 (docs/sessions/n82-watch-band-draft_r1_2026-09-28.md,
	// "Rulings"). IPA sits in square brackets (15:06). French keys are solfège,
	// lowercase, and French repeats « en » before a second key. Each advice is an
	// ACTION, led by a rotated `comment.opener.{1..5}` as Insights leads its
	// suggestions, so no two advice sentences on the page share an opener.
	// The accidental in a key name reuses `notePicker.acc.flat` / `.sharp`.
	// The heading, re-ruled 2026-09-28: English Dann's (19:47), French the desk's
	// proposal ruled by Dann (19:48); « Pour votre considération » set aside as a calque.
	'watch.header': { en: 'For your consideration', fr: '\u00c0 consid\u00e9rer' },
	'watch.line.rangeBelow': { en: 'Bar {bar} drops below the range you gave.', fr: 'Mesure {bar}\u00a0: la note descend sous l\u2019étendue que vous avez indiquée.' },
	'watch.line.rangeAbove': { en: 'Bar {bar} rises above the range you gave.', fr: 'Mesure {bar}\u00a0: la note monte au-dessus de l\u2019étendue que vous avez indiquée.' },
	'watch.line.rangeBelowTranspose': { en: 'Bar {bar} drops below the range you gave; you may want to transpose {phrase}.', fr: 'Mesure {bar}\u00a0: la note descend sous l\u2019étendue que vous avez indiquée; vous pouvez songer à transposer {phrase}.' },
	'watch.line.rangeAboveTranspose': { en: 'Bar {bar} rises above the range you gave; you may want to transpose {phrase}.', fr: 'Mesure {bar}\u00a0: la note monte au-dessus de l\u2019étendue que vous avez indiquée; vous pouvez songer à transposer {phrase}.' },
	'watch.line.crossing': { en: 'Bar {bar}: your {vowel} meets your first resonance here, so the tone will want to turn full and heady, toward a whoop.', fr: 'Mesure {bar}\u00a0: votre {vowel} rencontre ici votre première résonance, de sorte que le son voudra devenir plein et de tête, vers le youhou.' },
	'watch.line.tighten': { en: 'Bar {bar}: the {vowel} at the top of your range and sustained here is an exposed spot where the vowel can tighten.', fr: 'Mesure {bar}\u00a0: le {vowel}, prolongé au sommet de votre étendue, est exposé\u00a0: la voyelle peut se resserrer.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'watch.line.turnover': { en: 'Bar {bar}: the {vowel} at the top of your range and sustained here is an exposed spot where the tone can spread or press.', fr: 'Mesure {bar}\u00a0: le {vowel}, prolongé au sommet de votre étendue, est exposé\u00a0: le son peut s’étaler ou se serrer.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'watch.line.passaggioWord': { en: 'Bar {bar}: \'{word}\' falls near your passaggio; expect to manage the turn.', fr: 'Mesure {bar}\u00a0: «\u00a0{word}\u00a0» tombe près de votre *passaggio*; préparez le changement de timbre.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'watch.line.passaggio': { en: 'Bar {bar}: your {vowel} falls near your passaggio; expect to manage the turn.', fr: 'Mesure {bar}\u00a0: votre {vowel} tombe près de votre *passaggio*; préparez le changement de timbre.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'watch.line.timbreOpenToClose': { en: 'Bar {bar}: your {vowel} turns open to close inside the word, so the colour shifts as you sing it.', fr: 'Mesure {bar}\u00a0: votre {vowel} passe du timbre ouvert au timbre fermé à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.' }, // RULED by Dann 2026-12-28, 06:55 UTC, Dann’s own words for open to close.
	'watch.line.timbreCloseToOpen': { en: 'Bar {bar}: your {vowel} turns close to open inside the word, so the colour shifts as you sing it.', fr: 'Mesure {bar}\u00a0: votre {vowel} passe du timbre fermé au timbre ouvert à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.' }, // RULED by Dann 2026-12-28, 06:55 UTC, Dann’s own words for open to close.
	'watch.line.timbreOpenToCloseWord': { en: 'Bar {bar}: your {vowel} on \'{word}\' turns open to close inside the word, so the colour shifts as you sing it.', fr: 'Mesure {bar}\u00a0: votre {vowel} sur «\u00a0{word}\u00a0» passe du timbre ouvert au timbre fermé à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.' }, // RULED by Dann 2026-12-28, 06:55 UTC, Dann’s own words for open to close.
	'watch.line.timbreCloseToOpenWord': { en: 'Bar {bar}: your {vowel} on \'{word}\' turns close to open inside the word, so the colour shifts as you sing it.', fr: 'Mesure {bar}\u00a0: votre {vowel} sur «\u00a0{word}\u00a0» passe du timbre fermé au timbre ouvert à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.' }, // RULED by Dann 2026-12-28, 06:55 UTC, Dann’s own words for open to close.
	'watch.line.sustain': { en: 'Bar {bar}: the longer {vowel} here sits on its pitch of turning, so the colour may feel unsteady as you sustain it.', fr: 'Mesure {bar}\u00a0: ce {vowel} prolongé se pose sur sa hauteur de changement de timbre; la couleur peut sembler instable.' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	// N.173 gate 4, a folded pattern names every bar (2026-09-28). The singular
	// lead is each `watch.line.*` template's own opening, so a folded line swaps
	// it for the plural. Drafted by Code, ratified by Dann 2026-09-28 20:44 ("ratify
	// both"; `PRODUCT.md`, "The folded watch line's lead").
	'watch.lead.one': { en: 'Bar {bar}', fr: 'Mesure {bar}' },
	'watch.lead.many': { en: 'Bars {bars}', fr: 'Mesures {bars}' },
	'watch.advice.iCrossing': { en: 'relaxing the jaw and leaning the vowel toward [{target}], giving it a touch more space, which can lift your first resonance clear of the pitch', fr: 'relâcher la mâchoire et orienter la voyelle vers [{target}], en lui donnant un peu plus d\u2019espace, ce qui peut dégager votre première résonance de la hauteur chantée' },
	'watch.advice.openOCrossing': { en: 'allowing the turn and letting the vowel open into that fuller, headier resonance; up here it can settle the tone rather than straining to stay bright', fr: 'accepter le changement de timbre et laisser la voyelle s\u2019ouvrir vers cette résonance plus pleine, plus tournée vers la tête; dans cet aigu, cela peut poser le son plutôt que de le forcer à rester clair' },
	'watch.advice.oCover': { en: 'allowing the vowel to open and darken toward [{target}]; that can be a more comfortable option than a close [o] this high', fr: 'laisser la voyelle s\u2019ouvrir et s\u2019assombrir vers [{target}]; cela peut être une option plus confortable qu\u2019un [o] fermé dans cet aigu' },
	'watch.advice.openTracking': { en: 'letting the jaw drop to open the vowel here, raising your first resonance to the pitch; that can ease the sound rather than keeping a close [{vowel}] squeezed this high', fr: 'laisser la mâchoire descendre pour ouvrir la voyelle ici, en élevant votre première résonance jusqu\u2019à la hauteur chantée; cela peut libérer le son, plutôt que de garder un [{vowel}] fermé et serré dans cet aigu' },
	'watch.advice.maleTurnover': { en: 'letting the [{vowel}] turn and gather here rather than spreading it open for more sound; up this high the ring tends to come from letting it settle, not from pushing it wider', fr: 'laisser le [{vowel}] changer de timbre et se rassembler ici, plutôt que de l\u2019ouvrir davantage pour obtenir plus de son; dans cet aigu, la brillance tend à venir d’un son qui se pose, et non d’un son qu’on élargit' }, // RULED by Dann 2026-12-28, 06:59 UTC.
	'watch.keyPhrase.one': { en: 'to {a}', fr: 'en {a}' },
	'watch.keyPhrase.two': { en: 'to {a} or {b}', fr: 'en {a} ou en {b}' },
	'watch.key.name': { en: '{tonic} {mode}', fr: '{tonic} {mode}' },
	'watch.key.tonic': { en: '{letter} {accidental}', fr: '{letter} {accidental}' },
	'watch.key.letter.C': { en: 'C', fr: 'do' },
	'watch.key.letter.D': { en: 'D', fr: 'ré' },
	'watch.key.letter.E': { en: 'E', fr: 'mi' },
	'watch.key.letter.F': { en: 'F', fr: 'fa' },
	'watch.key.letter.G': { en: 'G', fr: 'sol' },
	'watch.key.letter.A': { en: 'A', fr: 'la' },
	'watch.key.letter.B': { en: 'B', fr: 'si' },
	'watch.key.mode.major': { en: 'major', fr: 'majeur' },
	'watch.key.mode.minor': { en: 'minor', fr: 'mineur' },
	'watch.intervalPhrase.one': { en: '{direction} {a}', fr: '{a} {direction}' },
	'watch.intervalPhrase.shared': { en: '{direction} {a} or {b}', fr: '{a} ou {b} {direction}' },
	'watch.intervalPhrase.mixed': { en: '{dirA} {a} or {dirB} {b}', fr: '{a} {dirA} ou {b} {dirB}' },
	'watch.direction.down': { en: 'down', fr: 'vers le bas' },
	'watch.direction.up': { en: 'up', fr: 'vers le haut' },
	'watch.interval.1': { en: 'a semitone', fr: 'd\u2019un demi-ton' },
	'watch.interval.2': { en: 'a whole tone', fr: 'd\u2019un ton' },
	'watch.interval.3': { en: 'a minor third', fr: 'd\u2019une tierce mineure' },
	'watch.interval.4': { en: 'a major third', fr: 'd\u2019une tierce majeure' },
	'watch.interval.5': { en: 'a perfect fourth', fr: 'd\u2019une quarte juste' },
	'watch.interval.6': { en: 'a tritone', fr: 'd\u2019un triton' },
	// N.94, the Transposition ruler. RULED by Dann 2026-09-28 19:28 ("Ratified"), the
	// table in `brief-code-n94-key-ruler_r1_2026-09-28.md` §6, verbatim.
	// A source with no mode (a scan): the lines name the key signature, and the header the interval alone. Walk 5,
	// "by interval" (Dann on 2026-12-09 00:15 Toronto). Ratified by Dann on 2026-12-09 00:41 Toronto.
	'key.page.headerInterval': { en: 'Transposed {interval}, at the singer\u2019s choice.', fr: 'Transposition {interval}, au choix de l\u2019interpr\u00e8te.' },
	'key.sig.none': { en: 'no sharps or flats', fr: 'sans di\u00e8se ni b\u00e9mol' },
	'key.sig.sharp.one': { en: '1 sharp', fr: '1 di\u00e8se' },
	'key.sig.sharp.many': { en: '{n} sharps', fr: '{n} di\u00e8ses' },
	'key.sig.flat.one': { en: '1 flat', fr: '1 b\u00e9mol' },
	'key.sig.flat.many': { en: '{n} flats', fr: '{n} b\u00e9mols' },
	'key.band.try': { en: 'Try another key', fr: 'Essayer une autre tonalit\u00e9' },
	'key.band.backToPrinted': { en: 'As printed', fr: 'Tonalit\u00e9 imprim\u00e9e' },
	// key.ruler.readoutPick and key.dock.pick: Dann, 2026-12-08 22:18 Toronto rejected "Ilya's recommendation" and "Ilya's pick": the key name alone. Ilya still finds the key with fewer challenges, without saying so.
	'key.ruler.readoutPick': { en: '{interval} \u00b7 {key}', fr: '{interval} \u00b7 {key}' },
	'key.ruler.readout': { en: '{interval} \u00b7 {key}', fr: '{interval} \u00b7 {key}' },
	'key.page.header': { en: 'Transposed {interval} from {key}, at the singer\u2019s choice.', fr: 'Transposition {interval} \u00e0 partir de {key}, au choix de l\u2019interpr\u00e8te.' },
	// The readout's interval, a standalone phrase (brief §6): in French the
	// capitalized interval without « d’ », then « plus bas » or « plus haut »,
	// ruled form "Une tierce mineure plus bas". English is capitalized too. NOT the `watch.interval.*` form, which needs a verb before it.
	'key.ruler.down': { en: 'Down {a}', fr: '{a} plus bas' },
	'key.ruler.up': { en: 'Up {a}', fr: '{a} plus haut' },
	'key.ruler.interval.1': { en: 'a semitone', fr: 'Un demi-ton' },
	'key.ruler.interval.2': { en: 'a whole tone', fr: 'Un ton' },
	'key.ruler.interval.3': { en: 'a minor third', fr: 'Une tierce mineure' },
	'key.ruler.interval.4': { en: 'a major third', fr: 'Une tierce majeure' },
	'key.ruler.interval.5': { en: 'a perfect fourth', fr: 'Une quarte juste' },
	'key.ruler.interval.6': { en: 'a tritone', fr: 'Un triton' },
	// N.94 slice 2. RULED by Dann 2026-09-28 22:27 ("Ratified"), the table in
	// `brief-code-n94-slice2_r1_2026-09-28.md`, verbatim. The dimmed twin's count
	// line; the phone dock's two chips, whose {tonic} is `stopLabel`; and the
	// Insights range finding's pill.
	'key.ruler.doubleFlatOne': { en: 'Carries 1 double flat', fr: 'Comporte 1 double b\u00e9mol' },
	'key.ruler.doubleFlatMany': { en: 'Carries {n} double flats', fr: 'Comporte {n} doubles b\u00e9mols' },
	'key.ruler.doubleSharpOne': { en: 'Carries 1 double sharp', fr: 'Comporte 1 double di\u00e8se' },
	'key.ruler.doubleSharpMany': { en: 'Carries {n} double sharps', fr: 'Comporte {n} doubles di\u00e8ses' },
	'key.dock.asPrinted': { en: 'As printed \u00b7 {tonic}', fr: 'Tonalit\u00e9 imprim\u00e9e \u00b7 {tonic}' },
	'key.dock.pick': { en: '{tonic}', fr: '{tonic}' },
	// N.94, the ribbon as a semitone slider (brief-code-n94-ribbon-slider_r3_2026-11-26).
	// `orig` is RULED by Dann 2026-11-26 13:36, the same in both languages, and is a
	// deliberate second term for the printed key beside `key.band.backToPrinted`: do not
	// unify them. `respell` is the faded spelling's accessible name, never visible; its
	// {tonic} is `stopLabel`. Its French is the desk's DRAFT, not ruled. `undo` is adopted
	// from `clitic.undo`. `short.*` are the interval labels. The English is a DESK DEFAULT.
	// The French is RULED by Dann 2026-11-26 18:54, each two-part value with a no-break
	// space: `2de` is the OQLF's form for « seconde »; `3ce` and `4te` are built by analogy
	// with it, their use in French music writing not established; `J` for « juste » is the
	// desk's coinage; `TT` is unchanged (`OPEN.md`, N.94, ruling 20).
	'key.ruler.orig': { en: 'ORIG.', fr: 'ORIG.' },
	'key.ruler.respell': { en: 'Spell it {tonic} instead', fr: '\u00c9crire plut\u00f4t {tonic}' },
	'key.ruler.undo': { en: 'Undo', fr: 'Annuler' },
	'key.ruler.short.1': { en: 'm2', fr: '2de\u00a0m' },
	'key.ruler.short.2': { en: 'M2', fr: '2de\u00a0M' },
	'key.ruler.short.3': { en: 'm3', fr: '3ce\u00a0m' },
	'key.ruler.short.4': { en: 'M3', fr: '3ce\u00a0M' },
	'key.ruler.short.5': { en: 'P4', fr: '4te\u00a0J' },
	'key.ruler.short.6': { en: 'TT', fr: 'TT' },
	'insights.tryKey': { en: 'Try this key', fr: 'Essayer cette tonalit\u00e9' },
	// ── HOW ILYA SUGGESTS A KEY (N.182, row 71) ──────────────────────────
	//    ENGLISH AND FRENCH RATIFIED by Dann 2026-11-05 11:52 to 11:59 (`docs/memory/OPEN.md`, "ROW 71 (N.182): THE 43
	//    `insights.key.*` ENGLISH STRINGS, RATIFIED" and "... FRENCH STRINGS, RATIFIED"), seated as written by the integration
	//    of 2026-11-09 and pinned, value by value, in `lib/insights/key-strings.test.ts`. The French follows the OQLF (a
	//    no-break space before every colon, U+2019 apostrophes, *primo*, *secondo*, and *passaggio* in asterisk italics);
	//    « pièce » for "song" (« mélodie » until 2026-12-28), « changement de timbre » for where the vowels turn. No string here names a tab or a
	//    pitch, counts notes, or says "held" (Dann 2026-11-01).
	'insights.key.suits.primo': { en: 'No alternate key suggested: as it stands, the song stays inside your range and below {primo}.', fr: 'Aucune autre tonalité suggérée\u00a0: telle quelle, la pièce reste dans votre étendue et sous {primo}.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'insights.key.suits.secondo': { en: 'No alternate key suggested: as it stands, the song stays inside your range and below {secondo}.', fr: 'Aucune autre tonalité suggérée\u00a0: telle quelle, la pièce reste dans votre étendue et sous {secondo}.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'insights.key.suits.range': { en: 'No alternate key suggested: as it stands, the song stays inside your range.', fr: 'Aucune autre tonalité suggérée\u00a0: telle quelle, la pièce reste dans votre étendue.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'insights.key.noneBetter': { en: 'No better key: no other key within a tritone eases these challenges.', fr: 'Pas de meilleure tonalité\u00a0: aucune autre, à un triton ou moins, n’atténue ces difficultés.' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	'insights.key.noWorkable': { en: 'No key within a tritone brings this song inside your range. Taking it on as a technical project, or choosing other repertoire, is your decision.', fr: 'Aucune tonalité, à un triton ou moins, ne fait entrer cette pièce dans votre étendue. L’aborder comme un projet technique ou choisir un autre répertoire vous revient.' }, // 2026-12-28, follows the ruling of 06:56 UTC; not shown to Dann by itself. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	'insights.key.line': { en: '{readout}: {parts}.', fr: '{readout}\u00a0: {parts}.' },
	'insights.key.where.bar': { en: 'bar {n}', fr: 'la mesure {n}' },
	'insights.key.where.bars': { en: 'bars {from} to {to}', fr: 'les mesures {from} à {to}' },
	'insights.key.where.and': { en: '{a} and {b}', fr: '{a} et {b}' },
	'insights.key.where.elsewhere': { en: '{where}, and elsewhere', fr: '{where}, et ailleurs' },
	'insights.key.part.inside': { en: 'stays inside your range', fr: 'reste dans votre étendue' },
	'insights.key.part.above': { en: 'reaches above your range in {where}', fr: 'dépasse votre étendue vers l’aigu dans {where}' },
	'insights.key.part.below': { en: 'reaches below your range in {where}', fr: 'dépasse votre étendue vers le grave dans {where}' },
	'insights.key.part.by': { en: '{part}, by {interval}', fr: '{part} ({interval} au-delà)' },
	'insights.key.part.semitones': { en: '{n} semitones', fr: '{n} demi-tons' },
	'insights.key.part.primo': { en: '{fraction} of the singing sits at or above {primo}', fr: '{fraction} du chant se situe à la hauteur de {primo} ou au-dessus' },
	'insights.key.part.primoSome': { en: 'some of the singing sits at or above {primo}', fr: 'une partie du chant se situe à la hauteur de {primo} ou au-dessus' },
	'insights.key.part.primoNone': { en: 'nothing sits at or above {primo}', fr: 'rien ne se situe à la hauteur de {primo} ou au-dessus' },
	'insights.key.part.secondo': { en: '{fraction} of the singing sits above {secondo}', fr: '{fraction} du chant se situe au-dessus de {secondo}' },
	'insights.key.part.secondoSome': { en: 'some of the singing sits above {secondo}', fr: 'une partie du chant se situe au-dessus de {secondo}' },
	'insights.key.part.secondoNone': { en: 'nothing sits above {secondo}', fr: 'rien ne se situe au-dessus de {secondo}' },
	'insights.key.part.sustained': { en: 'a sustained note above {secondo}, in bar {bar}', fr: 'une note prolongée au-dessus de {secondo}, à la mesure {bar}' }, // RULED by Dann 2026-12-28, 06:52 UTC (« note prolongée »).
	'insights.key.part.sustainedNone': { en: 'no sustained note above {secondo}', fr: 'aucune note prolongée au-dessus de {secondo}' }, // RULED by Dann 2026-12-28, 06:52 UTC (« note prolongée »).
	'insights.key.part.turn': { en: '{fraction} of the singing sits past where your vowels turn', fr: '{fraction} du chant se situe au-delà du changement de timbre de vos voyelles' },
	'insights.key.terse.above': { en: 'above your range in {where}', fr: 'au-dessus de votre étendue dans {where}' },
	'insights.key.terse.below': { en: 'below your range in {where}', fr: 'sous votre étendue dans {where}' },
	'insights.key.why.range': { en: 'beyond the range you gave', fr: 'au-delà de l’étendue que vous avez indiquée' },
	'insights.key.why.passaggio': { en: 'where the voice turns', fr: 'au changement de timbre de la voix' },
	'insights.key.why.sustained': { en: 'a long note in the secondo passaggio', fr: 'une note longue dans le *secondo passaggio*' },
	'insights.key.fraction.quarter': { en: 'about a quarter', fr: 'environ un quart' },
	'insights.key.fraction.third': { en: 'about a third', fr: 'environ un tiers' },
	'insights.key.fraction.nearHalf': { en: 'nearly half', fr: 'près de la moitié' },
	'insights.key.fraction.half': { en: 'about half', fr: 'environ la moitié' },
	'insights.key.fraction.most': { en: 'more than half', fr: 'plus de la moitié' },
	'insights.key.noun.primo.plain': { en: 'your primo passaggio', fr: 'votre *primo passaggio*' },
	'insights.key.noun.primo.working': { en: 'your primo', fr: 'votre *primo*' },
	'insights.key.noun.primo.technical': { en: 'your primo passaggio', fr: 'votre *primo passaggio*' },
	'insights.key.noun.secondo.plain': { en: 'your secondo passaggio', fr: 'votre *secondo passaggio*' },
	'insights.key.noun.secondo.working': { en: 'your secondo', fr: 'votre *secondo*' },
	'insights.key.noun.secondo.technical': { en: 'your secondo passaggio', fr: 'votre *secondo passaggio*' },
	'insights.key.reveal.higher': { en: 'Show keys that reach higher', fr: 'Afficher les tonalités plus aiguës' },
	'insights.key.reveal.lower': { en: 'Show keys that reach lower', fr: 'Afficher les tonalités plus graves' },
	'insights.key.reveal.both': { en: 'Show keys that reach higher or lower', fr: 'Afficher les tonalités plus aiguës ou plus graves' },
	// ── THE TABLES OF CONTENTS, drawn by ReadingToc.svelte ───────────────────
	//    Moved here verbatim from language ternaries typed into the component
	//    (consistency batch 1, step 1). Each key is `toc.<learn|guide>.<heading id>`
	//    with the `learn-` or `guide-` prefix of the heading id dropped. The labels
	//    are deliberately shorter than the headings they point to. The two
	//    headings read `tab.learn` and `tab.guide`.
	'toc.learn.aria': { en: 'Table of contents', fr: 'Table des matières' },
	'toc.learn.title': { en: 'Russian Lyric Diction for Singers', fr: 'La diction lyrique russe pour chanteuses et chanteurs' },
	'toc.learn.about': { en: 'About This Module', fr: 'À propos de ce module' },
	'toc.learn.arc': { en: 'The Learning Arc', fr: 'L\u2019arc d\u2019apprentissage' },
	'toc.learn.unit-1': { en: '1 \u00b7 The Letters', fr: '1 \u00b7 Les lettres' },
	'toc.learn.u1-song': { en: 'The Alphabet Song', fr: 'La chanson de l\u2019alphabet' },
	'toc.learn.u1-alphabet': { en: 'The Alphabet', fr: 'L\u2019alphabet' },
	'toc.learn.u1-familiar': { en: 'What You Already Know', fr: 'Ce que vous connaissez d\u00e9j\u00e0' },
	'toc.learn.u1-signs': { en: 'The Two Signs', fr: 'Les deux signes' },
	'toc.learn.u1-yo': { en: 'A Note on \u27E8\u0401\u27E9', fr: 'Note sur \u27E8\u0401\u27E9' },
	'toc.learn.u1-glyphs': { en: 'The Glyph Table', fr: 'Le tableau des glyphes' },
	'toc.learn.u1-try': { en: 'Try This', fr: 'Essayez' },
	'toc.learn.unit-2': { en: '2 \u00b7 Stress', fr: '2 \u00b7 L\u2019accent tonique' },
	'toc.learn.u2-meaning': { en: 'Stress changes meaning', fr: 'L\u2019accent change le sens' },
	'toc.learn.u2-moves': { en: 'Stress moves', fr: 'L\u2019accent se d\u00e9place' },
	'toc.learn.u2-dictionary': { en: 'A dictionary problem', fr: 'Probl\u00e8me de dictionnaire' },
	'toc.learn.u2-sounds': { en: 'How stress sounds', fr: 'Comment l\u2019accent sonne' },
	'toc.learn.u2-try': { en: 'Try this', fr: 'Essayez' },
	'toc.learn.unit-3': { en: '3 \u00b7 Stressed Vowels', fr: '3 \u00b7 Les voyelles accentu\u00e9es' },
	'toc.learn.u3-inventory': { en: 'Stressed vowels are the targets', fr: 'Ce sont les voyelles accentu\u00e9es qui constituent les cibles' },
	'toc.learn.u3-note-o': { en: 'A note on [o]', fr: 'Un mot sur le [o]' },
	'toc.learn.u3-interpalatal': { en: 'Two vowels change colour near soft consonants', fr: 'Deux voyelles changent de couleur au voisinage des consonnes molles' },
	'toc.learn.u3-iotated': { en: 'Four vowel letters carry a hidden consonant', fr: 'Quatre lettres vocaliques portent une consonne cach\u00e9e' },
	'toc.learn.u3-yo': { en: '\u27E8\u0451\u27E9 is almost always stressed', fr: '\u27E8\u0451\u27E9 est presque toujours accentu\u00e9' },
	'toc.learn.u3-try': { en: 'Try this in Ilya', fr: 'Essayez dans Ilya' },
	'toc.learn.unit-4': { en: '4 \u00b7 Vowel Reduction', fr: '4 \u00b7 La r\u00e9duction vocalique' },
	'toc.learn.u4-akanye': { en: '\u27E8\u043E\u27E9 and \u27E8\u0430\u27E9 when unstressed', fr: '\u27E8\u043E\u27E9 et \u27E8\u0430\u27E9 sans accent' },
	'toc.learn.u4-ikanye': { en: '\u27E8\u0435\u27E9 and \u27E8\u044F\u27E9 toward [\u026A]', fr: '\u27E8\u0435\u27E9 et \u27E8\u044F\u27E9 vers [\u026A]' },
	'toc.learn.u4-reconstitution': { en: 'Reconstitution', fr: 'La reconstitution' },
	'toc.learn.u4-try': { en: 'Try this in Ilya', fr: 'Essayez dans Ilya' },
	'toc.learn.unit-5': { en: '5 \u00b7 The Consonants', fr: '5 \u00b7 Les consonnes' },
	'toc.learn.u5-familiar': { en: 'The consonant system', fr: 'Le syst\u00e8me consonantique' },
	'toc.learn.u5-pairs': { en: 'Voiced-voiceless pairs', fr: 'Paires vois\u00e9es-non vois\u00e9es' },
	'toc.learn.u5-attention': { en: 'Focused attention', fr: 'Attention cibl\u00e9e' },
	'toc.learn.u5-fixed': { en: 'Fixed hardness or softness', fr: 'Duret\u00e9 ou mollesse fixe' },
	'toc.learn.u5-signs': { en: 'The two signs', fr: 'Les deux signes' },
	'toc.learn.u5-devoicing': { en: 'Final devoicing', fr: 'D\u00e9voisement final' },
	'toc.learn.u5-try': { en: 'Try this in Ilya', fr: 'Essayez dans Ilya' },
	'toc.learn.unit-6': { en: '6 \u00b7 Palatalization', fr: '6 \u00b7 La palatalisation' },
	'toc.learn.u6-what': { en: 'What palatalization is', fr: 'Qu\u2019est-ce que la palatalisation?' },
	'toc.learn.u6-signals': { en: 'Signals on the page', fr: 'Rep\u00E9rer la palatalisation \u00E0 l\u2019\u00E9crit' },
	'toc.learn.u6-stops': { en: 'What stops the spread', fr: 'Les six fronti\u00E8res' },
	'toc.learn.u6-paired': { en: 'Paired versus unpaired', fr: 'Appari\u00E9es et non appari\u00E9es' },
	'toc.learn.u6-clusters': { en: 'Regressive in clusters', fr: 'R\u00E9gressive dans les groupes' },
	'toc.learn.u6-practice': { en: 'Putting it together', fr: 'Mise en pratique' },
	'toc.learn.u6-velari': { en: 'Velar-i [\u0268]', fr: 'Le i v\u00E9laire [\u0268]' },
	'toc.learn.unit-7': { en: '7 \u00b7 Assimilation and Boundaries', fr: '7 \u00b7 Assimilation et fronti\u00e8res' },
	'toc.learn.u7-two': { en: 'Two kinds of assimilation', fr: 'Deux formes d\u2019assimilation' },
	'toc.learn.u7-voiced': { en: 'Voiced meets voiceless', fr: 'Vois\u00e9e rencontre sourde' },
	'toc.learn.u7-stops': { en: 'What stops the spread', fr: 'Les limites du voisement' },
	'toc.learn.u7-boundary': { en: 'Across word boundaries', fr: 'D\u2019un mot \u00e0 l\u2019autre' },
	'toc.learn.u7-deletion': { en: 'Consonant deletion', fr: 'L\u2019effacement consonantique' },
	'toc.learn.u7-mergers': { en: 'Mergers and acquisitions', fr: 'Fusions et absorptions' },
	'toc.learn.u7-unusual': { en: '\u0441\u043A\u0443\u0447\u043D\u043E and \u0447\u0442\u043E', fr: '\u0441\u043A\u0443\u0447\u043D\u043E et \u0447\u0442\u043E' },
	'toc.learn.u7-geminates': { en: 'Geminates', fr: 'Les g\u00e9min\u00e9es' },
	'toc.learn.u7-tryit': { en: 'Try this in Ilya', fr: '\u00C0 vous de jouer' },
	'toc.learn.coda': { en: '8 \u00b7 What These Rules Do Not Teach', fr: '8 \u00b7 Les inclassables' },
	'toc.learn.try': { en: 'Try This', fr: 'Essayez' },
	'toc.learn.notation': { en: 'A Note on Notation', fr: 'Note sur la notation' },
	'toc.guide.aria': { en: 'Guide table of contents', fr: 'Table des matières du Guide' },
	'toc.guide.what': { en: 'What does Ilya do?', fr: 'Que fait Ilya?' },
	'toc.guide.schematic': { en: 'How the parts fit together', fr: 'Comment les éléments s\u2019articulent' },
	'toc.guide.paste': { en: 'Pasting a Russian text', fr: 'Saisie d\u2019un texte russe' },
	'toc.guide.source': { en: 'Why only one source?', fr: 'Pourquoi une seule source?' },
	'toc.guide.ai': { en: 'Is Ilya an AI tool?', fr: 'Ilya est-il un outil d\u2019IA?' },
	'toc.guide.role': { en: 'Your role as user', fr: 'R\u00f4le de l\u2019utilisateur' },
	'toc.guide.limits': { en: 'Limitations', fr: 'Limites d\u2019Ilya' },
	'toc.guide.future': { en: 'Where is Ilya headed?', fr: 'O\u00f9 va Ilya?' },
	'toc.guide.version': { en: 'Which Ilya is this?', fr: 'De quelle version d\u2019Ilya s\u2019agit-il?' },
	'toc.guide.cite': { en: 'How do I cite Ilya?', fr: 'Comment citer Ilya?' },
	'toc.guide.markup-forecast': { en: 'What INSIGHTS forecasts', fr: 'Ce que pr\u00e9voient les REMARQUES' },
	'toc.guide.markup-characteristics': { en: 'Voice characteristics', fr: 'Caract\u00e9ristiques vocales' },
	'toc.guide.markup-notation': { en: 'The notation conventions used by MELODY', fr: 'Les conventions de notation utilisées par le CHANT' },
	'toc.guide.walk-notation': { en: 'Notation preferences', fr: 'Les préférences de notation' },
	'toc.guide.contributors': { en: 'Contributors', fr: 'Collaborateurs' },
	'toc.guide.grayson-intro': { en: 'Introduction to Russian Lyric Diction', fr: 'Introduction \u00e0 Russian Lyric Diction' },
	'toc.guide.licences': { en: 'Licences and Acknowledgements', fr: 'Licences et remerciements' },
	'toc.guide.mitton-note': { en: "Builder's Note", fr: 'Mot du cr\u00e9ateur' },

	// ── Labels ──
	'app.title':                   { en: 'Ilya: sung Russian made easier', fr: 'Ilya\u00a0: le russe chanté, simplifié' },
	'console.selectWord':          { en: 'Select a word on the page to analyse it here.', fr: 'Sélectionnez un mot sur la page pour l’analyser ici.' },
	'inspector.spot.reduction':    { en: 'Spot reduction',               fr: 'Réduction ponctuelle' },
	'inspector.spot.reconstitution': { en: 'Spot reconstitution',        fr: 'Reconstitution ponctuelle' },
	// Rhyme lane 49, ruled 2026-11-11 23:05: the checkbox that sets an -кий rhyme reading aside; ticked, the word takes the stage reading.
	'inspector.rhyme.stage':       { en: 'Stage reading',                fr: 'Prononciation scénique' },
	// Rhyme lane 135, ruled by Dann 2026-12-11 15:00 Toronto: the line under the Stage reading box, naming the rhyming word (no IPA: the vowel follows the singer's notation).
	'inspector.rhyme.inForce':     { en: 'Sung to rhyme with «{word}» (Grayson 2012, p. 302).', fr: 'Se chante de façon à rimer avec «\u00a0{word}\u00a0» (Grayson 2012, p. 302).' },
	'inspector.rhyme.setAside':    { en: 'Stage reading, in place of the rhyme with «{word}».', fr: 'Prononciation scénique, plutôt que la rime avec «\u00a0{word}\u00a0».' },
	// Lane 157 part 5: the word card's line for a loanword read by Grayson's Appendix F (pp. 344-353). Wording delegated by Dann, final 2026-12-14.
	'inspector.loanword':          { en: 'A loanword. This reading follows lyric diction, which can differ from everyday speech (Grayson 2012, p. 344).', fr: 'Mot d’emprunt. Cette lecture suit la diction lyrique, qui peut différer de la prononciation parlée (Grayson 2012, p. 344).' },
	'inspector.resetWordAria':     { en: 'Reset word to engine defaults', fr: 'Réinitialiser le mot aux valeurs par défaut' },
	'inspector.editGlossAria':     { en: 'Edit gloss',                   fr: 'Modifier la glose' },
	// Lane 149, ruled by Dann 2026-12-14 06:01 UTC: the word card's line beside the circled T, above the gloss field.
	'inspector.machineGlossLine':  { en: 'Machine translation. Check it, and type your own below if you prefer.', fr: 'Traduction automatique. Vérifiez-la, et saisissez la vôtre ci-dessous si vous préférez.' },
	// The dictionary entry's part of speech (walk 5: « adjective » stood in English on the French page). RATIFIED by Dann
	// 2026-12-09 08:52 Toronto (project chat), the grammar's ordinary French names.
	// Keys built from the part of speech: DictionaryEntries.svelte.
	'inspector.pos.noun': { en: 'noun', fr: 'nom' },
	'inspector.pos.verb': { en: 'verb', fr: 'verbe' },
	'inspector.pos.adj': { en: 'adjective', fr: 'adjectif' },
	'inspector.pos.adv': { en: 'adverb', fr: 'adverbe' },
	'inspector.pos.prep': { en: 'preposition', fr: 'préposition' },
	'inspector.pos.conj': { en: 'conjunction', fr: 'conjonction' },
	'inspector.pos.pron': { en: 'pronoun', fr: 'pronom' },
	'inspector.pos.part': { en: 'particle', fr: 'particule' },
	'inspector.pos.intj': { en: 'interjection', fr: 'interjection' },
	'inspector.pos.num': { en: 'numeral', fr: 'numéral' },
	'inspector.pos.det': { en: 'determiner', fr: 'déterminant' },
	'inspector.pos.name': { en: 'proper noun', fr: 'nom propre' },
	// Row 179, RATIFIED by Dann 2026-11-03 20:21 (brief `brief-code-gloss-language-and-reuse_r3_2026-11-03.md`, "Strings"). Seated exactly.
	'inspector.glossOffer':        { en: 'Use for this word in your other songs', fr: 'Utiliser pour ce mot dans vos autres pièces' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'inspector.glossOfferDismiss': { en: 'Not now',                      fr: 'Pas maintenant' },
	'inspector.glossOfferDone':    { en: 'Used in your other songs',     fr: 'Utilisée dans vos autres pièces' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'inspector.glossOfferFailed':  { en: 'Could not be kept on this device', fr: 'Impossible de la conserver sur cet appareil' },
	'inspector.glossFromGlossary': { en: 'From your other songs',        fr: 'De vos autres pièces' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'inspector.glossStopUsing':    { en: 'Stop using',                   fr: 'Ne plus utiliser' },
	'select.noResults':            { en: 'No results',                   fr: 'Aucun résultat' },
	'select.resultCount.one':      { en: '{n} result',                   fr: '{n} résultat' },
	'select.resultCount.many':     { en: '{n} results',                  fr: '{n} résultats' },
	// ── N.199: the calibration screen's capture strings and the vowel-space sheet's (RATIFIED by Dann 2026-11-13 10:30 to 12:01; `OPEN.md` section N.199) ──
	//    Moved here from `voice/chart/draft-strings.ts` in Step 7. `{v}` is the bracketed symbol, `{n}` and `{count}` digits (Dann 11:52), `{name}` a vowel's
	//    spoken name; fill them with `tv`. French apostrophes are U+2019 and a French colon takes U+00A0 before it.
	'sheet.title': { en: 'Your vowel space', fr: 'Votre espace vocalique' },
	'sheet.subtitle': { en: 'The ten vowels of sung Russian, as your voice shapes them', fr: 'Les dix voyelles du russe chanté, telles que votre voix les façonne' },
	'sheet.readings': { en: 'Your readings', fr: 'Vos lectures' },
	'sheet.col.vowel': { en: 'Vowel', fr: 'Voyelle' },
	'sheet.col.fr1': { en: 'Hz and note', fr: 'Hz et note' },
	'sheet.col.fr2': { en: 'Hz and note', fr: 'Hz et note' },
	// N.203 sheet-english r2 / sheet-french r1, RATIFIED by Dann 2026-11-16 (01:13 English, 01:20 French), line 26b.
	'sheet.legend.sung': { en: 'A vowel you recorded, measured in vocal fry.', fr: 'Une voyelle que vous avez captée, mesurée en friture vocale.' },
	'sheet.legend.uncertain': { en: 'A ring marks an uncertain vowel: its samples didn’t match. Re-take it anytime.', fr: 'Un anneau marque une voyelle incertaine\u00a0: ses échantillons ne concordaient pas. Reprenez-la à tout moment.' },
	'sheet.legend.placeholder': { en: 'A research-based value for your chosen voice type. Your own profile replaces these once you’ve recorded all seven core vowels.', fr: 'Une valeur fondée sur la recherche pour le type de voix choisi. Votre propre profil la remplace une fois vos sept voyelles de base captées.' }, // RULED by Dann 2026-12-28, 06:56 UTC.
	'sheet.legend.synthetic': { en: 'A synthetic value, until you record this vowel.', fr: 'Une valeur de synthèse, jusqu’à ce que vous captiez cette voyelle.' },
	// LANE 106 (brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, item 6): English RULED by Dann 2026-12-04 19:27; the French is the desk's DRAFT, NOT RULED, pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts` until his French sitting.
	'sheet.legend.zones': { en: 'Coloured ovals are guides, not measurements of your voice. They come from research and from Ilya’s estimates. The lavender ovals mark [ɪ], [ɨ], [a], and [ʌ], which Ilya places in relation to the other six. Overlap between ovals is normal.', fr: 'Les ovales colorés sont des repères, et non des mesures de votre voix. Ils proviennent de la recherche et d’estimations d’Ilya. Les ovales lavande marquent [ɪ], [ɨ], [a] et [ʌ], qu’Ilya place par rapport aux six autres. Le chevauchement des ovales est normal.' },
	// LANE 106 (brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, item 6): English RULED by Dann 2026-12-04 19:35; the French is the desk's DRAFT, NOT RULED, pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts` until his French sitting. New: the legend's entry where no ovals are drawn (no type, "Not sure", or an id this build does not know).
	'sheet.legend.noZones': { en: 'The chart shows the vowels you have recorded. Choose a voice type to bring in the coloured ovals.', fr: 'Le graphique montre les voyelles que vous avez captées. Choisissez un type de voix pour faire apparaître les ovales colorés.' },
	'sheet.legend.hull': { en: 'The outline surrounds your recorded vowels. It is dashed until all ten are recorded.', fr: 'Le contour entoure vos voyelles captées. Il reste en pointillé jusqu’à ce que les dix soient captées.' },
	'sheet.axis.front': { en: 'tongue forward', fr: 'langue avancée' },
	'sheet.axis.back': { en: 'tongue back', fr: 'langue reculée' },
	'sheet.axis.open': { en: 'mouth more open', fr: 'bouche plus ouverte' },
	// QUEUE row 167, RATIFIED by Dann 2026-11-19 12:01 (`docs/sessions/ratified-voice-type-stand-ins_2026-11-19.md`; brief r4 section 4.10): the sources note names the staff the placeholder values were scaled to, `{borrowed}` (`borrowedStaffLabel`). The `.undeclared` form is for a voice with no staff to name ("Not sure", no type, an id this build does not know): its last clause is Dann's own ratified Guide wording, "the middle of its five staves" (DESK DEFAULT, not separately ratified).
	// LANE 106 (brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, item 6): English RULED by Dann 2026-12-04 19:39; the French is the desk's DRAFT, NOT RULED, pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts` until his French sitting.
	'sheet.provenance': { en: 'The ovals follow the form of Vennard’s vowel chart (*Singing: The Mechanism and the Technic*, 1967, p. 137); their values do not come from it. The ovals’ height, along the first resonance: Bozeman’s approximate bands (*Kinesthetic Voice Pedagogy*, 2nd ed., 2021, Figs. 8 to 10; for baritones, “Levels of Acoustic Registration”), widened by Ilya by 3 semitones below and 2 above. Their place along the second resonance: Mitton (2020), Table 5.3, one bass’s values, scaled by Ilya to the {borrowed} staff. Their width: Ilya’s own estimate. The lavender ovals: ratios Ilya fitted to the same bass’s values, applied to the staff’s values until you have recorded the seven core vowels, and to your own after that. Once you have recorded the seven, Ilya synthesizes [ɪ], [ɨ], and [ʌ] from your own voice (Barreda and Nearey 2018). For now, the reference is one singer’s measured vowels (Mitton 2020), and this will change to reflect new research as it is published.', fr: 'Les ovales suivent la forme du graphique vocalique de Vennard (*Singing: The Mechanism and the Technic*, 1967, p. 137); leurs valeurs n’en proviennent pas. Leur hauteur, le long de la première résonance : les bandes approximatives de Bozeman (*Kinesthetic Voice Pedagogy*, 2e éd., 2021, fig. 8 à 10; pour les barytons, “Levels of Acoustic Registration”), élargies par Ilya de 3 demi-tons vers le bas et de 2 vers le haut. Leur place le long de la deuxième résonance : Mitton (2020), tableau 5.3, les valeurs d’une seule basse, ajustées par Ilya à la portée de {borrowed}. Leur largeur : une estimation d’Ilya. Les ovales lavande : des rapports qu’Ilya a ajustés aux valeurs de cette même basse, appliqués aux valeurs de la portée jusqu’à ce que vous ayez capté les sept voyelles de base, puis aux vôtres. Une fois vos sept voyelles captées, Ilya synthétise [ɪ], [ɨ] et [ʌ] à partir de votre propre voix (Barreda et Nearey 2018). Pour l’instant, la référence est constituée des voyelles mesurées d’un chanteur (Mitton 2020); elle évoluera au fil des nouvelles recherches publiées.' },
	// LANE 106: retired where no zone is drawn (no type, "Not sure", an unknown id). Still read for an id `bucketFor` routes to a staff but `borrowedStaffLabel` does not name (`mezzo`, `mezzo soprano`, which are not Tier 1 ids), so it keeps its text. Pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts`.
	'sheet.provenance.undeclared': { en: 'Zones along the first resonance: Bozeman, *Kinesthetic Voice Pedagogy*, 2nd ed. (2021), Figs. 8 to 10; for baritones, Bozeman, “Levels of Acoustic Registration” (kenbozeman.com). The second resonance’s range: Bozeman, *Practical Vocal Acoustics*, 2nd ed. (2025), p. 35. Placeholder values: the centre of each zone for the first resonance, and Mitton (2020), Table 5.3, scaled to the middle of Ilya’s five staves, for the second. Each zone’s width along the second resonance is Ilya’s own estimate.', fr: 'Zones le long de la première résonance : Bozeman, *Kinesthetic Voice Pedagogy*, 2e éd. (2021), fig. 8 à 10; pour les barytons, Bozeman, “Levels of Acoustic Registration” (kenbozeman.com). Étendue de la deuxième résonance : Bozeman, *Practical Vocal Acoustics*, 2e éd. (2025), p. 35. Valeurs par défaut : le centre de chaque zone pour la première résonance, et Mitton (2020), tableau 5.3, ajusté au milieu des cinq portées d’Ilya, pour la deuxième. La largeur de chaque zone le long de la deuxième résonance est une estimation d’Ilya.' },
	'capture.title': { en: 'Your resonances', fr: 'Vos résonances' },
	'capture.count': { en: '{n} of 10', fr: '{n} sur 10' },
	'capture.count.core': { en: '{n} of 7 core vowels', fr: '{n} des 7 voyelles de base' },
	'capture.explain': { en: 'Each dot is one of your vowels: the higher your tongue, the higher the dot; the further forward, the nearer the front edge.', fr: 'Chaque point est l’une de vos voyelles : plus votre langue est haute, plus le point est haut; plus elle est avancée, plus il s’approche du bord avant.' },
	'capture.cue.ready': { en: 'Ready for {v}.', fr: 'Au tour de {v}.' },
	'capture.cue.isCaptured': { en: '{v} is captured.', fr: 'Vous avez capté {v}.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	'capture.cue.allTen': { en: 'All ten captured. This is your vowel space.', fr: 'Les dix voyelles sont captées. Voici votre espace vocalique.' },
	'capture.start': { en: 'Start {v}', fr: 'Commencer {v}' },
	'capture.retake': { en: 'Re-take {v}', fr: 'Reprendre {v}' },
	'capture.inProgress': { en: '{v} in progress', fr: '{v} en cours' },
	// UNUSED SINCE N.203 lane 59 Step 2: at ten recorded the main button reads Re-take, and "See your vowel space" is the way on. Kept, as the tree keeps its retired keys.
	'capture.done': { en: 'Done', fr: 'Terminé' },
	// N.203 sheet lines 15 and 16 (RATIFIED 2026-11-16 01:13 English, 01:20 French): the take line's four parts, and the cue for the first.
	'capture.part.breathe': { en: 'Breathe', fr: 'Respiration' },
	'capture.part.sing': { en: 'Sing', fr: 'Chant' },
	'capture.part.shape': { en: 'Shape', fr: 'Forme' },
	'capture.part.fry': { en: 'Fry', fr: 'Friture' },
	/* RULED by Dann, English and French, 2026-12-26 07:12 UTC. The breath is timed to it (`voice/count-in.ts`). */
	'capture.cue.rest': { en: 'Stop. Breathe, and maintain the shape of your vocal tract for that vowel.', fr: 'Arrêtez. Respirez, et maintenez la forme de votre conduit vocal pour cette voyelle.' },
	'capture.cue.breathe': { en: 'Breathe.', fr: 'Respirez.' },
	// N.203 counted forms and consent captions (sheet-english r2 and sheet-french r1, RATIFIED by Dann 2026-11-16 01:35; lines 22 and 23). Numbers in words,
	// two to nine (the sheets' rule "words (one to nine)", one being "the last one"); {vowels} is a bracketed list in `VOWELS` order, `capture.list.and` its word.
	'capture.finish.workOut.last': { en: 'Let Ilya synthesize the last one', fr: 'Laisser Ilya synthétiser la dernière' },
	'capture.finish.workOut.many': { en: 'Let Ilya synthesize the other {m}', fr: 'Laisser Ilya synthétiser les {m} autres' },
	// Lane 173 (Dann 2026-12-20 04:51 UTC: ten vowels are the goal, seven the minimum that lets Ilya produce helpful data): the two captions below replace the 2026-12-16 18:20 wording "so your profile is complete", which called seven complete while `calib.pane.all` calls ten complete. RATIFIED by Dann 2026-12-20 17:07 UTC (card, EN and FR).
	'capture.finish.workOut.caption': { en: 'You have recorded the seven core vowels, so Ilya now works from your own voice. Record {vowels} to complete your profile. If these vowels are still new to you, let Ilya synthesize them until you do.', fr: 'Vous avez capté les sept voyelles de base\u00a0: Ilya travaille maintenant à partir de votre propre voix. Captez {vowels} pour compléter votre profil. Si ces voyelles vous sont encore nouvelles, laissez Ilya les synthétiser d’ici là.' },
	'capture.finish.workOut.captionLast': { en: 'You have recorded the seven core vowels, so Ilya now works from your own voice. Record {vowel} to complete your profile. If this vowel is still new to you, let Ilya synthesize it until you do.', fr: 'Vous avez capté les sept voyelles de base\u00a0: Ilya travaille maintenant à partir de votre propre voix. Captez {vowel} pour compléter votre profil. Si cette voyelle vous est encore nouvelle, laissez Ilya la synthétiser d’ici là.' },
	'capture.list.and': { en: 'and', fr: 'et' },
	'capture.number.2': { en: 'two', fr: 'deux' },
	'capture.number.3': { en: 'three', fr: 'trois' },
	'capture.number.4': { en: 'four', fr: 'quatre' },
	'capture.number.5': { en: 'five', fr: 'cinq' },
	'capture.number.6': { en: 'six', fr: 'six' },
	'capture.number.7': { en: 'seven', fr: 'sept' },
	'capture.number.8': { en: 'eight', fr: 'huit' },
	'capture.number.9': { en: 'nine', fr: 'neuf' },
	// N.203 sheet line 17, RATIFIED (2026-11-16 01:13 English, 01:20 French): the first-time explanation, with {v} the bracketed symbol.
	// LANE 106 (brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, item 6): English RULED by Dann 2026-12-04 19:23; the French is the desk's DRAFT, NOT RULED, pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts` until his French sitting.
	'capture.firstTime': { en: 'Start gives you a breath, then sing {v} as you usually do, comfortably on a low or middle note, to coordinate the shape of your vocal tract. Then stop singing, but maintain that shape without sound. Now begin again: this time phonate through that vowel shape using easy vocal fry. Ilya compares two fry samples to find your resonances.', fr: '«\u00a0Commencer\u00a0» vous laisse le temps d’une respiration; chantez ensuite {v} comme d’habitude, confortablement, dans le grave ou le médium, pour coordonner la forme de votre conduit vocal. Puis arrêtez de chanter, mais maintenez cette forme sans son. Recommencez alors\u00a0: cette fois, faites passer le son par cette forme vocalique, en friture vocale aisée. Ilya compare deux échantillons de friture pour trouver vos résonances.' }, // 2026-12-28, follows the ruling of 06:57 UTC; not shown to Dann by itself. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.
	// N.203 sheet line 24, RATIFIED by Dann 2026-11-16 01:13 and 01:20.
	'capture.seeSpace': { en: 'See your vowel space', fr: 'Voir votre espace vocalique' },
	'capture.stop': { en: 'Stop', fr: 'Arrêter' },
	'capture.clearAll': { en: 'Clear all', fr: 'Tout effacer' },
	// N.203 words supplement r1, RATIFIED by Dann 2026-11-16 01:38, item 1.
	'capture.hide': { en: 'Hide the chart and the readout during a take', fr: 'Masquer le graphique et l’affichage pendant une prise' },
	'capture.hidden': { en: 'The chart and the readout are hidden during the take. They return when this vowel is captured.', fr: 'Le graphique et l’affichage sont masqués pendant la prise. Ils réapparaissent quand cette voyelle est captée.' },
	// N.203 sheet-english r2 / sheet-french r1, RATIFIED by Dann 2026-11-16 (01:13 English, 01:20 French), line 18.
	'capture.hint.first': { en: 'Tap a vowel to focus on it. Tap Start to record it.', fr: 'Appuyez sur une voyelle pour l’afficher. Appuyez sur «\u00a0Commencer\u00a0» pour la capter.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	// N.203 sheet-english r2 / sheet-french r1, RATIFIED by Dann 2026-11-16 (01:13 English, 01:20 French), line 19.
	'capture.hint.active': { en: 'Stop ends this take and sets it aside.', fr: 'Arrêter met fin à cette prise et la met de côté.' },
	'capture.hint.retake': { en: 'Re-take {v} anytime. A clear new take replaces the earlier one.', fr: 'Reprenez {v} à tout moment. Une nouvelle prise nette remplace la précédente.' },
	// RATIFIED by Dann 2026-11-19 12:01 (brief r4 section 4.10): the old text said "from your voice type", which was false for contralto, countertenor, and bass-baritone (`stand-ins.ts` takes a neighbour's staff). `{borrowed}` is `borrowedStaffLabel` on the Tier 1 id.
	// LANE 106: retired where no zone is drawn (no type, "Not sure", an unknown id). Still read for an id `bucketFor` routes to a staff but `borrowedStaffLabel` does not name (`mezzo`, `mezzo soprano`, which are not Tier 1 ids), so it keeps its text. Pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts`.
	'capture.hint.toGo': { en: '{count} core vowels to go, in any order.', fr: 'Il reste {count} voyelles de base, dans l’ordre de votre choix.' },
	'capture.hint.toGoOne': { en: '1 core vowel to go.', fr: 'Il reste 1 voyelle de base.' },
	'capture.unclear': { en: 'Ilya didn’t get a clear reading that time. Try once more.', fr: 'Ilya n’a pas obtenu de mesure nette cette fois-ci. Essayez de nouveau.' }, // RULED by Dann 2026-12-28, 06:57 UTC.
	'capture.outsideAdult': { en: 'That reading landed outside the resonances of any adult voice, so Ilya has set it aside. Try once more.', fr: 'Cette lecture se situe en dehors des résonances de toute voix adulte; Ilya l’a donc mise de côté. Essayez de nouveau.' },
	'capture.stuck.core': { en: 'This vowel isn’t reading clearly yet. Skip it for now, and Ilya brings it back once you’ve recorded the others.', fr: 'Cette voyelle ne se lit pas encore nettement. Passez-la pour l’instant\u00a0: Ilya vous la proposera de nouveau une fois les autres captées.' },
	'capture.stuck.skip': { en: 'Come back to it later', fr: 'Y revenir plus tard' },
	'capture.stuck.synthetic': { en: '{v} isn’t reading clearly today. Its synthetic value stays in place, so your profile stays complete. Try it again now, or come back another day.', fr: '{v} ne se lit pas nettement aujourd’hui. Sa valeur de synthèse reste en place\u00a0: votre profil reste complet. Réessayez-la maintenant ou revenez un autre jour.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'capture.stuck.kept': { en: '{v} isn’t reading clearly today. Your earlier take stays in place, so your profile is unchanged. Try it again now, or come back another day.', fr: '{v} ne se lit pas nettement aujourd’hui. Votre prise précédente reste en place\u00a0: votre profil est inchangé. Réessayez-la maintenant ou revenez un autre jour.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'capture.stuck.last': { en: '{v} isn’t reading clearly today. Ilya builds your profile from all seven core vowels in one set. Try it again now, or come back another day and start a fresh set.', fr: '{v} ne se lit pas nettement aujourd’hui. Ilya établit votre profil à partir des sept voyelles de base captées en une seule série. Réessayez-la maintenant ou revenez un autre jour pour commencer une nouvelle série.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'capture.stuck.tryAgain': { en: 'Try again', fr: 'Réessayer' },
	'capture.stuck.anotherDay': { en: 'Another day', fr: 'Un autre jour' },
	/* The circle-back (`voice/VowelCapture.svelte`). RULED by Dann, English and French, 2026-12-26: `thirdFry` 07:25 UTC, and `stillApart`, `capture.button.uncertain`, `sheet.legend.uncertain`, and the last sentence of `capture.firstTime` 08:01 UTC. */
	'capture.thirdFry': { en: 'Your two samples of {v} don’t match, and a third will help Ilya choose between them. Please record {v} once more.', fr: 'Vos deux échantillons de {v} ne concordent pas\u00a0: un troisième aidera Ilya à trancher. Veuillez capter {v} une fois de plus.' },
	'capture.stillApart': { en: 'Your three samples of {v} still don’t match, so Ilya averages the two closest and marks {v} as uncertain. Re-take it anytime.', fr: 'Vos trois échantillons de {v} ne concordent toujours pas\u00a0: Ilya fait la moyenne des deux plus proches et marque {v} comme incertaine. Reprenez-la à tout moment.' },
	'capture.skipped.one': { en: 'One more: {v}, which you skipped earlier. Try it now.', fr: 'Encore une\u00a0: {v}, que vous avez passée plus tôt. Essayez-la maintenant.' },
	'capture.skipped.many': { en: '{vowels}, which you skipped earlier. Try them now.', fr: '{vowels}, que vous avez passées plus tôt. Essayez-les maintenant.' },
	'capture.leave.body': { en: 'Ilya saves your profile once all seven core vowels are recorded. You have {n} to go. If you leave now, you begin a fresh set next time.', fr: 'Ilya enregistre votre profil une fois les sept voyelles de base captées. Il vous en reste {n}. Si vous quittez maintenant, vous repartirez d’une nouvelle série la prochaine fois.' },
	'capture.leave.carryOn': { en: 'Carry on', fr: 'Continuer' },
	'capture.leave.leave': { en: 'Leave', fr: 'Quitter' },
	// LANE 106 (brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, item 6): English RULED by Dann 2026-12-04 19:33; the French is the desk's DRAFT, NOT RULED, pinned in the DRAFT block of `voice/chart/ratified-strings.test.ts` until his French sitting. New: on the capture screen, in place of `capture.hint.placed.untyped` and `capture.hint.toGo`, where the vowel in the selection has no zone.
	'capture.hint.noZones': { en: 'Your vowels appear as you record them. Coloured ovals appear when you choose a voice type.', fr: 'Vos voyelles apparaissent à mesure que vous les captez. Les ovales colorés apparaissent quand vous choisissez un type de voix.' },
	// N.203 sheet-english r2 / sheet-french r1, RATIFIED by Dann 2026-11-16 (01:13 English, 01:20 French), line 20.
	'capture.hint.finished': { en: 'Tap any vowel to focus on it. Re-take records it again.', fr: 'Appuyez sur une voyelle pour l’afficher. «\u00a0Reprendre\u00a0» la capte de nouveau.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'capture.hint.confirmClear': { en: 'Tap Clear all to clear every reading for this voice.', fr: 'Appuyez sur «\u00a0Tout effacer\u00a0» pour effacer toutes les lectures de cette voix.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'capture.button.sung': { en: 'recorded', fr: 'captée' },
	'capture.button.uncertain': { en: 'uncertain', fr: 'incertaine' },
	'capture.button.placed': { en: 'synthetic value', fr: 'valeur de synthèse' },
	'capture.button.notYet': { en: 'not yet recorded', fr: 'pas encore captée' },
	'capture.button.selected': { en: 'selected', fr: 'sélectionnée' },
	'capture.bar': { en: 'Progress of this take', fr: 'Progression de cette prise' },
	'capture.chartAlt': { en: 'Chart of the vowel zones. It moves in on the vowel in focus, and a dot shows each reading.', fr: 'Graphique des zones des voyelles. Il se rapproche de la voyelle affichée, et un point montre chaque lecture.' },
	'capture.drawingAlt': { en: 'Side view of the mouth and throat for {name}', fr: 'Vue de profil de la bouche et de la gorge pour {name}' },
	'capture.vowels': { en: 'The ten vowels', fr: 'Les dix voyelles' },
	'sheet.print': { en: 'Print this sheet', fr: 'Imprimer cette feuille' },
	// Lane 173: the hollow-dot half is row B11, RATIFIED by Dann 2026-12-16 18:25 UTC (messaging-seven-core r4) and never applied; "sang" becomes "recorded" / « captée » per his verb ruling (2026-12-16 05:37 UTC: "fry is not singing").
	'sheet.chartAlt': { en: 'Chart of your vowel space. Each vowel is a coloured zone, a filled dot where you recorded it, or a hollow dot for a research-based placeholder or a synthetic value.', fr: 'Graphique de votre espace vocalique. Chaque voyelle est une zone colorée, un point plein là où vous l’avez captée, ou un point évidé pour une valeur fondée sur la recherche ou une valeur de synthèse.' },
	// N.199 Step 6b: the drawing credit lines, RATIFIED by Dann 2026-11-13 11:35 ("I ratify these lines."); U+00A0 before the colon in French.
	'capture.credit.plate': { en: 'Drawing: Dann Mitton, after Bolla (1981), plate {n}.', fr: 'Dessin : Dann Mitton, d’après Bolla (1981), planche {n}.' },
	'capture.credit.noPlate': { en: 'Drawing: Dann Mitton. Bolla has no plate for this vowel.', fr: 'Dessin : Dann Mitton. Bolla ne donne pas de planche pour cette voyelle.' },
	// THE WELCOME SHEET. Rebuilt 2026-12-04 (`docs/sessions/brief-code-welcome-sheet-rebuild_r3_2026-12-03.md`) to the two boards Dann ratified 2026-12-03 (English and
	// design 22:56 and 22:58, French 23:04), filed at `docs/sessions/welcome-sheet/ilya-welcome-2026-12-03-en.html` and `-fr.html`. Every value below was taken by script from
	// those two files, not typed; `welcome-strings.test.ts` pins each pair against them. `welcome.title` and `welcome.lead` are unchanged from the sheet of 2026-11-15. The
	// `<em>` tags and links render with {@html}; each link opens in a new tab (`target="_blank" rel="noopener"`, as `footer.attribution`'s do) so a singer who follows one does
	// not leave the sheet. Dann's dissertation title carries `class="nowrap"` where the board carries `style="white-space: nowrap"`, so the phone layout can lift it. The licence
	// name links to gnu.org (DESK DEFAULT; the board's `#licences` is a mockup placeholder). Begin reuses `calib.welcome.beginButton` (en "Begin", fr "Commencer"). The flag of
	// Canada is drawn by the component after `welcome.madeIn`. The 83-word paragraph (`welcome.body`) left the sheet by Dann's ruling of 2026-12-03 21:38 and now lives in the Guide's How Ilya Works as markup.
	// ── The install banner ───────────────────────────────────────
	// The Chrome line was ratified by Dann 2026-11-09 23:14; `phoneReason`, why installing helps, 2026-12-14 (lane 148, shown on a phone only).
	'install.heading': { en: 'Make <em>Ilya</em> yours', fr: 'Faites d’<em>Ilya</em> le vôtre' },
	'install.body': { en: 'Install <em>Ilya</em> on this device for your own persistent workspace. It works offline too.', fr: 'Installez <em>Ilya</em> sur cet appareil pour disposer de votre propre espace de travail persistant. <em>Ilya</em> fonctionne aussi hors ligne.' },
	'install.button': { en: 'Install', fr: 'Installer' },
	'install.later': { en: 'Not now', fr: 'Plus tard' },
	'install.iosHeading': { en: 'Add <em>Ilya</em> to your Home Screen', fr: 'Ajoutez <em>Ilya</em> à votre écran d’accueil' },
	'install.iosSafari': { en: 'Tap the <strong>Share</strong> button below, then choose <strong>Add to Home Screen</strong>.', fr: 'Appuyez sur le bouton <strong>Partager</strong> en bas, puis choisissez <strong>Sur l’écran d’accueil</strong>.' },
	'install.iosChrome': { en: 'In Chrome, tap the <strong>Share</strong> button at the right inside the address bar, tap <strong>View More</strong>, then choose <strong>Add to Home Screen</strong>.', fr: 'Dans Chrome, appuyez sur le bouton <strong>Partager</strong>, à droite dans la barre d’adresse, puis sur <strong>Afficher plus</strong>, et choisissez <strong>Sur l’écran d’accueil</strong>.' },
	'install.iosClose': { en: 'Got it', fr: 'Compris' },
	'install.phoneReason': { en: 'It helps keep your songs and your voice profile on this phone.', fr: 'Vos pièces et votre profil vocal resteront plus sûrement sur ce téléphone.' }, // RULED by Dann 2026-12-28, 06:58 UTC. Then 2026-12-28 23:29 UTC, Karine St-Pierre’s French.

	'welcome.beta': { en: 'Public beta', fr: 'Bêta publique' },
	'welcome.title': { en: 'Sung Russian made easier.', fr: 'Le russe chanté, simplifié.' },
	'welcome.lead': { en: '<em>Ilya</em> can make mistakes.', fr: '<em>Ilya</em> peut se tromper.' },
	'welcome.caution': { en: 'Confirm everything with your teacher or coach.', fr: 'Vérifiez toujours les informations auprès de votre professeure, de votre professeur ou de votre coach.' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'welcome.credit': { en: 'Made by <a target="_blank" rel="noopener" href="https://dannmitton.com">Dann Mitton</a>, voice teacher and researcher, on the method in Craig Grayson\u2019s <a target="_blank" rel="noopener" href="https://hdl.handle.net/1773/20548"><em>Russian Lyric Diction</em></a> (Washington, 2012) and on Dann’s own doctoral research, <a target="_blank" rel="noopener" class="nowrap" href="https://hdl.handle.net/1807/100864"><em>Sung Russian for the Low Male Voice Classical Singer</em></a> (Toronto, 2020).', fr: 'Créé par <a target="_blank" rel="noopener" href="https://dannmitton.com">Dann Mitton</a>, professeur de chant et chercheur, d’après la méthode de Craig Grayson, <a target="_blank" rel="noopener" href="https://hdl.handle.net/1773/20548"><em>Russian Lyric Diction</em></a> (Washington, 2012), et les recherches doctorales de Dann, <a target="_blank" rel="noopener" class="nowrap" href="https://hdl.handle.net/1807/100864"><em>Sung Russian for the Low Male Voice Classical Singer</em></a> (Toronto, 2020).' }, // RULED by Dann 2026-12-28, 06:58 UTC.
	'welcome.madeIn': { en: 'Made with love in Canada, in English and French.', fr: 'Fait avec cœur au Canada, en anglais et en français.' },
	'welcome.licenceShort': { en: 'Free and open source under the <a target="_blank" rel="noopener" href="https://www.gnu.org/licenses/agpl-3.0.html">GNU Affero General Public License, version 3</a>.', fr: 'Gratuit et à code ouvert, sous <a target="_blank" rel="noopener" href="https://www.gnu.org/licenses/agpl-3.0.html">licence publique générale GNU Affero, version\u00a03</a>.' }, // RULED by Dann 2026-12-28, 06:58 UTC.
	// THE FIRST PAGE (`components/Welcome/FirstSheet.svelte`). RULED by Dann 2026-12-29, 03:57 to 04:24 UTC, EN and FR. `[…]` never breaks across lines.
	'first.text': { en: 'Text', fr: 'Texte' },
	'first.text.line': { en: 'Automatic transcription of your Russian text into [familiar word stacks.]', fr: '[Transcription automatique] [de votre texte russe,] [mot à mot,] [en colonnes familières.]' },
	'first.score': { en: 'Score', fr: 'Partition' },
	'first.score.line': { en: 'Your [pitch/vowel] combinations explored and explained.', fr: 'Vos combinaisons [hauteur-voyelle], explorées et expliquées.' },
	'first.voice': { en: 'Voice', fr: 'Voix' },
	'first.voice.line': { en: 'Build your resonance profile to see how well your song fits.', fr: 'Construisez votre profil de résonances pour voir à quel point votre pièce vous convient.' },
	'first.close': { en: 'Close', fr: 'Fermer' },
	// THE REPORT LINK (feedback channels, 2026-12-09; `lib/report.ts`, `components/ReportLink.svelte`). A word's card and
	// each INSIGHTS observation open the singer's own mail app with a filled-in email. Wording ratified by Dann 2026-12-09 18:30 UTC.
	'report.link': { en: 'Report', fr: 'Signaler' },
	'report.aria.word': { en: 'Report this word’s reading', fr: 'Signaler la lecture de ce mot' },
	'report.aria.claim': { en: 'Report this observation', fr: 'Signaler cette observation' },
	'report.subject': { en: 'Ilya report: {about}', fr: 'Signalement Ilya : {about}' },
	'report.untitled': { en: 'untitled song', fr: 'pièce sans titre' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'report.body.details': { en: 'Details from Ilya:', fr: 'Détails fournis par Ilya :' },
	'report.body.song': { en: 'Song: {v}', fr: 'Pièce\u00a0: {v}' }, // 2026-12-28 23:29 UTC, Dann took Karine St-Pierre’s French (rulings/karine-french_r1_2026-12-28.md).
	'report.body.word': { en: 'Word: {v}', fr: 'Mot : {v}' },
	'report.body.reading': { en: 'Ilya’s reading: {v}', fr: 'Lecture d’Ilya : {v}' },
	'report.body.letter': { en: 'Letter: {letter} [{sound}]', fr: 'Lettre : {letter} [{sound}]' },
	'report.body.letterSilent': { en: 'Letter: {letter} (no sound of its own)', fr: 'Lettre : {letter} (aucun son propre)' },
	'report.body.rule': { en: 'Rule: {v}', fr: 'Règle : {v}' },
	'report.body.source': { en: 'Source: {v}', fr: 'Source : {v}' },
	'report.body.place': { en: 'Where: {v}', fr: 'Emplacement : {v}' },
	'report.body.claim': { en: 'Observation: {v}', fr: 'Observation : {v}' },
	'report.body.version': { en: 'Version: {version} (build {build})', fr: 'Version : {version} (compilation {build})' },
	'report.panel.title.word': { en: 'Report this word', fr: 'Signaler ce mot' },
	'report.panel.title.claim': { en: 'Report this observation', fr: 'Signaler cette observation' },
	'report.panel.title.general': { en: 'Report', fr: 'Signaler' },
	'report.panel.label': { en: 'Your message', fr: 'Votre message' },
	'report.panel.placeholder': { en: 'Describe what you see and what you expected.', fr: 'Décrivez ce que vous voyez et ce à quoi vous vous attendiez.' },
	'report.panel.screenshot': { en: 'A screenshot helps. Take it before you open the email. Or share the screenshot by email, then paste the copied report into it.', fr: 'Une capture d’écran aide. Prenez-la avant d’ouvrir le courriel. Ou partagez la capture par courriel, puis collez-y le signalement copié.' },
	'report.panel.send': { en: 'Open in email', fr: 'Ouvrir dans un courriel' },
	'report.panel.copy': { en: 'Copy report', fr: 'Copier le signalement' },
	'report.panel.close': { en: 'Close', fr: 'Fermer' },
	'report.panel.copied': { en: 'Report copied. Paste it into a new email to {address}.', fr: 'Signalement copié. Collez-le dans un nouveau courriel adressé à {address}.' },
	'report.panel.copyFailed': { en: 'Your browser didn’t let <em>Ilya</em> copy the report. Please select the text below, then copy it.', fr: 'Votre navigateur n’a pas permis à <em>Ilya</em> de copier le signalement. Veuillez sélectionner le texte ci-dessous, puis le copier.' },
	'report.panel.tooLong': { en: 'This message is too long to open in email. Choose Copy report instead.', fr: 'Ce message est trop long pour s’ouvrir dans un courriel. Choisissez plutôt Copier le signalement.' },
	'report.panel.privacy': { en: '<em>Ilya</em> itself sends nothing. Your email leaves only when you press Send in your own mail. If your mail does not open, choose Copy report.', fr: '<em>Ilya</em> n’envoie rien lui-même. Votre courriel part seulement lorsque vous appuyez sur Envoyer dans votre propre messagerie. Si votre messagerie ne s’ouvre pas, choisissez Copier le signalement.' },
	'report.copy.to': { en: 'To: {v}', fr: 'À : {v}' },
	'report.copy.subject': { en: 'Subject: {v}', fr: 'Objet : {v}' },
};

/**
 * Look up a translated string by key and language.
 * Returns [MISSING: key] if the key or language variant is absent,
 * enforcing 100% French parity.
 */
export function t(key: string, lang: Language): string {
	const entry = strings[key];
	if (!entry || !entry[lang]) return `[MISSING: ${key}]`;
	return entry[lang];
}

/**
 * `t`, with the `{name}` placeholders filled (N.199 Step 7): `{v}` a bracketed vowel symbol, `{n}` and `{count}` digits, `{name}` a vowel's spoken
 * name. `t` itself takes no variables. A placeholder with no value is left as written, so a missing variable shows, never vanishes.
 */
export function tv(key: string, lang: Language, vars: Record<string, string | number> = {}): string {
	let s = t(key, lang);
	for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
	return s;
}

/** Every key in the table, for tests that sweep every string (`i18n.test.ts`). */
export function stringKeys(): string[] {
	return Object.keys(strings);
}

/**
 * The key in this language, or the empty string where the language has none.
 * Written for `intake.placeholderLyrics` (N.135 stage 3) while its French was
 * unruled; that French is RATIFIED (Dann's ruling is dated 2026-10-16, 19:54 to
 * 20:11) and the function stays for a key that may lack a language. It is a
 * different function from `t` so that `approval/i18n-keys.test.ts`, which holds
 * every key written out in a call of `t` to both languages, keeps meaning what
 * it says.
 */
export function tIfPresent(key: string, lang: Language): string {
	return strings[key]?.[lang] ?? '';
}

/**
 * The key in this language, or in English where the language has none. Written
 * for `intake.poemReplace.*` (N.135 stage 3) while their French was unruled;
 * that French is RATIFIED (Dann's ruling is dated 2026-10-16, 19:54 to 20:11) and
 * the function stays for a key that may lack a language.
 */
export function tOrEnglish(key: string, lang: Language): string {
	return strings[key]?.[lang] ? strings[key][lang] : t(key, 'en');
}

/** True when the key carries a value in this language. `comment-text.ts` uses it to fall back between registers. */
export function hasString(key: string, lang: Language): boolean {
	return !!strings[key]?.[lang];
}
