<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { onMount, tick, untrack } from 'svelte';
	import { updated } from '$app/state';
	import { startUpdateChecks, refreshToNewVersion } from '$lib/update-check';
	import type { NotationPreferences } from '@ilya/phonology';
	import { loadDictionary, poemLibrary, type LoaderState } from '$lib/loader';
	import { processText, wordGrid } from '$lib/pipeline';
	import { applyOpenSyllabificationToLines } from '$lib/syllable-utils';
	import type { LineData, WordStackData, SongMetadata, SyllableOverride } from '$lib/types';
	import { t, tOrEnglish, type Language } from '$lib/i18n';
	import HeaderBar from '$lib/components/HeaderBar.svelte';
	import WelcomeSheet from '$lib/components/Welcome/WelcomeSheet.svelte';
	import Drawer from '$lib/components/Drawer/Drawer.svelte';
	import {
		buildSlotQueue,
		syllableTargetIds,
		refreshPairings,
		drawPairings,
		drawnSeatCount,
		melismaIds,
		toggleMelisma,
		vacatedNotes,
		shiftToEndOfLyric,
		shiftToNextOpenNote,
		placeSyllable,
		nextOpenSyllableTarget,
		type PairingMap,
		type ShiftDirection,
		type Slot,
	} from '$lib/score/pairings';
	import { clearPlacements, placeFromHere, unplacedSlots, type ClearScope, type PlacementControls, type PlacementNote } from '$lib/score/placement-scope';
	import { rawSlotOf, slotsAsPrinted } from '$lib/score/printed-breaks'; import { applyHeal, dryRunLog, healLog, planHeal } from '$lib/score/heal';
	import { seatedTextDiff } from '$lib/score/seated-text';
	import { inputViews } from '$lib/text/input-views.svelte';
	import { resetWord } from '$lib/word-reset';
	import { routePoemPage } from '$lib/text/poem-page';
	import { sameWords } from '$lib/text/same-words';
	import { lyricsInPoemLines } from '$lib/text/relining';
	import { poemOffer } from '$lib/text/poem-offer.svelte'; import { scanBanners } from '$lib/score/scan-banner-state.svelte'; import { LoupeSwipe } from '$lib/score/loupe-swipe.svelte'; import { poemJoin } from '$lib/text/poem-join.svelte'; import { loupePrint } from '$lib/score/loupe-print.svelte'; import { joinDeps, printDeps } from '$lib/score/loupe-print-wiring'; import ScanBanner from '$lib/components/Drawer/ScanBanner.svelte'; import WordlessHint from '$lib/components/WordlessHint.svelte';
	import { survivingGlosses } from '$lib/text/gloss-survival'; import { resolvedGlosses, withGlossEditEverywhere } from '$lib/text/gloss-edit'; import { glossesForReading, glossesForTap, stressStep } from '$lib/text/reading-choice'; import { GlossaryStore } from '$lib/text/glossary.svelte';
	import { spotInversions } from '$lib/text/spot-choice';
	import { carryPoemEdit, lyricsTakesPoem, shownWitness, unsetPoemWords, witnessLines, witnessesDiffer } from '$lib/text/witness-lines';
	// N.67 step 0: the song document owns the per-song state and is the only
	// thing that talks to storage. `savePairings` / `loadPairings` are no
	// longer called from here; the legacy driver writes the same key.
	import { isDeskLayout } from '$lib/components/Drawer/layout';
	import { calculateDrawerWidth } from '$lib/components/Drawer/drawer-width';
	import { SongDocument, LEGACY_SONG_ID } from '$lib/library/document.svelte';
	import { Library } from '$lib/library/library';
	import { createMemoryDriver, globalStore } from '$lib/library/driver';
	import { emptySongRecord } from '$lib/library/types';
	import { readStorageEstimate, type StorageReading } from '$lib/library/quota';
	// N.67 step 6, the sweep. WHICH SENTENCE, AND WHETHER, is decided in plain
	// TypeScript where a gate can reach it. What is left in this file is looking
	// the key up and drawing the paragraph.
	import { bootNotices, fillNotice, markEvictionNoticeShown, refusedSaveNotices } from '$lib/library/notices';
	import { hashBytes, fingerprintVocalLine } from '$lib/library/fingerprint';
	import { arrivalDecision } from '$lib/library/library';
	import { readBinder } from '$lib/library/binder';
	import { syncPageTitle } from '$lib/page-name';
	// N.67 step 5, the remainder. Which songs go into a binder, and what happens
	// to each song that comes out of one, are decisions in plain TypeScript for
	// the same reason the door's are: runes are inert under vitest, so a rule
	// written in this file is a rule no gate can reach.
	import {
		binderFailureKey,
		collisionName,
		exportBinder,
		importBinder,
		importNoticeKey,
		type Collision,
		type CollisionAnswer,
	} from '$lib/library/exchange';
	import { newId, writeActiveSongId } from '$lib/library'; import { announced } from '$lib/library/channel';
	// Ilya 2027: Export everything carries the voices, glossary, and IPA preferences too; the rules are in `backup.ts`.
	import { collectSettings, restoreSettings, voiceNoticeKey, NOTATION_PREFS_KEY, STRESS_DIACRITICS_KEY, type VoiceCollision } from '$lib/library/backup';
	import { newVoiceId } from '$lib/voice/profileStore'; import { deviceStorage } from '$lib/text/glossary';
	// N.67 step 4b, the library door. Every decision it makes is in this plain
	// TypeScript module, where vitest can reach it; what is left below is wiring.
	import {
		createSong,
		deleteSong,
		libraryRows,
		listSongs,
		listSongsOrNull,
		chosenName, followName,
		recognize,
		renameSong,
		toRows,
	} from '$lib/library/songs';
	import type { SongSummary } from '$lib/library/driver';
	import type { SourceBytes } from '$lib/library/driver';
	import { ILYA_VERSION, ILYA_BUILD } from '$lib/version';
	import type { OpenedLibrary } from '$lib/library';
	import RootPanel from '$lib/components/Drawer/RootPanel.svelte';
	import IntakePanel from '$lib/components/Drawer/IntakePanel.svelte';
	import InspectorPanel from '$lib/components/Drawer/InspectorPanel.svelte';
	import Paper from '$lib/components/Paper/Paper.svelte';
	import IlyaName from '$lib/components/IlyaName.svelte';
	import ReadingAid from '$lib/components/ReadingAid.svelte';
import SaveNotice from '$lib/components/SaveNotice.svelte';
import InstallPrompt from '$lib/components/InstallPrompt.svelte';
	import { firstLanguage } from '$lib/first-language'; import { FIRST_SUCCESS_KEY, pastFirstSuccess, recordFirstSuccess } from '$lib/first-success'; import { arrivals, closesDrawer } from '$lib/arrival-close.svelte'; import { attachAppHistory, writeTab, writeHeading, pushDrawerEntry, consumeDrawerEntry } from '$lib/reading-screens.svelte'; import { ReadingViewChoice } from '$lib/reading-view.svelte';
import TextSourceLine from '$lib/components/TextSourceLine.svelte';
	import ReadingDocument from '$lib/components/Reading/ReadingDocument.svelte';
	import ReadingPaper from '$lib/components/Paper/ReadingPaper.svelte';
	import DeskHead from '$lib/components/DeskHead.svelte';
	import {
		tabIdFor,
		surfaceFor,
		restoreSurface,
		type Destination,
		type StudioDocument,
		type TabId,
	} from '$lib/destinations';
	import { INCLUDE_MARKUP_INSIGHTS } from '$lib/wall';
	import { transpositionRulerState } from '$lib/melody/transposition-ruler-state.svelte';
	import TempoControl from '$lib/tempo/TempoControl.svelte';
	import { tempoUi } from '$lib/tempo/tempo-ui.svelte';
	import { clefUi } from '$lib/score/clef-ui.svelte';
	import { currentGuideAnchor } from '$lib/guide-anchors';
	import CalibrationWizard from '$lib/voice/CalibrationWizard.svelte';
	import VoicePane from '$lib/components/Drawer/VoicePane.svelte';
	import { recordDoorKey } from '$lib/components/Drawer/voice-pane';
	import type { VoiceRequest, OpenKind, VoiceSeam } from '$lib/voice/seam';
	import { finishEarlyState } from '$lib/voice/chart/finish-early';
	import MetadataFields from '$lib/components/Drawer/MetadataFields.svelte';
	import {
		SectionSet,
		FIRST_RUN_STATIONS,
		OPEN_STATIONS_KEY,
		STATION_IDS,
		BAND_IDS,
		repertoireOpensOnArrival,
		UNPERSISTED_STATIONS,
	} from '$lib/components/Drawer/sections.svelte';
	// N.73 S3: the one predicate for "is this voice calibrated", lifted out of
	// the wizard so the voice anchor reads the same answer the wizard does.
	import { hasAnyReadings, usableReadingCount, type VoiceTypeChoice } from '$lib/voice/profileStore';
	import { isSung, stableCore } from '$lib/voice/engine/sung'; import { SYNTHETIC_VOWELS } from '$lib/voice/engine/synthesis';
	import { profileSave } from '$lib/voice/profile-save.svelte';
	// N.115: the ten sung vowels as a value, so Score markup's state line can
	// count the denominator of "10 of 10" without reading the wizard's queue.
	import { VOWELS } from '$lib/voice/engine/types';
	// N.115: what a closed band says, pure and tested. See `bandState.ts`.
	import {
		pieceStateLine,
		repertoireStateLine, repertoireCount,
		analysisStateLine,
		verifyCountLine,
		inputStateLine,
		notationStateLine,
		scoreStateLine,
	} from '$lib/components/Drawer/bandState';
	import MarkupPane from '$lib/melody/MarkupPane.svelte';
	import InsightsPane from '$lib/insights/InsightsPane.svelte';
	import { arriveLate, forgetArrivals, nextDrop } from '$lib/score/late-arrival';
	import { withWaitingNames } from '$lib/score/waiting-names.svelte';
	import ScoreUploader from '$lib/score/ScoreUploader.svelte';
	import { ENGRAVING_DEFAULTS, type EngravingValues } from '$lib/score/engraving';
	import {
		clearScoreFilled,
		dropTagsForEdits,
		onScoreIngested,
		revertToScoreHeader,
		type MetadataField,
		type MetadataState,
	} from '$lib/metadata-provenance';
	import NotationFields from '$lib/components/Drawer/NotationFields.svelte';
	import { countVerifyWords } from '$lib/components/Paper/verify-words';
	import { shownIpaAt } from '$lib/components/Paper/shown-ipa';
	import AnalysisStation from '$lib/components/Drawer/AnalysisStation.svelte';
	import StationHeader from '$lib/components/Drawer/StationHeader.svelte';
	import Loupe from '$lib/score/Loupe.svelte';
	import CorrectionSurface from '$lib/score/CorrectionSurface.svelte';
	import { QUIET_MS, emptyTextNotice, notCyrillic, poemWaitsForPause, transcribeVerdict, type TextArrival } from '$lib/one-action';
	import { scrollToAnchor, readingArrival } from '$lib/scroll-to-anchor';
	import {
		diffWordGrid,
		emptyDiff,
		rekeyByWord,
		type TextDiff,
	} from '$lib/text-diff';
	import { reseatByDiff } from '$lib/score/reseat';
	import {
		findCliticFolds,
		isCliticSeated,
		readScoreText,
		seatCliticFolds,
	} from '$lib/score/clitic-seat';
	import { rekeySeatsToLines, seatScoreWords } from '$lib/score/score-seat';
	import { musicPhraseEnds, phraseEndsKey, shouldRerunForPhraseEnds } from '$lib/score/phrase-ends';
	import { reseatOnReplace } from '$lib/score/replace-seat';
	import { seatAgain } from '$lib/score/saved-scan-seat';
	import { shouldFoldOnArrival, shouldSeatFirstTranscription } from '$lib/score/first-seat';
	import { rekeyOnArrival } from '$lib/score/old-reader-seats';
	import { seatWaitingScore } from '$lib/score/waiting-seat';
	import { collectScoreWords, scoreWordsText } from '$lib/score/vowel-resolver'; import { idsOfPlace, pairingsOfPlace, placeOf, placesOf, slotsOfPlace, withLaterExtenders, wordLine, wordLineText, wordScoreFor } from '$lib/score/word-line'; import { VersePlace } from '$lib/score/verse-place.svelte';
	import {
		COARSE_TAP_SPACES,
		FINE_TAP_SPACES,
		nearestTarget,
		tapBand,
	} from '$lib/score/loupe';
	import {
		beatOfEntry,
		measureFill,
	} from '$lib/score/entry';
	import { currentPitch, orphanIds } from '$lib/score/correction';
	import { BarLayer } from '$lib/score/bar-layer';
	import { barlineUi } from '$lib/score/barline-ui';
	import { tsUi } from '$lib/score/time-signature-ui.svelte';
	import { keyUi } from '$lib/score/key-signature-ui.svelte';
	import { stackLabel } from '$lib/score/undo-history.svelte';
	import { createUndoHistory } from '$lib/score/undo-wiring.svelte';
	import { breakControl } from '$lib/text/break-here';
	import { CorrectionCursor } from '$lib/score/correction-cursor.svelte';
	import { valueParts } from '$lib/score/value-name';
	import { mergeOnUploadObserving, withExtenderMelismas } from '$lib/score/slur-seat';
	import { LoupePanel } from '$lib/score/loupe-panel.svelte';
	import { createPressAndHold } from '$lib/score/press-and-hold';
	import { createCorrectionKeys } from '$lib/score/correction-keys';
	import { CorrectionVerbs } from '$lib/score/correction-verbs.svelte';
	import { TupletRow } from '$lib/score/tuplet-row.svelte';
	import { paperSize } from '$lib/paper-size.svelte';
	import { pitchLabel } from '$lib/voice/note-picker';
	import { scanNotice, readerNoticeKey, otherLinesKey, type IngestedScore, type ScanNoticeKey } from '$lib/score/ingestion/ingest';
	import { bundleForVerse, type LoupeRenderBundle } from '$lib/score/loupe-render-bundle';
	import type { PageProvenance } from '$lib/library/types';
	import { storedWithReading, type KeptReading } from '$lib/omr/restore';
	import type { Vowel, CalibratedFormant, VoiceCharacteristics } from '$lib/voice/engine/types';
	import { isReadScan, type IntakeAnswers, type ParsedScore } from '@ilya/score-parser';
	import { lineWithGraceStops } from '$lib/score/grace-layer';
	import { heldMeasureReads } from '$lib/score/held-measure';
	// Dictionary loading state
	let loaderState = $state<LoaderState>({
		isLoading: true,
		error: null,
		entryCount: 0,
		durationMs: 0,
		progress: 0, receivedBytes: 0, totalBytes: null, // lane 146b: the core's compressed bytes, for the progress line
		homographsReady: false
	});
	// Language
	let language = $state<Language>('en');
	let { data }: { data: { opened: OpenedLibrary | null } } = $props();

	// N.67 steps 0 and 1, the socket and the vault. The per-song state, all
	// seven pieces of it, lives on this object and no longer on this component:
	// the poem, the metadata and its provenance tags, the glosses and their
	// anchors, the open-syllabification choice, and the pairing map. The page
	// reads and writes `doc.<field>` and never touches storage again.
	//
	// LOADED BEFORE IT EXISTS, WHICH IS THE WHOLE POINT. `+page.ts`'s load
	// function opened the vault, ran the migration, and read the record before
	// this component existed, and the document is constructed FROM that result.
	// There is no interval in which an unrestored default could be saved over
	// real work, which is why `pairingsRestored` and its apology are gone
	// rather than moved.
	//
	// The `?? ` fallback covers the prerender pass only, where there is no
	// browser to read: it produces an empty in-memory song that is replaced the
	// moment a real load lands.
	// Read ONCE, on purpose, and said so with `untrack`: the document owns the
	// song for the life of this component, and rebuilding it when `data`
	// changed identity would throw away the singer's unsaved edits. Song
	// switching is `close()` then `open()`, at step 4, not a prop change.
	const opened = untrack(() => data.opened);
	const library = opened?.library ?? new Library(createMemoryDriver());
	// N.67 step 4b. A SLOT, no longer a constant. The comment above still holds
	// for `data`, which is read once: rebuilding the document because a PROP
	// changed identity would throw away unsaved edits. What changes here is that
	// the page may now put a DIFFERENT document in the slot on purpose, which is
	// `switchSong` below, and which is close() then open() exactly as step 0
	// promised. Measured 2026-08-18 before choosing: opening a song costs about
	// 49 ms for a .musicxml and about 343 ms for a real 143 KB .musx, so the
	// reload branch buys nothing and costs the drawer's whole state.
	let doc = $state(
		SongDocument.fromLoaded(
			library,
			opened?.loaded ?? { record: emptySongRecord(LEGACY_SONG_ID, new Date().toISOString()) },
		),
	);
	// Pipeline state
	let lines = $state<LineData[]>([]);
	let transcribeError = $state('');
	let selectedWord = $state<WordStackData | null>(null);
	let revealRequest = $state(0);
	let lastFocusedWord = $state<{ line: number; word: number } | null>(null);
	// Drawer state
	/**
	 * PHONE ONLY: whether the drawer is up. N.108 increment 1a.
	 *
	 * It was `drawerCollapsed`, it was persisted under `ilya:drawerCollapsed`,
	 * and both are retired by Dann's ruling of 2026-09-02: the desk has no
	 * collapsed state, because at every width where the drawer and a whole
	 * sheet both fit "the drawer is always present". Below that width the
	 * layout is the phone's, where the drawer rises from the bottom, so the
	 * state worth naming is `raised`.
	 *
	 * IT IS NOT PERSISTED, and that is the ruling read literally: the key is
	 * retired, not renamed. THE ARRIVAL IS THE PAPER, which is both what the
	 * phone did before (it defaulted to collapsed) and what N.73 portrait C
	 * ruled on 2026-08-18, "the arrival view is the page". A singer who wants
	 * the drawer is one press or one swipe from it.
	 */
	let drawerRaised = $state(false);
	/**
	 * N.73 S3 ship one. Whether the calibration takeover has the drawer. E.27:
	 * a takeover "replaces the entire drawer, shows a single back affordance at
	 * the top, restores the station accordion in its prior state on exit, and
	 * is never entered by a chevron"
	 * (`fable-ruling-e27-four-tab-consolidation_2026-08-05.md`). Deliberately
	 * NOT persisted, on the same reasoning NOTATION's exemption from the open
	 * set below carries: a remembered takeover would open a singer into a
	 * ritual they did not ask for on this visit.
	 */
	let calibrating = $state(false);
	// N.43: Notation collapse. Deliberately NOT persisted: a remembered
	// collapse hides the toggles from a singer who forgot they exist.
	//
	// N.73 S3 ship one, on Dann's instruction of 2026-08-20 to build a ruling
	// that was already made and never built. THE DEFAULT IS COLLAPSED, ruled
	// 2026-08-18 (`fable-gui-session-record_2026-08-18.md:12-15`, ruling 2, and
	// `fable-gui-audit-and-spec_r1_2026-08-18.md:124`). Dann's rationale, kept
	// in his words: Ilya is already set to Grayson's defaults; the toggles are
	// departures from Grayson's schema, permissible at the user's discretion,
	// so they are something the user intentionally accesses, not screen real
	// estate spent by default.
	//
	// The line above stands and is unchanged. What it guarantees has narrowed
	// rather than reversed: non-persistence used to mean the toggles are
	// visible on every arrival, and now it means the RULED default is what
	// every arrival gets. Nothing else about the retract mechanism moved.
	/* N.65 ship B. THE DRAWER'S OPEN SET, and `notationExpanded` is inside
	   it rather than beside it. Every header in the drawer retracts now, so
	   one state holds all six, and NOTATION is the one that does not reach
	   storage. The reason above is unchanged and it is why: a remembered
	   collapse hides the toggles from a singer who forgot they exist. The
	   filter lives in `sections.svelte.ts` beside the key it writes.

	   FIRST RUN IS PIECE AND SOURCE OPEN (§B.5). NOTATION's ruled
	   collapsed-on-arrival default is that same list not naming it, so the
	   two rulings agree without a second mechanism. */
	const sections = new SectionSet({
		open: FIRST_RUN_STATIONS,
		storageKey: OPEN_STATIONS_KEY,
		unpersisted: UNPERSISTED_STATIONS,
	});
	/* N.73 S3 ship two. THE SPLIT. One `$state<TabId>` carried two questions
	   at once: where the singer is, and which paper Studio has on the desk.
	   S2 merged the two Studio drawers, which made the second question a
	   property of the first rather than a peer of it, and `destinations.ts`
	   has asked for this since S1. They are two values now.

	   `activeTab` survives as a DERIVED wire id, not as state. It is what
	   `ilya:activeTab` stores, what `HeaderBar` keys its four hues from
	   (Dann's ruling of 2026-08-19: four working surfaces, four hues), and
	   what `DeskHead` names. Nothing writes it; writing `destination` or
	   `studioDocument` is what moves it. */
	let destination = $state<Destination>('studio');
	let studioDocument = $state<StudioDocument>('text');
	const activeTab = $derived(tabIdFor({ destination, studioDocument }));
	// The voice: the active voice's stored readings and name, published by the
	// wizard in the drawer (the workshop) so the main pane (the gallery,
	// the Voice Profile envelope) mirrors the voice the drawer is working
	// on. The wizard owns the profile store; this is a read-only reflection.
	let voiceFormants = $state<Partial<Record<Vowel, CalibratedFormant>>>({});
	let voiceName = $state<string | undefined>(undefined);
	let voiceCharacteristics = $state<VoiceCharacteristics | undefined>(undefined);
	/* N.127: the date Insights prints as the calibration date: the voice's
	   `calibratedAt`, else its `updatedAt`. Mirrored beside the name. */
	let voiceUpdatedAt = $state<string | undefined>(undefined);
	/* N.172: the voice's Insights intake answers, mirrored for Insights' note comments. */
	let voiceIntake = $state<IntakeAnswers | undefined>(undefined);
	/* Voice type slice A: the declared type, which Insights prints after the name. */
	let voiceTypeChoice = $state<VoiceTypeChoice | undefined>(undefined);
	// The most recently ingested score from the score uploader. Live wiring
	// (handover v35 §E.7) connects this into the renderer and analysis path.
	let ingestedScore = $state<IngestedScore | null>(null);
	// N.67 step 3: placements whose note the newly uploaded score does not
	// contain. Kept, reported, never dropped. Cleared by the next upload.
	let orphanedCount = $state(0);
	/** The score just added, or the scan just read again, lost them, and the singer has not closed that notice (`overPage`). */
	let newlyLost = $state(false);
	// N.55b: the N.55a courtesy notice's file name. The pairing map itself is
	// `doc.pairings` now, and the save still does not swallow its exception:
	// `doc.saveFailure` and `doc.loadFailure` carry the reason the whole song
	// save or load reported, and the drawer shows it exactly as before.
	// French ratified by Dann, 2026-08-14.
	let noLyricsFile = $state<string | null>(null), noLyricsKey = $state<ScanNoticeKey>('upload.banner.noLyrics'); // row 95: a scan is not a file; brief r5 step 2: or a scan read in part, and then noLyricsFile holds the unread bars
	/* THE QUEUE, AND WHERE IT COMES FROM WHEN THE SINGER HAS TYPED NOTHING.

	   N.111 increment 3, ruled by Dann 2026-09-04: on a lyric-bearing score the
	   singer gets "the same click surface the no-lyrics path already has ...
	   N.55b's surface reaching the other path; do not build a second one."

	   NOTHING IN THAT SURFACE WAS EVER GATED ON `noLyrics`. N.147 moved the
	   drawing and the placement into the loupe itself (`LoupeSyllables.svelte`
	   draws the queue, `placeSyllableOnSelected` places on the taken note),
	   the two shifts move a run, and none of them asks whether the file
	   carried words. THE QUEUE WAS THE WHOLE GAP: it is built from the
	   singer's own transcription, and on a score that arrives with words
	   there usually is none, so `slotQueue` was empty and there was nothing
	   in the loupe's row to tap.

	   So the fallback is the score's own words, read through the same pipeline
	   (`readScoreText`, `clitic-seat.ts`). THE SINGER'S TEXT STILL WINS
	   wherever they have typed any: that is N.10 and E.31 Path C, and this only
	   fills a queue that would otherwise be empty.

	   IT IS THE SAME QUEUE THE SEAT'S ORIGINS POINT INTO, which is not a
	   coincidence and is worth keeping: `reconcilePairings` compares a stored
	   pairing's origin against this queue, so the automatic seat reads as
	   placed rather than as drift. */
	/* STROPHIC LANE B: `wordScore` is the score as one line of words, every written-out verse of it (`score/word-line.ts`). */
	const wordsOf = (score: ParsedScore) => wordScoreFor(score, doc.inputText, doc.pairings);
	const wordScore = $derived(ingestedScore ? wordsOf(ingestedScore.result.score) : null);
	const scoreTextQueue = $derived(wordScore ? (readScoreText(wordScore, 1)?.queue ?? []) : []);
	const poemQueue = $derived(buildSlotQueue(lines)); // the singer's OWN queue, from their transcription; empty until it runs
	const slotQueue = $derived(poemQueue.length > 0 ? poemQueue : scoreTextQueue);
	const shownSlots = $derived(slotsAsPrinted(slotQueue, wordScore, lines)); // the queue as MELODY and the Loupe draw it, broken as the score prints it; every WRITER of a seat takes `slotQueue`
	/* N.134. THE SCORE'S OWN WORDS AS ONE LINE, the text an empty poem box is
	   filled with when a score arrives carrying words (Dann 2026-09-10). Empty
	   where there is no score or the score carries no words. */
	const scoreText = $derived(wordScore ? wordLineText(wordScore) : '');
	/* N.134. THE POEM RECEIPT'S `from score` TAG. DESK DEFAULT, 2026-09-14:
	   DERIVED, NOT STORED. The poem is from the score exactly while it is the
	   score's words verbatim, so the tag clears on the singer's first edit, as a
	   Piece field's does, and it survives a reload because the poem and the
	   score both come back and the comparison is made again. A stored flag
	   would be a derived value written into the record, which CONTRACT §6 rules
	   out, and it would need a new field on `SongRecord`. What this costs,
	   stated rather than hidden: an edit that restores the exact text brings the
	   tag back, and clearing the score takes the tag away while the words stay. */
	const poemFromScore = $derived(scoreText !== '' && sameWords(doc.inputText, scoreText));
	/* THE DERIVED POEM. RULED BY DANN 2026-09-24 09:57 and 09:59: "Text in the
	   system must yield a transcription if that text populates Markup." DESK
	   DEFAULT of the same day on how: SHOWN, DERIVED, NEVER STORED. With the
	   poem box empty and a score carrying words, Text shows the score's words
	   transcribed with `runPipeline`'s own options, and the drawer shows them
	   as a poem from the score.

	   KEPT OUT OF `lines` AND `doc.inputText`, and that is the point. `lines`
	   feeds `poemQueue`, and a non-empty `poemQueue` takes `slotQueue` over
	   from `scoreTextQueue` and could move placements. So nothing is written
	   at startup, which keeps the 2026-09-14 reason for not filling on a
	   restore (`applyArrival`), and CONTRACT §6 holds.

	   THE SINGER'S FIRST ACT MAKES IT THEIRS (`claimDerivedPoem`) on a song
	   with no stored placement: typing in the box, or a stress, ё, or gloss
	   change on Text, first writes the score's words into the box exactly as
	   an upload does, then applies the act. From then on it is an ordinary
	   poem. A song that stores placements is never claimed; see there. */
	const derivedPoem = $derived(doc.inputText.trim() === '' ? scoreText : '');
	/* The word marks of each witness Text can transcribe (`word-marks.svelte.ts`), keyed by THAT text's words, owned and saved by the
	   song document (row 184 (word marks)). Lyrics' are the ones every other surface reads. */
	const lyricsMarks = $derived(doc.lyricsMarks);
	const poemMarks = $derived(doc.poemMarks);
	const derivedLines = $derived.by((): LineData[] => {
		void loaderState.homographsReady; // read again once the late homograph tier lands
		if (derivedPoem === '' || loaderState.isLoading || loaderState.entryCount === 0) return [];
		try {
			return processText(derivedPoem, {
				language,
				userStressOverrides: lyricsMarks.stress.size > 0 ? lyricsMarks.stress : undefined,
				yoToggles: lyricsMarks.yo.size > 0 ? lyricsMarks.yo : undefined,
				rhymeSetAside: lyricsMarks.rhyme,
			});
		} catch (e: unknown) {
			console.error('[Ilya] Transcription error (derived poem):', e);
			return [];
		}
	});
	/* ROWS 109 AND 110 (N.186), RULED BY DANN 2026-10-16 21:06: TEXT SHOWS THE
	   WITNESS THERE IS, Lyrics where it holds text, else the Poem. THE SWITCH POINT
	   IS `textLines`: it alone feeds `effectiveLines`, `Paper`, and `ReadingAid`;
	   raw `lines` stays Lyrics' for the seats, Markup, and Insights. Every Text
	   tool works on `marks`, the shown witness's. */
	/** What the drawer shows in the poem box. */
	const shownPoem = $derived(derivedPoem !== '' ? derivedPoem : doc.inputText);
	const lyricsHas = $derived(doc.inputText.trim() !== '' || derivedPoem !== '');
	const poemHas = $derived(doc.publishedPoem.trim() !== '');
	const witnessDiffer = $derived(lyricsHas && poemHas && witnessesDiffer(shownPoem, doc.publishedPoem));
	const shown = $derived(shownWitness(lyricsHas, poemHas, witnessDiffer, inputViews.witnessChoice[doc.id] ?? 'lyrics'));
	const marks = $derived(shown === 'poem' ? poemMarks : lyricsMarks);
	$effect(() => doc.syncLyricsMarks(derivedPoem)); // Lyrics that come from the score: their marks are applied once those words are known
	const shownText = $derived(shown === 'poem' ? doc.publishedPoem : shownPoem);
	const shownEdits = $derived(shown === 'poem' ? doc.publishedGlosses : doc.glossOverrides);
	/* ROW 172, STEP 1 (the quiet pause for Poem). While a Poem is typed key by key, Text keeps the poem as it stood when
	   the keys began (`settledPoem`), and takes the typed one when the one quiet timer fires (`settlePoem`, below). `null`
	   means "follow the live poem", so every path that writes `doc.publishedPoem` without a typed key needs no change here. */
	let settledPoem = $state<string | null>(null);
	const poemLines = $derived(
		shown === 'poem' && !loaderState.isLoading && loaderState.entryCount > 0 ? (void loaderState.homographsReady, witnessLines(settledPoem ?? doc.publishedPoem, language, poemMarks)) : [], // read again once the late homograph tier lands
	);
	/* A saved stress on a homograph (замо́к) must print its own gloss after a reload: the first transcription runs before the homograph tier lands, so run once more when it does. */
	$effect(() => { if (loaderState.homographsReady) untrack(() => { if (lyricsMarks.stress.size > 0 && lines.length > 0) runPipeline(); }); });
	const mutedWords = $derived(shown === 'poem' && lyricsHas ? unsetPoemWords(shownPoem, settledPoem ?? doc.publishedPoem, poemLines) : new Set<string>());
	$effect(() => {
		void shown;
		untrack(() => { selectedWord = null; lastFocusedWord = null; });
	});
	/** What Text shows: the shown witness's transcription. */
	const textLines = $derived(notCyrillic(shownText) ? [] : shown === 'poem' ? poemLines : lines.length > 0 ? lines : derivedLines);
	/* N.55b: the pairing layer, wired. `refreshPairings` brings a re-divided
	   word's TEXT forward: the nucleus the singer paired is still the same
	   nucleus, so its text is stale rather than wrong.

	   N.112 TOOK THE DRIFT COUNT OUT OF THIS LINE. `reconcilePairings` returned
	   a `drift` list beside the map and `driftCount` fed the Underlay station's
	   "Text changed n". A seat can follow its word now (`reseat.ts`, run from
	   `transcribeText`), so there is no population left for that count to
	   describe.

	   PROJECTED, NOT WRITTEN BACK. The refreshed map is derived from the live
	   queue on every render, so nothing derived is stored (CONTRACT s6) and
	   `pairings` stays the singer's own record. The re-seat is the opposite and
	   deliberately so: it is a decision about the singer's score and is written
	   into `doc.pairings` once, at the moment the text changes. */
	const shownPairings = $derived(refreshPairings(doc.pairings, shownSlots));

	/* MOVED ABOVE `blankUnderlay` BY N.113, and nothing else changed. Rider 0's
	   gate asks whether the queue is exhausted, `blankUnderlay` asks rider 0,
	   and a `$derived` declared below its reader is a TDZ error even where the
	   closure would only run later. It reads `shownPairings` and `slotQueue`,
	   both of which stand above this line. */
	const placedSlotCount = $derived.by(() => {
		const placed = new Set<string>();
		for (const p of Object.values(shownPairings)) {
			if (p.kind === 'syllable') {
				placed.add(`${p.origin.lineIndex}-${p.origin.wordIndex}-${p.origin.slotIndex}`);
			}
		}
		return slotQueue.filter(
			(s) => placed.has(`${s.origin.lineIndex}-${s.origin.wordIndex}-${s.origin.slotIndex}`),
		).length;
	});

	/* ── N.111, THE CLITIC SEAT ──────────────────────────────────────────
	   A vowelless clitic the FILE seated alone on a sung pitch. Read off the
	   score's own underlay, not off the singer's transcription, because this
	   is the path a score that arrives WITH words takes and there may be no
	   transcription at all.

	   ILYA SEATS IT AUTOMATICALLY, AT INGEST. RULED BY DANN 2026-09-04 on his
	   walk of `7875892`, amending the increment 2 build, which proposed the
	   seat and waited for a press: "I swear to you: no vowelless word in
	   Russian can carry its own duration. You are complicating things for the
	   user with a situation that is impossible in music notation." A lone
	   vowelless clitic cannot exist on the page, so nothing asks whether it may
	   be repaired. The seat itself runs in `applyArrival`; this is what the
	   Corrections station reports afterwards.

	   IT OVERRIDES ONE INFERENCE, AND ONLY ONE. `applyArrival` runs the first
	   pass only where the file carried no lyrics, on the reasoning that
	   proposing over a score that already speaks would be Ilya claiming; that
	   comment names itself an INFERENCE rather than a ruling. Dann's ruling of
	   2026-09-03 overrides it for exactly this case, and his ruling of
	   2026-09-04 keeps the limit around it: where the file and the
	   transcription diverge for ANY other reason, Ilya withholds as today and
	   seats nothing.

	   DERIVED FROM THE INGESTED SCORE, so it costs one pipeline run per score
	   rather than one per render. `buildUnderlayResolvers` already makes the
	   same call on the same reconstruction. */
	const cliticFolds = $derived(wordScore ? findCliticFolds(wordScore, 1) : []);
	/* WHICH FOLDS ARE ACTUALLY ON THE PAGE. It reported a sentence until
	   N.108-5 removed the sentence; what still reads it is `blankUnderlay`
	   below, which must blank a run only where the seat really landed. A fold
	   the singer has since undone by hand is not in this set, and its notes
	   go back to drawing the file's own cells. */
	const seatedCliticFolds = $derived(
		cliticFolds.filter((fold) => isCliticSeated(doc.pairings, fold)),
	);
	/* THE NOTES A SEATED RUN LEFT WITH NOTHING TO SAY. Ruled by Dann 2026-09-04
	   on the `ка ka` close he walked: inside a seated run an undecided note
	   draws nothing, and must not draw the file's stale cell. A note the singer
	   has since decided for themselves is not in this set, which is what makes
	   the hand able to seat the fixture's lost final я onto exactly this note. */
	const blankUnderlay = $derived.by(() => {
		const out = new Set<string>();
		for (const fold of seatedCliticFolds) {
			for (const id of fold.blanked) if (!doc.pairings[id]) out.add(id);
		}
		/* N.113. A NOTE THE SINGER MARKED AS A MELISMA DRAWS NOTHING, on both
		   lines, through this one channel rather than through a second rule in
		   the renderer. The sound is sustained, not re-articulated.

		   IT IS STILL A DECISION, not a blank: `melismaPreview` carries that
		   half to the renderer, which is what makes the syllable before it
		   reach across while a vacated note does not. */
		for (const id of melismaMarks) out.add(id);
		/* RIDER 0, RULED BY DANN 2026-09-07: a note the singer's own edit
		   vacates draws nothing. N.113a widened it from the tail to the whole
		   run, because his deletion ruling leaves the hole where the word was.
		   The rule and its DESK DEFAULT gate are `vacatedNotes`', where a test
		   can reach them. */
		for (const place of placesOf(eventIds)) for (const id of vacatedNotes(doc.pairings, idsOfPlace(eventIds, place), queueExhausted)) out.add(id); // a verse at a time: one with no seat keeps the file's words
		return out.size > 0 ? out : undefined;
	});

	/** The notes the singer marked as a melisma continuation. N.113. */
	const melismaMarks = $derived(melismaIds(doc.pairings));

	/** True when every slot of the poem is placed, so nothing is waiting. */
	const queueExhausted = $derived(
		slotQueue.length > 0 && placedSlotCount === slotQueue.length,
	);

	/* THE INGEST SEAT PUSHES NO UNDO ENTRY, and after N.108-5 it offers no
	   Undo of its own either. RULED BY DANN 2026-09-04 on his walk of
	   `c574cf8`: the sentence and its Undo leave Corrections and the loupe
	   dock, and Ilya seats and says nothing. `handleCliticUndo` and
	   `revertCliticSeat` went with them, because a seat no surface reports is
	   a seat no surface can take back, and nothing else called either one.
	   What a singer can still do is what N.111 increment 3 gave them: take any
	   note with the hand and seat their own text on it. */

	/* N.65 ship B's PLACED-SYLLABLE COUNT, back by Dann's ruling of 2026-08-27
	   and re-homed onto the LYRIC station's own label, where both containers
	   show it.

	   THE RULE IS THAT COMPONENT'S OWN, unchanged and moved twice now: a slot
	   counts as placed when SOME note carries a pairing that came from it,
	   keyed by ORIGIN rather than by text, so two identical syllables in one
	   line are still two slots. `shownPairings` rather than `doc.pairings`,
	   because the counter and the grey on a placed syllable have to agree and
	   they only agree if they read the same map. */

	// N.55b Shift Lyrics (§8). Notes, in document order, one slot per note
	// until one side runs out — the SAME order `firstPass` consumes them in,
	// below. `shiftToEndOfLyric` / `shiftToNextOpenNote` (both in pairings.ts)
	// index into this, not into `slotQueue`: they operate on notes
	// already carrying a decision, not on the syllable queue.

	/* THE LYRIC VERBS ANCHOR ON THE TAKEN ENTRY, on both modalities, and the
	   station-cursor anchor that stood here is gone with slice 4.

	   IT WAS RIGHT WHEN IT WAS WRITTEN. Confirmed with Dann 2026-08-14, the two
	   scopes anchored on the note holding the syllable under the DRAWER's
	   station cursor, because the drawer was the only surface and the cursor sat
	   beside the verbs. Slice 3 moved the verbs onto a dock that carries no
	   cursor control and measured what that cost: the cells read disabled in the
	   ordinary flow. Dann ruled the taken entry for the phone and this slice
	   ends the disagreement, so `dockShiftAnchor` is now the only anchor and
	   both containers read it. The schematic said so in its own §4 all along:
	   `LYRIC · TAKE A NOTE TO SHIFT ITS SYLLABLE`. */

	/**
	 * N.179 (QUEUE row 14), Dann 2026-10-01 02:42 and 02:43: "My instinct is to
	 * replicate Finale's functionality inasmuch as this is possible in a
	 * scaled-down form for Ilya." TWO VERBS REPLACE `handleStartPlacementOver`,
	 * which N.147 had already left with no button. Whole-piece Clear followed by
	 * Place from here on the first note covers it. What a scope covers and which
	 * notes a press seats is `placement-scope.ts`'s; these are the presses.
	 *
	 * Clear touches `doc.pairings` only: the poem, the glosses, and the word
	 * edits stay, and the cleared syllables return to the tray, which is derived
	 * from the queue and the map. One undo entry, pushed AFTER the no-op return
	 * so a press that cleared nothing leaves no pill that would undo nothing
	 * (the rule `placeSyllableOnSelected` states).
	 */
	function handleClearPlacements(scope: ClearScope): void {
		const next = clearPlacements(doc.pairings, placementNotes, wordNote, scope);
		if (!next) return;
		pushUndo({ kind: 'text', key: 'loupe.undo.cleared' });
		doc.pairings = next;
		if (scope === 'all') orphanedCount = 0;
	}

	/**
	 * Place from here: the tray's remaining syllables, one per open note in
	 * order from the selected note, with the same `firstPass` and
	 * `seatCliticFolds` the retired handler used (`placeFromHere`). A note that
	 * already holds a syllable is skipped and melismas are left to the singer.
	 *
	 * WHERE THE BOX STILL HOLDS THE SCORE'S OWN WORDS VERBATIM it seats from the
	 * score's own mapping instead, as the retired handler did (N.144): `firstPass`
	 * counts notes and does not read the file's cells, so a melisma would take a
	 * syllable. That path fills the open notes the file's words reach; it does
	 * not start from the selected note, because each word already names its own
	 * note. NOT ESTABLISHED on a real score; the test covers the pure half only.
	 */
	function handlePlaceFromHere(): void {
		if (!ingestedScore || !selectedEventId) return;
		flushText();
		const parsed = wordsOf(ingestedScore.result.score);
		let next: PairingMap | null;
		if (scoreText !== '' && sameWords(doc.inputText, scoreText)) {
			const seated = seatScoreWords(parsed, doc.pairings, lines);
			next = seated.seated > 0 ? rekeySeatsToLines(seatCliticFolds(parsed, seated.map), lines).map : null;
		} else {
			const placed = placeFromHere(doc.pairings, placementNotes, wordNote, slotQueue);
			next = placed && seatCliticFolds(parsed, placed);
		}
		if (!next) return;
		pushUndo({ kind: 'text', key: 'loupe.undo.placedFromHere' });
		/* N.160 step 3. The seats now describe the text just transcribed. */
		doc.seatedText = transcribedText ?? doc.inputText;
		doc.pairings = next;
	}

	/**
	 * N.147's placement: a tapped syllable lands on the SELECTED note, not on
	 * whatever note is tapped next.
	 *
	 * REPLACES `placeArmedSyllable` (N.55b, lifted out of `handleNotePick` by
	 * Dann's ruling of 2026-08-26), which read the armed syllable off
	 * `slotQueue[pairingCursor]` and placed it on whichever note the singer
	 * tapped next. RULED BY DANN 2026-09-17: a note tap in the loupe now only
	 * selects (`handleLoupePick`, below), so there is no "next note clicked"
	 * for an armed syllable to wait for, and `pairingCursor` is retired with
	 * it. The gesture is inverted: the singer taps the SYLLABLE, in the
	 * loupe's own row, and it lands on the note already selected.
	 *
	 * `placeSyllable` AND `nextOpenSyllableTarget` CARRY THE RULE, in
	 * `pairings.ts` where a test can reach it (N.142's `eventIds` guard against
	 * a rest or a tie's continuation, and the "stop at the end rather than
	 * wrap" rule `pairingCursor`'s own advance used to carry). This function is
	 * the press: it finds the selected note, pushes undo, writes, and moves
	 * the selection on.
	 */
	function placeSyllableOnSelected(slot: Slot): void {
		const eventId = wordNote;
		if (!eventId) return;
		const placed = placeSyllable(doc.pairings, eventIds, eventId, rawSlotOf(slotQueue, slot));
		if (!placed) return;
		/* N.111-3b. A PLACEMENT IS A CORRECTION VERB LIKE THE OTHERS and pushes
		   like the others. RULED BY DANN 2026-09-07 on his walk of `d5a49ff`,
		   which found a second click on the same note seating the cursor's next
		   syllable over the first with no way back. */
		pushUndo({ kind: 'text', key: 'loupe.undo.placed' });
		doc.pairings = placed;
		const next = nextOpenSyllableTarget(placed, eventIds, eventId);
		if (next) setCursor({ kind: 'entry', id: versePlace.take(next) });
	}

	/**
	 * A tap on the PAGE, through MarkupPane's delegated listener.
	 *
	 * N.92. A click SELECTS, always. Selection is display, so setting it here
	 * disturbs nothing.
	 *
	 * IT NAVIGATES AND NOTHING MORE, on both modalities. Ruled for the phone by
	 * Dann 2026-08-26 and for the desk by his ruling of 2026-08-27, which ends
	 * the last difference between the two: the tap grammar gives a page click
	 * one meaning, which is choose the measure. Slice 2 measured what a second
	 * meaning cost: a tap meant to pick a measure silently spent a syllable and
	 * moved the anchor off the note the lyric verbs act from.
	 *
	 * PLACEMENT LIVES INSIDE THE LOUPE, where the entry under the pointer is
	 * legible at 2.18 times on a desk and 2.4 on a phone.
	 *
	 * REVERSIBLE IF REAL USE OBJECTS, recorded as such by the same ruling: the
	 * line that went is `if (isPhone) return`, and putting it back restores the
	 * desk's old behaviour exactly.
	 */
	function handleNotePick(eventId: string, open = false): void {
		setCursor({ kind: 'entry', id: versePlace.take(eventId) }); if (open && loupeAvailable) loupeOpen = true; // Enter on a note opens the Loupe (must-fix 6, `melody/note-keys.ts`)
	}

	/**
	 * A tap on an entry INSIDE the loupe: it takes the entry, and nothing more.
	 *
	 * RULED BY DANN 2026-09-17 (N.147), "unacceptable": before this, a tap here
	 * both selected the entry and placed whatever syllable was armed
	 * (`placeArmedSyllable`), so a singer moving around the loupe reassigned
	 * syllables by accident. Placement now runs the other way: a tap on a
	 * SYLLABLE, in the loupe's own row, places it on whichever note is already
	 * selected (`placeSyllableOnSelected`). This function is identical to
	 * `handleNotePick` and stays separate only because the two taps land on two
	 * different surfaces and a future ruling could still tell them apart.
	 */
	function handleLoupePick(eventId: string): void {
		setCursor({ kind: 'entry', id: eventId });
	}

	/**
	 * A tap on a CARET inside the loupe (N.92, the carets): it stands the bar
	 * in that gap, the same place the stepper would leave it. `setCursor` is
	 * the one function that writes `selectedEventId` and `gapAfter` together,
	 * so the readout, the armed duration cells and the PITCH station's
	 * greying all agree with a caret tap exactly as they already agree with
	 * the stepper.
	 */
	function handleLoupePickGap(after: string | null): void {
		// The loupe is holding the measure whose carets were drawn (cause 1c).
		setCursor({
			kind: 'gap',
			after,
			...(heldMeasureIndex !== null ? { measureIndex: heldMeasureIndex } : {}),
		});
	}

	/* ── N.92, the correction minimum ────────────────────────────────────
	   ALTER and DELETE of the read's existing notes. Insertion is N.92 proper.

	   THE CORRECTIONS ARE A DIFF, not an edited score, and `correction.ts`
	   carries the reasoning: a page read is re-ingested from its stored BYTES
	   on reload, so an in-place edit would be destroyed by the re-read. Keyed
	   by event id, exactly as `doc.pairings` already is, and applied after the
	   read on the way to the renderer. */
	/* THE CURSOR, and the bar's two places to stand, live in
	   `$lib/score/correction-cursor.svelte.ts` (audit phase 4, slice 3). The
	   page keeps the names every verb, prop, and comment in this file already
	   uses, each a `$derived` read of the class, so what depends on them
	   re-runs exactly when it did before the move. */
	const loupePanel = new LoupePanel(() => stationCursor.leaveGap());
	const stationCursor = new CorrectionCursor(() => stopLine, () => loupePanel.caretsShown);
	const selectedEventId = $derived(stationCursor.selectedEventId);
	const gapAfter = $derived(stationCursor.gapAfter);
	const cursor = $derived(stationCursor.cursor);
	const inGap = $derived(stationCursor.inGap);
	const { set: setCursor, move: handleMove } = stationCursor;

	/** The line as the reader read it, before any hand correction. */
	const readLine = $derived(ingestedScore?.result.score.vocalLine ?? []);

	/* THE LINE AS THE PAGE DRAWS IT, hand corrections applied and hand-entered
	   entries in their places. N.92 slice 3 moved every selection and every
	   walk onto this rather than onto `readLine`, and it had to: an entry the
	   singer entered exists nowhere in the read, so a selection resolved
	   against the read would find nothing the moment they made one. Applying a
	   correction to an already-corrected event is idempotent, so `currentPitch`
	   and `currentDuration` read the same answer off either line. */
	const layer = new BarLayer({ score: () => ingestedScore?.result.score ?? null, corrections: () => doc.corrections });
	const correctedLine = $derived(layer.line);
	/** N.187: the line with each grace note standing in it as a stop, for the cursor, the carets, and the verbs (`grace-layer.ts`). */
	const stopLine = $derived(lineWithGraceStops(layer.line, layer.score?.graceNotes));

	const correctedCount = $derived(Object.keys(doc.corrections).length);

	/* N.97. Corrections whose event id the current read no longer carries.
	   DERIVED, never stored: whether a correction lands is a fact about this
	   read, not about the correction, and storing it would freeze an answer the
	   next re-read may change. Counted against the line as the READER produced
	   it, so a note the singer deleted by hand is not counted as lost. */
	const orphanCount = $derived(orphanIds(readLine, doc.corrections, (ingestedScore?.result.score.graceNotes ?? []).map((g) => g.id)).length);

	/** The clef in force, for the middle-line arrival where a part is empty. */
	const scoreClef = $derived(
		ingestedScore?.result.score.clefs?.[0]?.clef ??
			ingestedScore?.result.score.measures[0]?.clef,
	);

	/* WHAT THE HELD MEASURE HOLDS against what its signature asks for, or null
	   where they agree. Ruled by Dann 2026-08-26: entering into a full bar is
	   not blocked and not re-timed, and the page stays silent about it; the
	   measure tag carries the arithmetic instead, and only where there is a
	   disagreement to carry.

	   THE SIGNATURE IS THE MEASURE'S OWN, snapshotted per measure by the
	   parsers (`types.ts:228`), so a mid-score change of metre is answered
	   correctly rather than measured against the opening bar. */
	const heldMeasure = $derived.by(() => {
		if (heldMeasureIndex === null) return undefined;
		return layer.measureAt(heldMeasureIndex);
	});
	const heldFill = $derived.by(() => {
		if (heldMeasureIndex === null) return null;
		return measureFill(correctedLine, heldMeasureIndex, heldMeasure?.timeSignature);
	});

	/* N.138. THE METER THE LOUPE SUPPLIES, from the same per-measure snapshot,
	   so it is the meter in effect in this measure and not the one its system
	   last declared. Digits only, by desk default: the MNX path records no
	   `symbol`, so a common-time C is a form only one reader could produce. */
	const heldMeter = $derived(
		heldMeasure
			? { beats: heldMeasure.timeSignature.beats, beatType: heldMeasure.timeSignature.beatType }
			: null,
	);

	/* ── THE NAMED UNDO (N.92 mobile slice 2) ────────────────────────────
	   The stack, the snapshot, and the rules they keep live in
	   `$lib/score/undo-history.svelte.ts` (audit phase 4, slice 1). What
	   stays here is what the page owns: which state an entry saves, and the
	   order it is written back in. The three names below are the ones every
	   verb, prop, and comment in this file already uses. */
	const undoHistory = createUndoHistory(() => doc, stationCursor, (text) => handleInput(text, 'paste'));
	const { push: pushUndo, undo: handleUndo, redo: handleRedo } = undoHistory;

	/* ── THE VERBS, and the readings of the taken entry they act on, live in
	   `$lib/score/correction-verbs.svelte.ts` (audit phase 4, slice 5). The page
	   hands in what it reads and the one function that writes the corrections, and keeps the
	   names every prop, comment, and the keyboard below already use, each a `$derived` read of the class or a verb taken from it. */
	const verbs = new CorrectionVerbs({
		corrections: () => doc.corrections,
		setCorrections: (next) => (doc.corrections = next),
		line: () => stopLine,
		readLine: () => readLine,
		graces: () => layer.score?.graceNotes,
		readGraces: () => ingestedScore?.result.score.graceNotes,
		readScan: () => (ingestedScore ? isReadScan(ingestedScore.result.score) : false),
		cursor: () => cursor,
		inGap: () => inGap,
		selectedEventId: () => selectedEventId,
		setCursor,
		selectEntry: (id) => (stationCursor.selectedEventId = id),
		keyOf: (measureIndex) => layer.measureAt(measureIndex)?.keySignature,
		inKey: (line) => { const s = layer.score && keyRuler.draw({ ...layer.score, vocalLine: line }); return s && s.vocalLine !== line ? s : null; }, // A7 r2: the key MELODY draws
		clef: () => scoreClef,
		label: pitchLabel,
		word: (key) => t(key, language),
		pushUndo,
		barlineVerb: (id) => layer.barlineVerb(id),
		bars: () => layer.bars,
		keySignature: { held: (id) => layer.heldKey(id), write: (id, spec) => layer.keyWrite(id, spec) },
		timeSignature: { held: (id) => layer.heldBar(id), write: (id, sig, through, rebar) => layer.signatureWrite(id, sig, through, rebar) },
	});
	barlineUi.attach({ mode: () => verbs.barline?.kind ?? null, act: () => verbs.handleBarline() });
	keyUi.attach({ held: (id) => (id ? layer.heldKey(id) : verbs.heldKey), commit: (spec, id) => verbs.handleKeySignature(spec, id) });
	tsUi.attach({ held: (id) => (id ? layer.heldBar(id) : verbs.heldBar), commit: (sig, through, id, rebar) => verbs.handleTimeSignature(sig, through, id, rebar) });
	const selectedEvent = $derived(verbs.selectedEvent);
	const armedBase = $derived(verbs.armedBase);
	const armedDots = $derived(verbs.armedDots);
	const gapAnchor = $derived(verbs.gapAnchor);
	const selectedLabel = $derived(verbs.selectedLabel);
	const selectedBase = $derived(verbs.selectedBase);
	const selectedDots = $derived(verbs.selectedDots);
	const selectedDotted = $derived(verbs.selectedDotted);
	const restoreAvailable = $derived(verbs.restoreAvailable);
	const tieAvailable = $derived(verbs.tieAvailable);
	const selectedIsRest = $derived(verbs.selectedIsRest);
	const selectedTied = $derived(verbs.selectedTied);
	const {
		durationWord,
		handleStep,
		handleOctave,
		handleSemitone,
		handleAccidental,
		handleDeleteNote,
		handleRestoreNote,
		handleDurationCell,
		handleDotCell,
		handleRest,
		handleTie,
	} = verbs;

	/* ── PRESS AND HOLD REPEATS (N.92 slice 3) ───────────────────────────
	   The timers, the two delays, and the rules they keep live in
	   `$lib/score/press-and-hold.ts` (audit phase 4, slice 2). Nothing here
	   owns any of it: the surface takes `onhold` as a prop, and
	   `dismissLoupe` calls `stopHold`. */
	const { onhold, stopHold } = createPressAndHold();

	/* ── THE NOLET ROW ───────────────────────────────────────────────────
	   The definition row, its one-undo rule, and the fit test live in
	   `$lib/score/tuplet-row.svelte.ts` (audit phase 4, slice 4). The page
	   hands in what it reads and the one function that writes the corrections. */
	const tuplet = new TupletRow({
		corrections: () => doc.corrections,
		setCorrections: (next) => (doc.corrections = next),
		line: () => correctedLine,
		selectedEventId: () => selectedEventId,
		inGap: () => inGap,
		pushUndo,
	});

	/* THE KEYBOARD, active wherever the insertion bar stands, lives in
	   `$lib/score/correction-keys.ts` (audit phase 4, slice 6), with the rulings
	   that shape it. It calls every other slice, so the page wires them in. */
	const handleCorrectionKey = createCorrectionKeys({
		cursor: () => cursor,
		inGap: () => inGap,
		musicKeys: () => loupePanel.musicKeys,
		canUndo: () => undoHistory.undoStack.length > 0,
		canRedo: () => undoHistory.redoStack.length > 0,
		undo: handleUndo,
		redo: handleRedo,
		step: handleStep,
		octave: handleOctave,
		semitone: handleSemitone,
		move: handleMove,
		dotCell: handleDotCell,
		deleteNote: handleDeleteNote,
		durationCell: handleDurationCell,
		grace: verbs.handleGrace,
		graceAdd: verbs.handleGraceAdd,
		dismiss: dismissLoupe,
	});

	/** The score the renderer sees: the read, with the hand corrections applied. */
	const correctedScore = $derived.by(() => {
		const ing = ingestedScore;
		if (!ing) return null;
		if (correctedCount === 0) return ing;
		// `layer.score`, not a second application: the corrected line and the singer's barlines and time signatures
		// (`score/rebar.ts`), so the loupe, the dock, and the page all look at one line and one list of bars.
		return { ...ing, result: { ...ing.result, score: layer.score ?? ing.result.score } };
	});
	/* N.94, the Transposition ruler: the KEY receipt opens it and it floats over
	   Markup. Its state and wiring are `transposition-ruler-state.svelte.ts`. */
	const keyRuler = transpositionRulerState(
		() => doc,
		() => correctedScore?.result.score,
		() => destination === 'studio' && studioDocument === 'markup',
		() => { if (!(destination === 'studio' && studioDocument === 'markup')) handleTabChange('markup'); },
		() => isPhone,
		() => { if (isPhone) loupeOpen = false; stepAside(); }, // QUEUE 223: on a phone the drawer lowers, so the page shows. Lane 201: the Loupe lies over the ruler's own keys
	);
	// Row 48: the tempo control reads and writes the song's own tempo; the Insights sentence and the Input receipt open it.
	tempoUi.bind(() => doc, () => correctedScore?.result.score);
	clefUi.bind(() => doc, () => correctedScore?.result.score, () => (voiceCharacteristics?.rangeLow && voiceCharacteristics.rangeHigh ? { lowest: voiceCharacteristics.rangeLow, highest: voiceCharacteristics.rangeHigh } : undefined), () => voiceTypeChoice?.voiceType);
	/* N.92 mobile slice 2. A PHONE IS A SMALLEST-SIDE TEST, not a width test,
	   and the two answer different questions. `isMobile` asks whether THIS
	   frame is narrower than the page, which is what decides the fit and which
	   rotation therefore flips. The loupe and the dock are ruled for a phone
	   in BOTH orientations, and 932 by 430 is over the width breakpoint while
	   still being the same hand holding the same glass. The smallest side is
	   under 768 in both, and on a desk it is not. */
	let isPhone = $state(false);
	/** Portrait docks at the bottom edge, landscape at the left. */
	let phonePortrait = $state(true);

	/* ── THE LOUPE AND THE DOCK (N.92 mobile slice 2) ────────────────────
	   Ruled by Dann 2026-08-25 and 2026-08-26. The page is the product and the
	   loupe is surgery on one of its components: a coarse tap on the page
	   chooses the measure, the loupe raises on it at 2.4 times, and the dock
	   carries the four stations. The page then drops one step of ink and stops
	   taking gestures until the loupe leaves.

	   THE STATE LIVES HERE, with the verbs. `Loupe.svelte` reads the rendered
	   page's own geometry and draws; `CorrectionDock.svelte` presents; neither
	   owns a correction. That is the split `LoupeSyllables` and
	   `ShiftLyricsControl` already keep. */
	let loupeOpen = $state(false);
	/* The loupe's mode and panel (N.147, N.149) live in `loupe-panel.svelte.ts`,
	   with their rulings; declared beside the cursor, reset when the loupe closes. */
	$effect(() => {
		if (!loupeOpen) loupePanel.reset();
	});

	/** The score document on a phone, in either orientation, with a read to correct. */
	/* THE LOUPE IS ON BOTH MODALITIES NOW, slice 4. `isPhone` is gone from this
	   test, and that one deletion is the whole of item 1's availability: the
	   loupe was never a phone object, it was Finale Speedy's editing frame,
	   and Dann's ruling of 2026-08-25 said it persists on desktop. What stays
	   phone-only is the DOCK, which is the shell the surface sits in below
	   768 px; the desktop's surface is the drawer's own tenant. */
	/* N.127: `=== 'markup'` (`shane` until N.174 D.1), where this read a
	   not-the-text test. That test meant the marked score while Studio held
	   two documents, and a third would have raised the loupe over no staves. */
	const loupeAvailable = $derived(
		INCLUDE_MARKUP_INSIGHTS &&
			destination === 'studio' &&
			studioDocument === 'markup' &&
			!!ingestedScore,
	);

	/* THE HELD MEASURE. In a gap it is the measure the bar was put in
	   (`Cursor.measureIndex`, cause 1c), because the head gap of measure k and
	   the tail gap of k − 1 are one place and the anchor cannot say which the
	   singer is looking at. A gap that carries none falls back to the anchor's
	   measure, as before: the entry it follows, the first measure at the head. */
	const heldMeasureIndex = $derived(
		selectedEvent
			? selectedEvent.measureIndex
			: inGap
				? (stationCursor.gapMeasure ??
					gapAnchor?.measureIndex ??
					correctedLine[0]?.measureIndex ??
					null)
				: null,
	);

	/* The measure's own display number, which is what the tag prints. A pickup
	   measure is `'0'` or `''` by publisher convention (`types.ts:225`), so the
	   index is the fallback and never the first answer. */
	const heldMeasureLabel = $derived.by(() => {
		const i = heldMeasureIndex;
		if (i === null) return null;
		return layer.labelOf(i);
	});

	const held = $derived(heldMeasureReads(stopLine, heldMeasureIndex)); // `held-measure.ts`: the held bar's ids, the next bar's, and its carets

	/* THE READOUT, `F3 · quarter · на`. Every part of it is a string the app
	   already ships, and a part that has no value is absent rather than
	   printed empty: an unpaired note simply has no syllable segment. */
	/** What the gap sentence calls the entry the bar follows: its syllable if
	    it carries one, else its pitch, which is what the singer can see. */
	const gapAnchorName = $derived.by(() => {
		const ev = gapAnchor;
		if (!ev) return null;
		const p = shownPairings[ev.id];
		if (p && p.kind === 'syllable') return p.cyrillic;
		const pitch = currentPitch(ev, doc.corrections);
		return pitch ? pitchLabel(pitch) : null;
	});

	const readoutLine = $derived.by(() => {
		/* IN A GAP THE READOUT NAMES THE PLACE, not a note: the schematic's own
		   sentence, because a bar standing between two entries has nothing to
		   name and the singer still has to know where the next duration lands. */
		if (inGap) {
			const name = gapAnchorName;
			return name === null
				? t('loupe.gapHead', language)
				: t('loupe.gap', language).replace('%s', name);
		}
		/* A REST LEADS WITH THE WORD AND SHOWS NO PITCH, and the readout names the
		   dot STATE in words ("Dotted quarter", row 133), which is what makes the
		   cumulative cell honest: two dots and one dot are different durations. */
		const parts = valueParts({ isRest: selectedIsRest, label: selectedLabel, base: selectedBase, dots: selectedDots, language, word: durationWord });
		const p = wordNote ? shownPairings[wordNote] : undefined;
		if (p && p.kind === 'syllable') parts.push(p.cyrillic);
		return parts.join(' \u00b7 ');
	});

	/* ── THE LOUPE'S SECOND LINE (N.113b item 2) ─────────────────────────
	   RULED BY DANN 2026-09-08 on his walk of `00149c3`: the locator, which
	   reads `m. 7 · system 3 of 8`, gains a line naming the taken note, its
	   beat within the measure, and its duration. The shape is plate 4's
	   `note 5, F♯4, quarter` from the N.114 drawing, which he liked.

	   IT REUSES THE DOCK'S OWN PARTS rather than formatting a second time, and
	   that is the brief's instruction and the one-term rule together: the dock
	   under the loupe and this line name a duration through one function
	   (`valueParts`, row 133), so one duration has one spelling on one screen.
	   Dann ratified the words on 2026-10-19 23:41: "Dotted quarter", « Noire
	   pointée ». The beat clause between is the only new copy.

	   THE SIGNATURE IS THE SELECTED NOTE'S OWN MEASURE'S, not the held one's,
	   so a metre change between them cannot be counted in the wrong beat. */
	const selectedSignature = $derived.by(() => {
		const ev = selectedEvent;
		if (!ev) return undefined;
		return layer.measureAt(ev.measureIndex)?.timeSignature;
	});

	const selectedBeat = $derived.by(() => {
		const ev = selectedEvent;
		if (!ev) return null;
		return beatOfEntry(correctedLine, ev.measureIndex, ev.id, selectedSignature);
	});

	const loupeNoteLine = $derived.by(() => {
		/* IN A GAP THE LINE SAYS NOTHING. `readoutLine` already names the place
		   in the dock's own sentence, and a bar standing between two entries has
		   no note to name, no beat of its own, and no duration. */
		if (inGap || !selectedEvent) return '';
		const b = selectedBeat;
		const beat = !b
			? undefined
			: b.pulse === undefined
				? t('loupe.beat', language).replace('%b', String(b.beat))
				: t('loupe.beatPulse', language).replace('%b', String(b.beat)).replace('%p', String(b.pulse));
		const parts = valueParts({ isRest: selectedIsRest, label: selectedLabel, base: selectedBase, dots: selectedDots, language, word: durationWord, beat });
		return parts.join(' \u00b7 ');
	});

	/* THE DOCK'S LYRIC VERBS ANCHOR ON THE TAKEN ENTRY, ruled by Dann
	   2026-08-26. The schematic said so in its own §4, labelling the station
	   `LYRIC · TAKE A NOTE TO SHIFT ITS SYLLABLE`, and slice 2 measured what
	   the shipped anchor cost on a phone: the two scopes anchored on whichever
	   note held the syllable under the DRAWER's station cursor, and the dock
	   carries no cursor control, so the cells read disabled in the ordinary
	   flow.

	   THE DRAWER'S OWN VERBS ARE UNTOUCHED. `shiftAnchorEventId` and
	   `shiftDisabled` still drive `ShiftLyricsControl` from the station cursor,
	   because desktop is not in this slice and that anchor is the one Dann
	   confirmed on 2026-08-14. Two surfaces, two anchors, and each one says on
	   its face which note it acts from: the drawer through the station cursor
	   it sits beside, the dock through the entry in the loupe above it.

	   `eventIds` EXCLUDES RESTS, and so does every hit rectangle on the page,
	   so a taken entry always has an index here. */
	/* THE LINE THE SHIFT VERBS WALK, and slice 4 moved it onto the CORRECTED
	   line. It used to be the read's own, which was right while the only notes
	   were the reader's; slice 3 let the singer enter notes, and an entered
	   note is in no read. MEASURED on the desktop walk: with an entered entry
	   taken, all four lyric cells read disabled, because the anchor test asked
	   the read whether it had heard of a note the singer had just made.

	   A syllable can sit on an entered note like any other, so the sequence the
	   shift walks has to be the sequence the page draws.

	   N.142, 2026-09-16: NARROWED TO SYLLABLE TARGETS, not merely non-rests.
	   Every reader of this list (`vacatedNotes`, `toggleMelisma`,
	   `shiftToEndOfLyric`, `shiftToNextOpenNote`, `reseatByDiff`, and
	   `dockShiftAnchor` below) is about which note may hold or receive a
	   syllable, and a tie's continuation may hold none (Dann, 2026-09-15: a
	   tie is prolongation, not a new syllable target). Taking a tied
	   continuation in the loupe still works (navigation reads `correctedLine`
	   directly, `:1448-1461`, unaffected); only these placement-adjacent verbs
	   now read it as unavailable there, which is the correct state for a note
	   that can never carry a syllable of its own. */
	const correctedWords = $derived(layer.score ? wordsOf(layer.score).vocalLine : correctedLine);
	const eventIds = $derived(syllableTargetIds(correctedWords));
	/** The verse being corrected, and the taken note as the placements name it there (strophic lane B, `score/verse-place.svelte.ts`). */
	const versePlace = new VersePlace(() => correctedWords.map((ev) => ev.id));
	const wordNote = $derived(versePlace.key(selectedEventId));
	const loupePlace = $derived(wordNote ? placeOf(wordNote) : versePlace.place); // the verse whose words the Loupe shows

	/* N.179: every sung note in order, for the scopes of Clear placements and for
	   Place from here (`placement-scope.ts`). A tie's continuation is a note but
	   not a syllable target. */
	const placementNotes = $derived.by((): PlacementNote[] => {
		const targets = new Set(eventIds);
		return correctedWords.filter((ev) => ev.type !== 'rest').map((ev) => ({ id: ev.id, measureIndex: ev.measureIndex, target: targets.has(ev.id) }));
	});
	const placementControls = $derived<PlacementControls>({
		onclear: handleClearPlacements,
		onfromhere: handlePlaceFromHere,
		hasSelection: selectedEventId !== null,
		canClear: Object.keys(doc.pairings).length > 0,
		canFromHere: selectedEventId !== null && unplacedSlots(slotQueue, doc.pairings).length > 0,
		break: breakControl(
			{ text: doc.inputText, lines, slots: slotQueue, pairings: doc.pairings, selectedEventId: wordNote, targetIds: eventIds },
			{ push: pushUndo, write: (text) => handleInput(text, 'paste'), pairings: () => doc.pairings, select: (id) => setCursor({ kind: 'entry', id: versePlace.take(id) }) },
		),
	});

	const dockShiftAnchor = $derived(wordNote && eventIds.includes(wordNote) ? wordNote : null);
	const dockShiftDisabled = $derived(dockShiftAnchor === null);

	/**
	 * Press Melisma on the taken note. N.113.
	 *
	 * THE RULE IS `toggleMelisma`'s, in `pairings.ts` where a test can reach
	 * it: mark an undecided note, shift-then-mark a seated one, clear a marked
	 * one back to undecided. What is here is the press.
	 *
	 * ONE UNDO ENTRY PER PRESS, on the existing stack, with Redo as N.111-3b
	 * built it. No second stack: the stack is a SNAPSHOT stack, so a verb it
	 * has never heard of costs it nothing, which is the property that let one
	 * stack cover nine verbs and now covers eleven.
	 *
	 * THE ENTRY IS PUSHED BEFORE THE WRITE, so the snapshot is the state the
	 * press replaces, and it names the direction the press went rather than
	 * the control, because the pill reads what it will take back.
	 */
	function handleMelisma(): void {
		const id = wordNote;
		if (!id) return;
		const result = toggleMelisma(doc.pairings, versePlace.reach(id, eventIds), id);
		pushUndo({
			kind: 'text',
			key: result.set ? 'loupe.undo.melisma' : 'loupe.undo.melismaOff',
		});
		doc.pairings = result.map;
	}

	/** Whether the taken note already carries the mark, for the toggle's state. */
	const selectedMelisma = $derived(wordNote ? doc.pairings[wordNote]?.kind === 'melisma' : false);

	/**
	 * Whether Melisma can act at all.
	 *
	 * IT NEEDS A TAKEN NOTE and nothing else. In a gap the bar stands between
	 * two entries and there is no note to sustain, which is the same test every
	 * other note verb on this surface makes.
	 */
	const melismaDisabled = $derived(selectedEventId === null || inGap);

	function handleDockShift(scope: 'end' | 'nextOpen', direction: ShiftDirection): void {
		const anchor = dockShiftAnchor;
		if (anchor === null) return;
		const reach = versePlace.reach(anchor, eventIds), fromIndex = reach.indexOf(anchor); // a shift stays in its verse
		if (fromIndex === -1) return;
		const result =
			scope === 'end'
				? shiftToEndOfLyric(doc.pairings, reach, fromIndex, direction)
				: shiftToNextOpenNote(doc.pairings, reach, fromIndex, direction);
		pushUndo({ kind: 'text', key: 'loupe.undo.lyrics' });
		doc.pairings = result.map;
	}

	/* The pills' sentences, composed at render (`stackLabel`). */
	const undoLabel = $derived(stackLabel(undoHistory.undoStack, (key) => t(key, language)));
	const redoLabel = $derived(stackLabel(undoHistory.redoStack, (key) => t(key, language)));

	/* THE PAGE'S FIRST STATE: every measure takes a tap, and a tap resolves to
	   the nearest entry rather than needing to land on a 7 px notehead. That
	   is what makes item 9's exemption for the page's own glyphs safe: coarse
	   tap picks the measure, and fine work happens inside the loupe.

	   IT DOES NOT DISTURB PLACEMENT. `handleNotePick`, MarkupPane's own
	   delegated listener, still runs on a tap that lands on a hit rectangle
	   and still places the pending syllable. This adds the loupe and the
	   nearest-entry fallback, and takes nothing away. */
	function handlePageTap(e: MouseEvent): void {
		if (!loupeAvailable) return;
		/* A CLICK OUTSIDE THE LOUPE RETIRES IT, on a fine pointer only. Ruled by
		   Dann 2026-08-27 and ruled at the same time as an ACCEPTED DISPARITY
		   with the phone, where a stray tap stays dead.

		   THE DISPARITY IS THE POINT, not an oversight in it. The ruled tap
		   grammar says a tap outside the loupe deliberately does nothing,
		   because on glass a stray tap is the easiest gesture to make by
		   accident and no Undo restores a lost place. A mouse does not stray:
		   a click is aimed, it costs a deliberate movement, and on a desk the
		   page is large enough that clicking it is the natural way to say "not
		   that measure, this one". */
		if (loupeOpen) {
			if (isPhone) return;
			if ((e.target as Element | null)?.closest?.('.loupe, .surface, [data-ts-overlay], [data-ks-overlay]')) return;
			/* THE PLACING CLICK'S OWN TARGET IS GONE BY THE TIME IT GETS HERE,
			   and that is why the loupe closed on every placement Dann walked on
			   `d5a49ff`. RULED BY DANN 2026-09-07: "I expected to see the change
			   reflected in the Loupe first." The loupe stays.

			   THE CAUSE, and it is N.111-3a's redraw fix casting a shadow. A
			   click inside the loupe places the syllable, `doc.pairings` changes,
			   the pane redraws, `pageRevision` bumps, and the loupe rebuilds its
			   own `{@html frame.inner}`. The clicked element is detached from
			   the loupe in that flush, and a detached subtree keeps only the
			   ancestors it was removed WITH: the `{@html}` content's chain now
			   stops short of `.loupe`, so the target test above answers null.
			   The geometry test then finds a sheet under the pointer, because on
			   a desk the loupe stands over the page, and dismisses. A click that
			   places nothing (no armed syllable) mutates nothing, rebuilds
			   nothing, and never closed, which is why this reads as a rule about
			   placement rather than about clicks.

			   THE FLAG IS READ AT `pointerdown`, when the DOM is still whole, and
			   it is the same flag the branch below already trusts for the same
			   reason. It is cleared on the frame AFTER `pointerup`, so it is
			   still standing when the click arrives. */
			if (swipe.onSurface) return;
			/* A POINT-IN-BOX TEST, and `elementFromPoint` cannot serve here for a
			   reason that is the ruling working: while the loupe is up the page
			   is DEAF, `pointer-events: none`, so the topmost element at a page
			   coordinate is never a sheet. Measured: the outside click did
			   nothing at all until this became a geometry question instead of a
			   hit-testing one. The target test above has already excluded the
			   loupe and the surface, so a point inside a sheet's box is a click
			   on the page and nothing else. */
			const onSheet = [...document.querySelectorAll('.score-page')].some((el) => {
				const r = el.getBoundingClientRect();
				return (
					e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
				);
			});
			if (onSheet) dismissLoupe();
			return;
		}
		/* A TAP THAT BEGAN ON THE LOUPE OR THE DOCK IS NEVER A TAP ON THE PAGE,
		   and this is the fix for the dead dismissal Dann walked on the deploy.

		   THE CAUSE, exactly. The chevron's own `onclick` runs first, at the
		   target, and sets `loupeOpen` false. Svelte flushes and takes the dock
		   out of the DOM. The SAME click event then finishes bubbling to the
		   window and reaches this handler, where `loupeOpen` is now false so the
		   guard above lets it through, and `elementFromPoint` is a LIVE query:
		   the dock that stood at those coordinates is gone, so it answers with
		   the page underneath and the loupe rises again on whatever measure sits
		   there. Reproduced: a chevron press at 396, 538 in portrait re-tagged
		   the loupe from `m. 9 · system 3 of 6` to `m. 16 · system 5 of 6`,
		   which is Dann's own reading of it. In landscape the same press
		   dismissed correctly, because no sheet sits under the chevron there,
		   and that is why the first walk missed it.

		   TWO TESTS, BECAUSE THERE ARE TWO CASES. The click's own target still
		   answers `closest` after Svelte removes it, because a detached subtree
		   keeps its own ancestors, and that covers the chevron. A click
		   synthesized at the end of a swipe can carry a target that is already
		   the page, so the gesture that produced it is remembered on
		   `pointerdown` and consulted here. */
		if ((e.target as Element | null)?.closest?.('.loupe, .dock, .surface, .drawer, [data-transposition-ribbon], button, a')) return; // and CONTROLS and the key ruler, which close on a tap the same way (lane 201); nor is a press on a button: the page it moves may put a note under the finger
		if (swipe.onSurface) return;
		/* THE SHEET IS FOUND AT THE POINT, NOT FROM `e.target`, and both halves
		   of that are measured requirements rather than preferences.

		   NOT `e.target`, because a tap that lands on a hit rectangle reaches
		   MarkupPane's delegated listener first, and on a desk that
		   listener places the pending syllable and re-renders the page through
		   `{@html}`. By the time the event reaches the window, the rectangle it
		   started on has been replaced and `closest` finds nothing, so the
		   loupe never rose on a score that had lyrics waiting.

		   `elementFromPoint` RATHER THAN A POINT-IN-BOX TEST over the sheets,
		   which is what this was first. A box test asks only whether the sheet
		   is under the finger and never whether anything is on top of it, and
		   the drawer on a phone covers the whole screen while the sheet keeps
		   its box behind it. Measured: every tap on an open drawer raised the
		   loupe. This asks the document what is actually topmost, and it
		   re-queries live, so it cannot be detached out from under itself
		   either. */
		const [x, y] = swipe.tapPoint(e), sheet = document.elementFromPoint(x, y)?.closest('.score-page'); // the finger's point, not the touch-adjusted click's (lane 154)
		if (!sheet) return;
		/* THE BAND IS THE POINTER'S, and it is read once per tap rather than
		   stored, so a trackpad plugged into a tablet is answered as it is
		   used rather than as the page was first opened. */
		const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
		const spaces = coarse ? COARSE_TAP_SPACES : FINE_TAP_SPACES;
		const targets = [...sheet.querySelectorAll('[data-hit], [data-verse-hit]')].map((el) => {
			const r = el.getBoundingClientRect();
			return {
				id: el.getAttribute('data-hit') ?? el.getAttribute('data-verse-hit') ?? '', // a later verse's copy names its verse
				cx: r.left + r.width / 2,
				cy: r.top + r.height / 2,
				...tapBand(r.top, r.height, spaces),
			};
		});
		/* A TAP OUTSIDE EVERY BAND DOES NOTHING AT ALL: no loupe, no cursor
		   moved, no dismissal of what is already up. It is the same silence a
		   stray tap beside the loupe already keeps, and for the same reason —
		   no Undo restores a lost place. */
		const id = nearestTarget(targets, x, y);
		if (!id) return;
		setCursor({ kind: 'entry', id: versePlace.take(id) });
		loupeOpen = true;
	}

	function dismissLoupe(): void {
		loupeOpen = false;
		setCursor(null);
		tuplet.close();
		stopHold();
	}

	/* SWIPE DOWN, from anywhere on either, sends both away together (`loupe-swipe.svelte.ts`, moved out of this file in row 181 step 6, with the pointer count a pinch on the print strip needs). */
	const swipe = new LoupeSwipe({ phone: () => isPhone, open: () => loupeOpen, dismiss: () => dismissLoupe() });

	/* The loupe cannot stand without something to hold. Leaving the phone, the
	   score document, or the selection closes it, so it never survives into a
	   state where it would be drawing a measure nobody is working on. */
	$effect(() => {
		if (!loupeAvailable || !cursor) loupeOpen = false;
	});

	/* ONE SURFACE AT A TIME. Ruled by Dann 2026-08-26 on the deploy walk:
	   opening the drawer sends the loupe and the dock away, in the same one
	   motion they leave by any other route.

	   THE DRAWER AND THE DOCK ARE SIBLINGS, and the schematic's own answer to
	   where the surface lives says only one of the two is open at a time. On a
	   phone the drawer covers the whole screen, so without this the singer met
	   three surfaces stacked on one another with the page under all of them.

	   IT COSTS THE SELECTION, and that is the ruling rather than an oversight:
	   this is the same leave the chevron performs, so the drawer's own
	   correction station arrives idle.

	   IT IS A PHONE RULE, and slice 4 says so out loud. On a phone the drawer
	   covers the whole screen and three surfaces would stack; on a desk it is a
	   side panel the loupe stands clear of by geometry, and both are meant to
	   be up at once. MEASURED: without this gate the desktop loupe was
	   dismissed the instant it rose, because a desk arrives with its drawer
	   open. */
	$effect(() => {
		if (isPhone && drawerRaised && loupeOpen) dismissLoupe();
	});

	// Markup engraving geometry: the fixed stave target (Kimi Q2, 2026-07-15).
	// No user control; the Appendix-derived defaults are the product, and the
	// renderer reads them as a constant. Kept as state for MarkupPane.
	let engraving = $state<EngravingValues>({ ...ENGRAVING_DEFAULTS });
	// THE Q3 RENDER COUNTER IS GONE, N.114b item 8. `scoreRenders`,
	// `wizardCollapsed`, `renderCountedFor` and `handleScoreRendered` existed
	// only to collapse the calibration wizard once a score had rendered, and
	// the wizard has no collapse any more. `MarkupPane`'s `onrendered`
	// prop STAYS: it is that component's own optional report and removing it
	// is a wider ship than this ruling asks for. Nothing binds it now.

	/* THE LOUPE'S INVALIDATION TOKEN, and the walk finding on `c574cf8` is what
	   it is for.

	   THE LOUPE CLONES THE PAGE'S OWN SVG (`Loupe.svelte`'s own doc: "a view
	   transform, not a second renderer"), and re-clones when this changes. It
	   used to be handed `correctedScore`, which is derived from the ingested
	   score and the note corrections and NEVER READS `doc.pairings`. So seating
	   a syllable from inside the loupe rebuilt the page behind it and left the
	   loupe drawing the cell that had just moved, until it was dismissed and
	   raised again. RULED BY DANN 2026-09-04: a change made from the dock must
	   be reflected in the loupe at once.

	   THE FIX IS AT THE SEAM, not a forced reopen: the pane reports every
	   rebuild of its own SVG through `onpagesdrawn`, and this counts them. A
	   token that says "the page was redrawn" cannot go stale for a fourth
	   reason, which a list of the values that redraw it can and did. */
	let pageRevision = $state(0);
	/* N.153 stage 2: what the loupe will render a measure from. Raw, because it
	   is a snapshot handed over whole and never mutated. Nothing reads it yet. */
	let loupeBundle = $state.raw<LoupeRenderBundle | null>(null);
	const verseBundle = $derived(bundleForVerse(loupeBundle, versePlace.place));
	/* A FUNCTION DECLARATION, NOT AN INLINE ARROW. An arrow here is a new
	   identity on every render of this file, and the pane reads this prop inside
	   the effect that reports the rebuild, so a fresh identity would re-run that
	   effect, bump this counter, and re-render: an unbounded loop, which is what
	   `effect_update_depth_exceeded` was on the first build of this fix. The
	   pane also calls it untracked; both ends are closed on purpose. */
	function handlePagesDrawn(bundle: LoupeRenderBundle | null): void {
		loupeBundle = bundle;
		pageRevision += 1;
	}
	let updateDismissed = $state(false), updateOffline = $state(false);
	onMount(() => startUpdateChecks({ check: updated.check, win: window, doc: document }));
	// Active heading for TOC sync
	let activeHeadingId = $state<string | null>(null);
	// Tab transition animation
	// Markup (id 'markup' since N.174 D.1) sits adjacent to Text; the
	// slide-direction order matches the visible tab order (Dann, 2026-07-12).
	// N.127: Insights is the pair's third member, so it slides between the
	// marked score and Learn, in the order the desk head draws them.
	const TAB_ORDER: TabId[] = ['text', 'markup', 'insights', 'learn', 'guide'];
	let tabTransitionClass = $state('');
	// Mobile awareness. A WIDTH test, which on a phone is also the portrait
	// test: 390 by 844 is under the breakpoint and 844 by 390 is over it, so
	// rotation switches the mode exactly as Dann's rotation ruling says.
	let isMobile = $state(false);
	let mainContentEl: HTMLElement | undefined = $state(undefined);

	/* ── Portrait C: the page and the aid (ruled by Dann 2026-08-18) ──
	   The arrival view is the page. `Read` swaps in the aid, `The page`
	   swaps it back. Both stay mounted: the page has to survive the swap or
	   printing from the aid would emit nothing, and remounting it would
	   re-measure the title header from zero and re-paginate the document
	   under the singer. */
	let portraitView = $state<'page' | 'aid'>('page');
	/* One scroll position each, so neither view loses the singer's place. */
	let pageScrollTop = 0;
	let aidScrollTop = 0;

	async function showPortraitView(next: 'page' | 'aid') {
		if (next === portraitView) return;
		if (mainContentEl) {
			if (portraitView === 'page') pageScrollTop = mainContentEl.scrollTop;
			else aidScrollTop = mainContentEl.scrollTop;
		}
		portraitView = next;
		await tick();
		if (mainContentEl) {
			mainContentEl.scrollTop = next === 'page' ? pageScrollTop : aidScrollTop;
		}
	}

	/* Leaving portrait, or leaving Transcription, returns to the page. The aid
	   is a portrait reading of the transcription and has no meaning anywhere
	   else, and a singer who rotates back should meet the artefact. */
	/* Lane 148 fix 2 and lane 158: on a phone held upright TEXT opens in the reading view; the singer's choice is kept (`reading-view.svelte.ts`). */
	const readingView = new ReadingViewChoice();
	const chooseView = (next: 'page' | 'aid') => { readingView.choose(next, isPhone && phonePortrait, localStorage); void showPortraitView(next); };
	$effect(() => { portraitView = readingView.view(isMobile && destination === 'studio' && studioDocument === 'text', isPhone && phonePortrait, effectiveLines.length > 0); });
	/* Lane 148 fixes 1 and 3: a real paste closes CONTROLS (`arrival-close.svelte.ts`); the first success lets the install banner rise. */
	let firstSuccess = $state(false), seenPastes = 0;
	function stepAside() { if (closesDrawer(isMobile, drawerRaised)) { drawerRaised = false; void tick().then(() => mainContentEl?.focus({ preventScroll: true })); } }
	function succeeded() { if (!firstSuccess) { recordFirstSuccess(localStorage, new Date()); firstSuccess = true; } }
	$effect(() => { if (arrivals.pastes !== seenPastes) { seenPastes = arrivals.pastes; untrack(stepAside); } });
	$effect(() => { if (effectiveLines.length > 0) untrack(succeeded); });
	/* Lane 148 fix 5: the raised drawer is one history entry, so Back lowers it; every other close consumes it (`reading-screens.svelte.ts`). */
	let drawerEntry = false;
	$effect(() => { const up = drawerRaised && isMobile; if (up !== drawerEntry) { drawerEntry = up; untrack(up ? pushDrawerEntry : consumeDrawerEntry); } });
	// Song metadata: `doc.metadata`, N.67 step 0.
	// Notation preferences -- persisted to localStorage
	let notationPrefs = $state<NotationPreferences>({
		reducedVowel: false,
		shcha: false,
		palatalNasal: false,
		geminate: false,
		reconstitution: false,
	});
	/* A saved spot mark is the singer's choice; every surface reads the words whose choice differs from the setting now (`spot-choice.ts`). */
	const spotInverts = $derived(spotInversions(marks.spot, notationPrefs.reconstitution));
	const lyricsSpotInverts = $derived(spotInversions(lyricsMarks.spot, notationPrefs.reconstitution));
	// Display preferences
	let showStressDiacritics = $state(false);
	let voiceEpoch = $state(0); // Ilya 2027: bumped when an import changes the stored voices, which remounts the voice panel
	// The open-syllabification choice is `doc.openSyllabification`, N.67 step
	// 0. Its localStorage key is unchanged, and stays the default for new
	// songs when step 4 makes songs plural (design §2.2).
	// Per-word gloss overrides are `doc.glossOverrides`, keyed by
	// "lineIndex-wordIndex", cleared on every fresh transcription or clear
	// action, and by per-word reset.
	//
	// N.57: `doc.glossAnchors` holds the Cyrillic word each gloss was written
	// for, same keys. A gloss survives a re-transcription only where that word
	// is still at that position; otherwise it falls away rather than
	// re-attaching to whatever moved into the slot.
	// Breath animation state
	// viewBreathClass: animates entire app content (language toggle)
	let viewBreathClass = $state('');
	function triggerViewBreathCycle(callback: () => void) {
		viewBreathClass = 'breath-out';
		setTimeout(() => {
			callback();
			viewBreathClass = 'breath-in';
			setTimeout(() => { viewBreathClass = ''; }, 300);
		}, 150);
	}
	// Derived
	const showInspector = $derived(selectedWord !== null);
	// Reading mode means the long-form reading tabs. Markup is a
	// paper-on-desk gallery like Transcription (Dann's consistency ruling,
	// 2026-07-12): its page sits exactly where the transcription page
	// sits, sharing the full 2rem desk padding rather than reading mode's
	// trimmed 1rem.
	const isReadingMode = $derived(destination !== 'studio');
	/* N.73 S3 ship two. THE WIDTH FOLLOWS THE CONSOLE, AND THE CONSOLE IS
	   STUDIO'S, NOT THE TRANSCRIPTION'S. This read `activeTab === 'text'` (the id was
	   `transcription` until N.174 D.1), which was true while the two Studio documents had two drawers. S2 gave
	   them one: `RootPanel` and its Word Console render on BOTH documents, so a
	   word selected on the transcription is still shown on the marked score,
	   and the old expression narrowed the drawer back to 520 with the widened
	   word still in it. That contradicted S2's own invariant, "nothing in the
	   drawer appears, disappears, or moves when the singer flips the pair."
	   The guard on `destination` is still needed: Learn and Guide draw no
	   console, and a word selected before the singer left Studio must not
	   widen a reading drawer. MEASURED both ways; the numbers are in the
	   ship-two memo. */
	const drawerWidth = $derived(
		destination === 'studio' && selectedWord ? calculateDrawerWidth(selectedWord) : 520
	);
	/* WHAT THE LOUPE MUST STAND CLEAR OF, on each modality.

	   On a phone, the dock: the bottom edge in portrait, the left edge in
	   landscape. On a desk, the OPEN DRAWER, which the brief names: the loupe
	   never overlaps it. A collapsed drawer takes nothing and the loupe has the
	   whole desk. Declared here rather than beside the loupe's other state
	   because `drawerWidth` is, and a derivation cannot read a const above it. */
	/* N.108 increment 1a. `drawerCollapsed ? 0 : drawerWidth` became
	   `isMobile ? 0 : drawerWidth`, and the change is the ruling: the desk's
	   drawer is always present, so there is no collapsed case left to give the
	   loupe the whole desk. In the PHONE'S LAYOUT the drawer is an overlay
	   that covers everything, so the loupe stands clear of nothing; the
	   `isPhone` branch above it is untouched and still carries the dock's
	   ruled 380 in landscape. */
	const loupeInset = $derived(
		isPhone ? 0 : isMobile ? 0 : drawerWidth,
	);

	const hasResults = $derived(textLines.length > 0);
	/**
	 * N.73 S2. ONE Print button, in the Transcription drawer's button row,
	 * guarded by whichever document is on the desk. Both expressions are the
	 * ones the two buttons carried before the drawers merged, verbatim:
	 * the transcription is printable once it has been transcribed, and the
	 * marked score once a score is ingested or a formant exists. Nothing new
	 * is invented, and neither behaviour is lost.
	 */
	/**
	 * Whether the active voice holds a reading the app may use (closing polish
	 * lane, 2026-11-12). `usableReadingCount` in `profileStore.ts` counts the
	 * sung readings (`isSung`, lane 66), so the voice anchor's
	 * button and the Voice band's count give one answer. The wizard's opening
	 * phase keeps `hasAnyReadings`, the wider test, on purpose. The Print guard
	 * this once served is gone (the note below).
	 */
	/* `printDisabled` IS GONE, N.65, Dann's ruling of 2026-08-21. It read
	   `studioDocument === 'markup' ? !ingestedScore && !voiceCalibrated
	   : !hasResults` (the id was `shane` until N.174 D.1), and it guarded a Print button inside the drawer. Print
	   sits under the sheet now and IT IS ALWAYS LIVE ON TRANSCRIPTION AND
	   MARKED SCORE: no disabled state, no greying. `voiceCalibrated` is gone
	   with the voice anchor (N.203 lane 60); the pane reads `usableReadingCount`. */
	/**
	 * N.114b item 8 emptied this of everything but the flag. It used to expand
	 * the wizard first, because the Q3 collapse could leave a takeover opening
	 * onto a one-line header: a ritual with its own ritual hidden. There is no
	 * collapse to undo now, so the takeover simply opens.
	 */
	function enterCalibration() {
		calibrating = true;
	}
	function exitCalibration() {
		calibrating = false;
	}
	let calibrationRequest = $state<VoiceRequest | null>(null);
	/** N.203 lane 60 (`voice/seam.ts`): what the wizard publishes of the voices, whole, for the VOICE pane at rest. Raw: it holds commands. */
	let voiceSeam = $state.raw<VoiceSeam | undefined>(undefined);
	/**
	 * The pane's doors (`record`, `summary`). With no voice saved the takeover has no content (`{#if activeVoice}` in the wizard), so
	 * nothing opens it: the VOICE pane opens onto its first-launch form instead.
	 */
	function openVoice(kind: OpenKind) {
		if (isMobile) drawerRaised = true;
		if (!voiceSeam?.voices.length) {
			sections.reveal(BAND_IDS.scoreMarkup);
			return;
		}
		calibrationRequest = { phase: kind, n: (calibrationRequest?.n ?? 0) + 1, fromRest: !calibrating };
		enterCalibration();
	}
	/**
	 * N.203 lane 61, Step 2: a link that opens a pane or station (INSIGHTS' "Add your range", and the links of Steps 3 and 4). N.164 (Dann
	 * 2026-09-25: "so the singer does not have to hunt") brought the Range fields up in the takeover; they are a station now, and Dann
	 * 2026-11-16 20:13 ruled that such a link scrolls the Drawer to what it opens (`reveal-scroll.ts`). With the takeover up the press goes to
	 * the wizard as `leave`: the wizard calls `onLeave`, which puts the takeover away as ← Back does, and `action` runs (lane 201: over the capture screen too).
	 */
	let afterLeave: (() => void) | null = null;
	let revealTarget = $state('');
	function leaveThen(action: () => void) {
		if (!calibrating) return action();
		afterLeave = action;
		calibrationRequest = { phase: 'leave', n: (calibrationRequest?.n ?? 0) + 1, fromRest: false };
	}
	/** L6, and lane 78's VOICE link: a band's head, from a link in a page's sentence. Same path as `openStation`: the takeover is left. `openVoice` is not this: for a saved voice it enters the takeover, and the blank pages ask for a voice the singer has not set. */
	function openBand(id: string) {
		leaveThen(() => {
			if (isMobile) drawerRaised = true;
			sections.reveal(id);
			revealTarget = `[data-band-head="${id}"]`;
			revealRequest += 1;
		});
	}
	const openInput = () => openBand(BAND_IDS.input), openVoiceBand = () => openBand(BAND_IDS.scoreMarkup);
	function openStation(which: 'describe' | 'insights', at?: 'range') {
		leaveThen(() => {
			if (isMobile) drawerRaised = true;
			sections.reveal(BAND_IDS.scoreMarkup);
			if (!voiceSeam?.voices.length) return;
			const id = which === 'describe' ? STATION_IDS.describeVoice : STATION_IDS.insightsShares;
			sections.reveal(id);
			revealTarget = at === 'range' ? '[data-describe="range"]' : `[data-station="${id}"]`;
			revealRequest += 1;
		});
	}
	const wordCount = $derived(
		textLines.reduce((sum, l) => sum + l.words.length, 0)
	);

	/**
	 * ── THE FOUR STATE LINES (N.115, the path pass) ──────────────────────
	 *
	 * RULED BY DANN 2026-09-10: "A closed band shows one line under it, its
	 * state; an open band shows its content, and the content is the state."
	 * The builders are `bandState.ts`, pure and tested; what lives here is the
	 * READING, because every count they take is already here.
	 *
	 * THE POEM'S OWN MEASURE CAME UP FROM `IntakePanel`. It was that
	 * component's `lineCount`, and Input's state line needs the same number,
	 * so it is derived once and passed down rather than derived twice. Blank
	 * lines are not lines of verse: a poem pasted with a trailing newline must
	 * not report one more line than it has.
	 */
	const poemLineCount = $derived(
		shownPoem.split('\n').filter((l) => l.trim() !== '').length
	);

	const pieceStateText = $derived(pieceStateLine(doc.metadata.title, doc.metadata.composer, language));

	const inputStateText = $derived(
		inputStateLine(
			poemLineCount,
			hasResults ? wordCount : 0,
			placedSlotCount,
			slotQueue.length,
			ingestedScore !== null,
			language,
		)
	);

	/* N.115 increment 3: the phrase moved from the deleted Text fold to the
	   Notation station's own header row, and the builder was renamed with it.
	   The seven values are unchanged and still live here. */
	const notationStateText = $derived(
		notationStateLine(
			{
				reducedVowel: notationPrefs.reducedVowel,
				geminate: notationPrefs.geminate,
				shcha: notationPrefs.shcha,
				palatalNasal: notationPrefs.palatalNasal,
				reconstitution: notationPrefs.reconstitution,
				showStressDiacritics,
				openSyllabification: doc.openSyllabification,
			},
			language,
		)
	);

	/* VOICE SAYS NOTHING BEHIND THE WALL. Its line is the voice, which is
	   score-capability state, so a wall-closed build shows the band and
	   nothing under it, which is the same answer an empty song gets. */
	const scoreStateText = $derived(
		INCLUDE_MARKUP_INSIGHTS
			? scoreStateLine(
					voiceName,
					usableReadingCount(voiceFormants),
					VOWELS.length,
					language,
				)
			: ''
	);
	// Apply open syllabification as a display-time transform (no pipeline re-run).
	// Per-word syllable overrides take precedence when present. Always runs: with neither, it keeps a long consonant whole in
	// the later syllable (lane 161, Dann 2026-12-16, `geminate-letters.ts`).
	const effectiveLines = $derived(applyOpenSyllabificationToLines(textLines, marks.syllables, doc.openSyllabification));
	/* ROW 179: what each word shows in the shown language: the song's edit, else the dictionary, else the personal glossary (`glossFor`, `text/gloss-edit.ts`, `text/glossary.ts`); the readers below take it. */ const glossary = new GlossaryStore(); const shownGlosses = $derived(resolvedGlosses(effectiveLines, shownEdits, language, glossary));
	/* N.159. WHAT EACH SEATED NOTE DRAWS on Score markup and in Insights,
	   worked out fresh from the live poem under Reconstitution, Open
	   syllables, a spot reconstitution, and a moved boundary, so the score
	   obeys the switches the moment Transcription does. It composes over
	   `shownPairings` and is never written back: `doc.pairings` stays the
	   singer's record, and nothing derived is stored (CONTRACT s6).

	   It takes RAW `lines`, NEVER `effectiveLines` above. `drawPairings`
	   re-cuts the engine's syllables itself, once; feeding it the display
	   transform is the double slice N.10 ruled out. Declared here, below the
	   switch state it reads, rather than beside `shownPairings`. */
	const drawnUnderlay = $derived(
		drawPairings(shownPairings, lines, {
			openSyllabification: doc.openSyllabification,
			reconstitution: notationPrefs.reconstitution,
			spotReconstitution: lyricsSpotInverts,
			syllableOverrides: lyricsMarks.syllables,
		}),
	);
	/* N.160's instrument, and only an instrument: once per song per load, the
	   console says how many seats draw from the live poem and how many keep
	   the text they were stored with. Nothing is drawn on the page and nothing
	   is put in the drawer (brief N.159 r3 s5). It waits for `lines` to be
	   THIS poem's (`transcribedText`), or a song switch would be counted
	   against the previous song's words. A plain `let`, so the guard is not
	   itself a dependency. */
	let seatCountLoggedFor: string | null = null;
	$effect(() => {
		if (lines.length === 0 || transcribedText !== doc.inputText) return;
		const { live, stored } = drawnSeatCount(drawnUnderlay);
		if (live + stored === 0 || seatCountLoggedFor === doc.id) return;
		seatCountLoggedFor = doc.id;
		console.info(
			`[Ilya] N.160 seats: ${live} drawn live, ${stored} kept as stored, of ${live + stored} seated`,
		);
	});
	/* N.160 step 2, THE DRY RUN OF THE HEAL (`heal.ts`). Once per song per
	   load, the console says, seat by seat, how the heal WOULD find each
	   seat's word in this poem: by its address, by its anchor, by the
	   joined-run rule, refused by the guard, or not at all. IT WRITES
	   NOTHING: `planHeal` reads `doc.pairings` and returns a plan, and the
	   plan goes to the console only. Nothing is drawn on the page and
	   nothing is put in the drawer (CONTRACT s6).

	   Same gate as the count above, plus the score's notes: `switchSong`
	   drops `ingestedScore` with `lines`, so a song's seats are never set
	   against another song's notes. It reads the STORED map, not
	   `shownPairings`, because the stored map is what step 3 would write. */
	let dryRunLoggedFor: string | null = null;
	$effect(() => {
		if (lines.length === 0 || transcribedText !== doc.inputText || eventIds.length === 0) return;
		const plan = planHeal(doc.pairings, lines, eventIds);
		if (plan.seated === 0 || dryRunLoggedFor === doc.id) return;
		dryRunLoggedFor = doc.id;
		for (const line of dryRunLog(plan)) console.info(line);
	});
	function runPipeline() {
		transcribeError = '';
		try {
			const result = processText(doc.inputText, {
				language,
				userStressOverrides: lyricsMarks.stress.size > 0 ? lyricsMarks.stress : undefined,
				yoToggles: lyricsMarks.yo.size > 0 ? lyricsMarks.yo : undefined,
				rhymeSetAside: lyricsMarks.rhyme,
				phraseEnds,
			});
			lines = result;
			// Update selected word to reflect new pipeline results
			if (selectedWord) {
				// On a derived poem the selection lives in `derivedLines`, which
				// has already recomputed from the marks this run was asked for.
				const shown = result.length > 0 ? result : derivedLines;
				const newWord = shown[selectedWord.lineIndex]?.words?.[selectedWord.wordIndex];
				if (newWord) selectedWord = newWord;
			}
		} catch (e: unknown) {
			transcribeError = e instanceof Error ? e.message : String(e);
			console.error('[Ilya] Transcription error:', e);
		}
	}
	/**
	 * What a fresh transcription clears, which is nothing keyed to a word.
	 *
	 * N.112 SPLIT THIS OUT OF `resetSessionState`. Before it, a transcription
	 * and a Clear dropped the same list, because a transcription could not
	 * carry a word-keyed mark across an edit and a Clear does not want to. Now
	 * they differ: the marks FOLLOW the word (`carryOverridesAcross`), and only
	 * these three go, because none of them names a word. The error belongs to
	 * the run that is starting, and the selection and the focus memory point at
	 * a `WordStackData` that `runPipeline` is about to replace.
	 */
	function resetTranscriptionView() {
		transcribeError = '';
		selectedWord = null;
		lastFocusedWord = null;
	}
	/**
	 * The per-SESSION state, which is not the song, and Lyrics' word marks, which are (a Clear drops them, saved as dropped;
	 * a switch brings the new song's own, `doc.lyricsMarks`). TWO CALLERS SINCE N.112: Clear and the song switch.
	 * `transcribedGrid` GOES WITH THEM: an empty grid is how `transcribeText` says "there is no previous text", and one left
	 * standing across a song switch would diff the incoming poem against the outgoing one.
	 */
	function resetSessionState() {
		resetTranscriptionView();
		lyricsMarks.clear();
		transcribedGrid = [];
	}
	/**
	 * The poem in the field, transcribed, and nothing else.
	 *
	 * N.108-5 LIFTED THIS OUT OF `handleTranscribe`, because after Dann's
	 * ruling of 2026-09-04 three callers ran it and only one of them was a
	 * button press: the button, an arriving score, and the dictionary
	 * finishing its load after a boot that found a poem and a score together.
	 * What stayed behind in `handleTranscribe` was everything the singer's
	 * own press was entitled to do and an implicit run was not: the breath,
	 * the console record, and the focus move onto the first word.
	 *
	 * N.145, 2026-09-16: TRANSCRIBE AND FIT IS REMOVED. Dann: *"yes, remove
	 * the button."* `handleTranscribe` went with it, breath, console record,
	 * focus move and all; every call here is now implicit (a paste or a
	 * drop, a typing pause, an arriving score, the dictionary landing at
	 * boot) or Cmd+Enter in the intake field, which now calls `flushText`
	 * directly rather than a button handler.
	 *
	 * N.57: glosses are deliberately NOT wiped here. `runPipeline()` rebuilds
	 * `lines`, then `keepSurvivingGlosses()` drops only the ones whose word
	 * moved. The Guide has promised this since before it was true.
	 */
	function transcribeText(): void {
		/* THE TEXT IS RECORDED FIRST, so a `runPipeline` that throws still
		   counts as having read this text and the join does not sit in a loop
		   re-running a poem the pipeline cannot take. `transcribeError` is
		   what a singer sees in that case, and it already is. */
		transcribedText = doc.inputText;
		cancelQuietTimer();
		/* N.112. THE OVERRIDES FOLLOW THE WORD, and this REPLACES N.108-5's
		   reset, which that memo named as a cost in the same breath it shipped
		   it: the keys are positional, so an edit that adds or removes a word
		   slid every later position, a kept override landed on a word the
		   singer never marked, and between losing a mark and printing a wrong
		   one N.108-5 chose to lose the mark. The diff gives the position a way
		   to MOVE, so neither happens.

		   THE DIFF IS COMPUTED BEFORE `runPipeline`, not after, and the order
		   is the rule rather than a preference. `runPipeline` passes
		   `userStressOverrides` and `yoToggles` straight into `processText`, so
		   an override still holding its old key would be applied at the wrong
		   word on this very run. Re-key first, then transcribe once.

		   ONE GRID DIFFED, ONE PIPELINE RUN. The alternative was to transcribe
		   with no overrides, diff the result, re-key, and transcribe again,
		   which is two engine passes on every typing pause. `wordGrid` is the
		   pipeline's step 1 alone, lifted so this can ask what the words are
		   without asking what they sound like. */
		resetTranscriptionView();
		const prevGrid = transcribedGrid;
		const nextGrid = wordGrid(doc.inputText);
		const diff = prevGrid.length === 0 ? emptyDiff() : diffWordGrid(prevGrid, nextGrid);
		transcribedGrid = nextGrid;
		/* ROW 184 (WORD MARKS): THE MARKS FOLLOW THE GRID THEY KEY TO (`doc.lyricsMarksGrid`: the stored text's at load), so a first transcription after a load still moves them. */
		lyricsMarks.carry(doc.lyricsMarksGrid.length ? diffWordGrid(doc.lyricsMarksGrid, nextGrid) : emptyDiff()); doc.lyricsMarksGrid = nextGrid;
		carryOverridesAcross(diff);
		runPipeline();
		/* N.160 STEP 3. THE SEATS DIFF AGAINST THE SEATED TEXT, not against the
		   session's grid. `transcribedGrid` keeps its other job, above: carrying
		   the session's stress, ё, and boundary marks, which a Clear drops on
		   purpose. The seats outlive a Clear, a reload, and a song switch, so
		   the text they describe has to outlive them too, and it is stored
		   (`doc.seatedText`). Before this, all three emptied the grid and the
		   first transcription after them moved nothing: the freeze
		   (`memo-n160b-the-approach_r1_2026-09-21.md` s0).

		   THE RE-SEAT IS STILL HANDED THE BEFORE GRID, now the seated text's. It
		   needs the poem the seats were made against, so it can tell a seat
		   that describes THIS poem from one made from the score's own words or
		   carried in from another song. Walk defect on `b191867`, memo §9. */
		const seated = seatedTextDiff(doc.seatedText, doc.inputText);
		const followed = reseatAcross(seated.diff, seated.before);
		/* THE HEAL, once per session of a song: a load, a switch, or a Clear.
		   It repairs only seats whose address still fails AFTER the exact
		   re-seat, which are seats frozen before the seated text existed. */
		if (prevGrid.length === 0) healFrozenSeats();
		/* The seated text advances only when the seats could follow the text.
		   With no score attached the re-seat cannot run, so a song that still
		   holds seats keeps the older text, and the next transcription with the
		   score present diffs from it. */
		if (followed) doc.seatedText = doc.inputText; poemJoin.retry(); // a join asked for before this transcription existed
		/* N.134. A SCORE'S SEAT THAT ARRIVED BEFORE THE DICTIONARY is spent here,
		   now that `lines` is this poem's. See `scoreSeatWaiting`. */
		if (scoreSeatWaiting) {
			const waiting = scoreSeatWaiting;
			scoreSeatWaiting = null;
			if (
				waiting === ingestedScore &&
				lines.length > 0 &&
				sameWords(doc.inputText, wordLineText(wordsOf(waiting.result.score)))
			) {
				/* N.161b. NOT `seatFilledPoem`: the singer can place by hand
				   while the dictionary loads, and its fold would rewrite them.
				   `seatWaitingScore` fills empty notes only, and folds only a
				   map with no syllable in it (`waiting-seat.ts`). */
				doc.pairings = seatWaitingScore(wordsOf(waiting.result.score), doc.pairings, lines);
				queueMicrotask(() => adoptPoemLines('paste')); // after this run ends, never inside it
			}
		}
		/* N.145, "close the gap." A first transcription diffs as unchanged
		   (`diff` above, from `emptyDiff()`), so `reseatAcross` never runs for
		   it: before this block, a score already attached and still wholly
		   unplaced never got a seat at all once its poem finally arrived.
		   `shouldSeatFirstTranscription` (`first-seat.ts`) is the guard: it
		   refuses once any note already carries a syllable, by hand, by the
		   arrival's own fold (which is why the `scoreSeatWaiting` block just
		   above cannot share this guard, `waiting-seat.ts`), by that block,
		   or by `reseatAcross` itself, so
		   a later edit is never swept back through here. Mirrors
		   `applyArrival`'s own seat for the reverse arrival order:
		   `mergeOnUpload` for a wordless score (its own `firstPass`),
		   `seatFilledPoem` (N.144) where the field still holds the score's own
		   words verbatim. */
		if (ingestedScore && shouldSeatFirstTranscription(doc.pairings, true)) {
			const parsed = wordsOf(ingestedScore.result.score);
			if (scoreText !== '' && sameWords(doc.inputText, scoreText)) {
				seatFilledPoem(ingestedScore);
			} else {
				const noLyrics = ingestedScore.result.warnings.some((w) => w.code === 'no-lyrics-found');
				const merged = mergeOnUploadObserving(doc.pairings, parsed.vocalLine, buildSlotQueue(lines), noLyrics);
				doc.pairings = seatCliticFolds(parsed, merged.map);
			}
			orphanedCount = 0;
		}
		/* N.57's anchor check STAYS, and it is now a second gate rather than
		   the mechanism. The diff has already moved every gloss whose word
		   survived; this drops any whose anchor no longer matches the word now
		   standing at its key, which is the case a diff cannot see because it
		   compares the poem to the poem and the anchor records what the gloss
		   was WRITTEN for. Belt and brace, and the brace is cheap. */
		keepSurvivingGlosses();
	}

	/**
	 * Carry every word-keyed override across a text edit. N.112, increment 1.
	 *
	 * THE GLOSSES, here; Lyrics' word marks are carried by `transcribeText` from the grid they key to (row 184 (word marks)). The rule
	 * lives in `text-diff.ts`. What is not keyed on a word is `resetTranscriptionView`'s.
	 */
	function carryOverridesAcross(diff: TextDiff): void {
		if (diff.unchanged) return;
		doc.glossOverrides = rekeyByWord(doc.glossOverrides, diff);
		doc.glossAnchors = rekeyByWord(doc.glossAnchors, diff);
	}

	/**
	 * Carry the SCORE's seats across a text edit. N.112, increment 2.
	 *
	 * IT RUNS AFTER `runPipeline`, and it must: `slotQueue` reads `lines`, so
	 * the seats have to be re-originated against the queue the new text
	 * produces rather than the one it replaced.
	 *
	 * IT IS WRITTEN INTO `doc.pairings`, which is the one place in this file
	 * that writes the singer's own record from a derived value, and it is the
	 * exception CONTRACT §6 leaves room for rather than a breach of it: a seat
	 * is a DECISION about the score, the singer's edit has moved the word that
	 * decision was about, and the moved seat is the decision restated, not a
	 * cached derivation. `shownPairings` remains projected and unstored.
	 *
	 * NOTHING RUNS WITHOUT A SCORE. With no `ingestedScore` there are no notes
	 * to seat onto, `eventIds` is empty, and the pass would be a no-op that
	 * still wrote the map.
	 *
	 * THE CLITIC SEAT DOES NOT RUN HERE (N.161). It ran here until 2026-09-21,
	 * but the fold reads the score alone, never the poem (`findCliticFolds`):
	 * deleting the host word vacated its note, the fold then rewrote the whole
	 * run from the score's own words, and the deleted word came back on the
	 * page. The fold runs only where placements are built from nothing: Start
	 * over, a first transcription, the score's own seat, and an arrival onto
	 * a map with no syllable in it.
	 */
	function reseatAcross(diff: TextDiff, before: readonly (readonly string[])[]): boolean {
		if (diff.unchanged) return true;
		if (!ingestedScore) {
			// N.160 step 3: whether the seats now describe the new text, which
			// with no score to re-seat on is true only when there are none.
			return !Object.values(doc.pairings).some((p) => p.kind === 'syllable');
		}
		doc.pairings = reseatByDiff(doc.pairings, eventIds, slotQueue, diff, before).map;
		return true;
	}

	/**
	 * N.160 STEP 3, THE HEAL THAT WRITES. `heal.ts` works out, seat by seat,
	 * how each seat whose address fails would find its word in this poem, and
	 * this writes the ones found by the anchor or the joined-run rule under
	 * the guard. A rejected or unfound seat is left exactly as it is, and it
	 * is counted (the safety rule, `OPEN.md` s N.160).
	 *
	 * It writes `doc.pairings` ONLY where it repaired a seat, so a song with
	 * nothing to repair is never saved by it, and every write it makes is
	 * logged per song (`healLog`), so a repair can be told from a corruption
	 * without a diff.
	 *
	 * No clitic re-seat follows it, unlike `reseatAcross`: the heal writes the
	 * seats it found and nothing else.
	 */
	function healFrozenSeats(): void {
		if (!ingestedScore || eventIds.length === 0) return;
		const plan = planHeal(doc.pairings, lines, eventIds);
		const { map, wrote } = applyHeal(doc.pairings, plan, lines);
		if (wrote.length === 0) return;
		doc.pairings = map;
		for (const line of healLog(doc.id, plan, wrote)) console.info(line);
	}

	/* N.108-5's `handleTranscribe` IS REMOVED, 2026-09-16 (N.145): Dann,
	   "yes, remove the button." It ran `transcribeText()`, accepted a score
	   standing at Continue (`uploaderEl?.acceptWaiting()`, also removed, see
	   `ScoreUploader.svelte`'s `announceArrival`), and then, only for an
	   explicit press, the breath-in animation, a console record of the
	   transcription, and a focus move onto the first word. All three of
	   those went with it; nothing replaces them, and `transcribeText()`
	   alone now carries every call this function used to route through it. */
	function handleClear() {
		doc.inputText = '';
		lines = [];
		/* N.108-5. THE JOIN IS TOLD, or a cleared field would still be
		   remembered as transcribed and a pending pause would fire over a poem
		   that is gone. */
		transcribedText = null;
		cancelQuietTimer();
		transcribeWhenDictionaryReady = false;
		resetSessionState();
		doc.glossOverrides = new Map();
		doc.glossAnchors = new Map();
		// The document writes the cleared poem and the cleared glosses itself.
		// Clearing used to REMOVE the gloss key and write an empty poem; it now
		// writes an empty list and an empty poem, which restores identically.
	}
	/**
	 * CLEAR ON THE SCORE'S RECEIPT (N.108 increment 2).
	 *
	 * The poem's Clear and this one cannot reach each other's material, which
	 * is the ruling the build brief states as a gate: "Clear on one kind leaves
	 * the other." `handleClear` above touches `doc.inputText`, the lines and
	 * the glosses; this touches the score and the two things that only exist
	 * because of one.
	 *
	 * THE PLACEMENTS SURVIVE, and `SongDocument.detachSource` carries the
	 * reasoning: N.68 keys them positionally and only the singer destroys them,
	 * on purpose. Putting the same score back brings them with it.
	 *
	 * `restoreSource` IS CLEARED TOO, because it is what the uploader re-ingests
	 * on a remount. Left standing, a song switch away and back would bring the
	 * cleared score home again.
	 */
	function handleClearScore(): void {
		ingestedScore = null;
		noLyricsFile = null; scanBanners.reset();
		orphanedCount = 0;
		arrivalPage = null;
		restoreSource = null;
		doc.detachSource();
		/* THE HEADER FIELDS GO WITH THE SCORE. RULED BY DANN 2026-09-03 on his
		   walk of increment 2: Clear on the score empties every Metadata field
		   still tagged "from score" and leaves the singer's own alone.

		   `clearScoreFilled` IS THE RULE ALREADY WRITTEN, not a second copy of
		   it. It is what an arriving score calls through `onScoreIngested` to
		   drop the last score's identity, its transitions are covered by
		   `metadata-provenance.test.ts`, and the Q1 refinement (Kimi,
		   2026-07-13) is what makes it safe here: a tag fades on the field's
		   first hand edit, so a field the singer has touched is not tagged and
		   is not reached. A field they filled from blank was never tagged
		   either.

		   IT ANSWERS THE SAME FAULT E.23 FOUND, from the other end. A score
		   that arrives clears what the last one filled, so a printed page
		   cannot name the wrong work; until now a score that LEFT cleared
		   nothing, so the drawer and the page header kept the departed score's
		   title and composer, still wearing a badge naming a file that is no
		   longer here. */
		commitMetadataState(
			clearScoreFilled({ metadata: doc.metadata, fromScore: doc.fromScoreFields }),
		);
	}

	$effect(() => syncPageTitle(doc, activeTab, language)); // row 137: the tab's title is the page's name (page-name.ts)
	function handleWordClick(word: WordStackData) {
		selectedWord = word;
		lastFocusedWord = { line: word.lineIndex, word: word.wordIndex };
		/* Raise the drawer when a word is clicked, so the Analysis station has
		   somewhere to appear. PHONE ONLY: on the desk it is already up, and
		   `drawerRaised` is not read there. This is the same behaviour the
		   collapsed drawer had, under the state that replaced it. */
		if (isMobile) drawerRaised = true;
		/* N.201: a tap OPENS ANALYSIS IN VIEW (ratified 2026-10-31, built now).
		   `reveal` shuts the other bands on a phone and nothing on a desk, and
		   leaves ANALYSIS open on a second tap; the counter asks the Drawer to
		   scroll (`Drawer.svelte`, `revealScrollTop`). */
		sections.reveal(BAND_IDS.analysis);
		revealTarget = '';
		revealRequest += 1;
		// Switch to Transcription if clicking a word from another surface
		if (destination !== 'studio' || studioDocument !== 'text') {
			destination = 'studio';
			studioDocument = 'text';
			try {
				localStorage.setItem('ilya:activeTab', 'text');
			} catch {
				// localStorage unavailable
			}
		}
		console.log('[Ilya] Selected:', word.cleanWord, word.ipaDisplay, {
			stress: word.stressIndex,
			source: word.stressSource,
			gloss: word.gloss,
			displayLog: word.displayLog,
		});
	}
	function handleNotationChange(prefs: NotationPreferences) {
		notationPrefs = prefs;
		try {
			localStorage.setItem(NOTATION_PREFS_KEY, JSON.stringify(prefs));
		} catch {
			// localStorage unavailable (private browsing)
		}
	}
	/** The IPA preferences as this device stores them: read at boot, and again after an import brings them in. */
	function restoreIpaPrefs() {
		try {
			const savedPrefs = localStorage.getItem(NOTATION_PREFS_KEY);
			if (savedPrefs) notationPrefs = { ...notationPrefs, ...JSON.parse(savedPrefs) };
			const savedDiacritics = localStorage.getItem(STRESS_DIACRITICS_KEY);
			if (savedDiacritics) showStressDiacritics = JSON.parse(savedDiacritics);
		} catch {
			// localStorage unavailable, or a value it holds is not JSON: the defaults stand
		}
	}
	function handleStressDiacriticsChange(value: boolean) {
		showStressDiacritics = value;
		try {
			localStorage.setItem(STRESS_DIACRITICS_KEY, JSON.stringify(value));
		} catch {
			// localStorage unavailable
		}
	}
	function handleOpenSyllabificationChange(value: boolean) {
		doc.openSyllabification = value;
		// Spec requirement: toggling global in either direction clears all per-word overrides
		lyricsMarks.syllables = new Map();
		poemMarks.syllables = new Map();
	}
	/* The inspector's tools work on the SHOWN witness's marks (`marks`), keyed by
	   the word Text shows. A mark that changes the sound re-runs the shown text:
	   Lyrics through `runPipeline`, the poem through its derived lines, from
	   which the selected word is read afresh. */
	const selectedKey = () => `${selectedWord!.lineIndex}-${selectedWord!.wordIndex}`;
	const selectedWordKey = $derived(selectedWord ? `${selectedWord.lineIndex}-${selectedWord.wordIndex}` : null); // the page and the reading view mark the same word (lane 164)
	function rerunShown(): void {
		if (shown === 'lyrics') return runPipeline();
		const word = selectedWord && poemLines[selectedWord.lineIndex]?.words?.[selectedWord.wordIndex];
		if (word) selectedWord = word;
	}
	// Toggle spot reconstitution for the currently selected word
	function handleSpotReconToggle() {
		if (selectedWord) marks.toggleSpot(selectedKey(), notationPrefs.reconstitution);
	}
	// The Stage reading box: set the shown word's -кий rhyme reading aside, or put it back
	function handleRhymeToggle() {
		if (!selectedWord) return;
		claimDerivedPoem();
		if (!selectedWord) return;
		marks.toggleRhyme(selectedKey());
		rerunShown();
	}
	// The song's gloss maps, for the text shown (lyrics or poem), and a write back to them.
	const songGlosses = (): [typeof doc.glossOverrides, typeof doc.glossAnchors] => shown === 'poem' ? [doc.publishedGlosses, doc.publishedGlossAnchors] : [doc.glossOverrides, doc.glossAnchors];
	const setSongGlosses = (next: ReturnType<typeof songGlosses>) => { if (shown === 'poem') [doc.publishedGlosses, doc.publishedGlossAnchors] = next; else [doc.glossOverrides, doc.glossAnchors] = next; };
	function handleStressAssign(syllableIndex: number | null, source = '') { // null: back to the dictionary's stress
		if (selectedWord) claimDerivedPoem();
		if (!selectedWord) return;
		setSongGlosses(glossesForReading(...songGlosses(), selectedKey(), selectedWord, syllableIndex)); // a chosen meaning goes with its reading
		if (syllableIndex === null) marks.revertStress(selectedKey());
		else marks.assignStress(selectedKey(), selectedWord, syllableIndex, source);
		rerunShown();
	}
	function handleReading(index: number, meaning?: string, glossaryText?: string) { // lanes 181 and 183, `text/reading-choice.ts`
		if (selectedWord) claimDerivedPoem();
		if (!selectedWord) return;
		const step = stressStep(selectedWord, index, meaning !== undefined);
		setSongGlosses(glossesForTap(...songGlosses(), selectedKey(), selectedWord, index, language, meaning, glossaryText));
		if (step === 'none') return;
		if (step === 'revert') marks.revertStress(selectedKey());
		else marks.assignStress(selectedKey(), selectedWord, selectedWord.allDictEntries![index].s!, 'user-dictionary');
		rerunShown();
	}
	// ── Character-level ё toggle handler ─────────────────────────
	function handleYoCharToggle(charIndex: number, source: string | null) {
		if (!selectedWord) return;
		claimDerivedPoem();
		if (!selectedWord) return;
		marks.toggleYo(`${selectedKey()}-${charIndex}`, source, /ё/i.test([...selectedWord.cleanWord][charIndex] ?? '') ? 'е' : 'ё');
		rerunShown();
	}
	// ── Per-word syllable override handler, and its removal (a null override) ──
	function handleSyllableOverride(lineIndex: number, wordIndex: number, override: SyllableOverride | null) {
		marks.setSyllable(`${lineIndex}-${wordIndex}`, override);
	}
	// ── Per-word gloss override handler ───────────────────────────
	function handleGlossOverride(gloss: string | null) {
		if (!selectedWord) return;
		claimDerivedPoem();
		if (!selectedWord) return;
		setSongGlosses(withGlossEditEverywhere(...songGlosses(), textLines, selectedKey(), language, gloss, selectedWord.cleanWord)); // ROW 179: in the language shown (`text/gloss-edit.ts`); walk 5: everywhere
	}
	// ---- N.57: gloss persistence and the survival guard (`text/gloss-survival.ts`) ----
	// The gloss rows are assembled and written by the library now (`library.ts`, `recordFromFields`): assigning the maps is the save.
	function keepSurvivingGlosses() {
		const kept = survivingGlosses(doc.glossOverrides, doc.glossAnchors, lines);
		if (kept) [doc.glossOverrides, doc.glossAnchors] = kept;
	}
	// ── Per-word reset: clear all overrides for the selected word ──
	function handleReset() {
		if (!selectedWord) return;
		const [glosses, anchors] = songGlosses();
		const r = resetWord(selectedKey(), {
			stress: marks.stress, yo: marks.yo, syllables: marks.syllables, spot: marks.spot, rhyme: marks.rhyme,
			glosses, anchors,
		});
		if (r.stress) marks.stress = r.stress;
		if (r.yo) marks.yo = r.yo;
		if (r.syllables) marks.syllables = r.syllables;
		if (r.spot) marks.spot = r.spot;
		if (r.rhyme) marks.rhyme = r.rhyme;
		if (r.glosses && r.anchors) setSongGlosses([r.glosses, r.anchors]);
		if (r.pipeline) rerunShown();
	}
	/**
	 * The one field changed.
	 *
	 * N.108-5, RULED BY DANN 2026-09-07. `how` is the field's own reading of
	 * the `InputEvent`: a paste transcribes at once, a keystroke after the
	 * quiet pause. It defaults to `paste` because the other callers are a
	 * poem read out of a PDF or a photograph, which arrive whole, the way a
	 * paste does.
	 *
	 * N.134 added a fourth caller that arrives whole the same way: a score's
	 * own underlay filling an empty box, from `applyArrival`.
	 */
	/**
	 * THE SINGER'S FIRST ACT ON A DERIVED POEM MAKES IT THEIRS. The score's
	 * words go into the box exactly as an upload puts them there: `handleInput`,
	 * whose transcription seats them through `seatFilledPoem` when, and only
	 * when, no note carries a syllable yet (`shouldSeatFirstTranscription`,
	 * N.145).
	 *
	 * A SONG THAT ALREADY STORES ANY PLACEMENT IS NOT CLAIMED. DESK DEFAULT
	 * 2026-09-24, after two walk tests on Without Sun no. 1, whose seats were
	 * made against a different poem: writing the poem let the transcription
	 * move 79 of 96 seats, and keeping the map through the act only deferred
	 * the move to the next load, where N.160's heal re-addresses them. So on
	 * such a song no poem is written. A stress or ё change applies to the
	 * derived transcription as session state, which is what those marks are
	 * on any poem (`resetSessionState`); a gloss is stored as on any poem.
	 * N.160's heal is untouched. Typing in the box is the singer writing
	 * their own poem, and writes it as it always has.
	 *
	 * THE SELECTION IS CARRIED ACROSS. The transcription replaces every
	 * `WordStackData`, and the act that follows names the selected word, so
	 * the same position is picked up from the poem's own lines. The two
	 * transcriptions are one text under one set of options, so the position
	 * names the same word.
	 */
	function claimDerivedPoem(): void {
		if (derivedPoem === '') return;
		if (Object.keys(doc.pairings).length > 0) return;
		const at = selectedWord ? { line: selectedWord.lineIndex, word: selectedWord.wordIndex } : null;
		handleInput(derivedPoem);
		if (at) {
			selectedWord = lines[at.line]?.words?.[at.word] ?? null;
			if (selectedWord) lastFocusedWord = at;
		}
	}

	/** The poem box's own input. On a derived poem, the box is claimed first. */
	function handlePoemInput(text: string, how: TextArrival): void {
		const wasEmpty = doc.inputText.trim() === ''; claimDerivedPoem();
		handleInput(text, how); if (wasEmpty && how === 'paste') void poemOffer.offer(text); // POEM LIBRARY: a paste into an empty Lyrics is an arrival; never inside handleInput, which a keystroke reaches as 'paste'
	}

	function handleInput(text: string, how: TextArrival = 'paste') {
		doc.inputText = text;
		nameIfUnnamed();
		joinText(how);
	}
	/* ROW 108 B (ruling default 4): Lyrics holding the score's words, in Ilya's own line breaks, takes the poem's (`text/relining.ts`). */
	let lastLaid = ''; poemOffer.attach({ doc: () => doc, library: poemLibrary, put: (t) => handlePoemEdit(t, 'paste'), setLyrics: (t) => handleInput(t, 'paste'), laid: { get: () => lastLaid, set: (v) => (lastLaid = v) }, metadata: { get: () => doc.metadata, set: (m) => handleMetadataChange(m) } }); poemJoin.attach(joinDeps({ doc: () => doc, setLyrics: (t) => handleInput(t, 'paste'), ingested: () => ingestedScore, scoreText: () => scoreText, lines: () => lines, pairings: () => doc.pairings, ready: () => !loaderState.isLoading && loaderState.entryCount > 0, hasScan: () => loupePrint.hasScan() })); loupePrint.attach(printDeps({ songId: () => doc.id, ingested: () => ingestedScore, stored: () => restoreSource, line: () => layer.preLine, readingLabel: (l) => layer.readingLabelOfLabel(l), markupOn: INCLUDE_MARKUP_INSIGHTS, show: (id) => { handleTabChange('markup'); if (isPhone) drawerRaised = false; setCursor({ kind: 'entry', id }); loupeOpen = true; } })); // ROW 181 steps 5 and 6 (the print in the Loupe: `score/loupe-print.svelte.ts`): the join of Poem to a scan's Lyrics (`text/poem-join.svelte.ts`). The text Ilya last wrote into Lyrics: the witness that its line breaks are still Ilya's
	function adoptPoemLines(how: TextArrival, previousPoem = ''): void {
		const laid = lyricsInPoemLines(doc.inputText, doc.publishedPoem, previousPoem, scoreText, lastLaid);
		if (laid !== null) { lastLaid = laid; handleInput(laid, how); }
	}
	/* N.135 STAGE 3, RULED BY DANN 2026-10-16: INPUT HAS TWO VIEWS. Lyrics is
	   `doc.inputText`, the sung text that seats and transcribes; Poem is the
	   poet's text, `doc.publishedPoem`. A Poem edit writes that field and seats
	   nothing. A page read as a poem lands in Poem whichever view shows, and
	   asks first where Poem already holds text (`routePoemPage`). */
	/* ROW 109 B: a poem that arrives whole (`how` 'paste') onto a wordless score's
	   empty Lyrics is taken by Lyrics and seated (`lyricsTakesPoem`); a typed key is not. */
	function handlePoemEdit(text: string, how: TextArrival = 'paste'): void {
		const before = doc.publishedPoem, held = settledPoem ?? before;
		const carried = carryPoemEdit(doc.publishedPoem, text, poemMarks, doc.publishedGlosses, doc.publishedGlossAnchors);
		if (carried) [doc.publishedGlosses, doc.publishedGlossAnchors] = [carried.glosses, carried.anchors];
		doc.publishedPoem = text; poemOffer.onPoemEdit(before, text, how);
		if (lyricsTakesPoem(how === 'paste' && noLyricsFile !== null && ingestedScore !== null, doc.inputText, text, Object.keys(doc.pairings).length)) handleInput(text, 'paste');
		else { nameIfUnnamed(); adoptPoemLines(how, before); if (quietTimer) joinText(how); /* a Poem key keeps a pending pause waiting */ }
		settlePoem(how, held);
	}
	/* ROW 172, STEP 1. Checks the way the Poem arrived (`poemWaitsForPause`, `one-action.ts`): a typed key is held back from Text, on the
	   SAME `quietTimer` and `QUIET_MS` that Lyrics typing waits on (no second timer); any other arrival (a paste, a
	   file, a tap) shows at once. WHY: Text now follows INPUT's pill, so without this it would rebuild on every key of a
	   poem (e2e-phone `relining.test.ts` "bb"). It runs last in `handlePoemEdit`, after `joinText`, so that a pending
	   Lyrics pause cannot cancel it. When the timer fires (here or in `joinText`) or is cancelled, `settledPoem` goes
	   back to null and Text follows the live poem; the join is asked again, as `joinText` asks it on the way out. */
	function settlePoem(how: TextArrival, held: string): void {
		if (!poemWaitsForPause(how)) { settledPoem = null; return; }
		cancelQuietTimer(); settledPoem = held;
		quietTimer = setTimeout(() => { quietTimer = null; settledPoem = null; joinText('paste'); }, QUIET_MS);
	}
	function handlePoemPage(text: string, where: 'poem' | 'both' = 'poem'): void {
		if (switching) return void arriveLate(doc.id, { kind: 'poem', text }, nextDrop(), true);
		const say = (key: string) => tOrEnglish(key, language);
		routePoemPage(text, {
			held: poemOffer.heldForGuard(doc.publishedPoem),
			put: (t) => { poemOffer.onReplace(); handlePoemEdit(t); },
			land: (where) => inputViews.land(where),
			ask: (replace) =>
				void askToReplace(say('intake.poemReplace.title'), say('intake.poemReplace.body'), [
					{ label: say('intake.poemReplace.replace'), destructive: true, run: replace },
					{ label: say('intake.poemReplace.keep') },
				]),
		}, where);
	}

	/* ── N.67 step 4a: a different piece has arrived ───────────────── */

	// The upload waiting on the singer's answer. NOTHING is mutated while this
	// is set: not the score, not the metadata, not the placements, not the
	// stored source. So "Keep this song" has nothing to undo.
	let pendingArrival = $state<{
		ingested: IngestedScore;
		file: File;
	} | null>(null);
	let replaceDialogEl = $state<HTMLDialogElement | undefined>(undefined);
	let keepButtonEl = $state<HTMLButtonElement | undefined>(undefined);

	/**
	 * N.67 step 5. ONE dialog serves both warnings, because they are the same
	 * act: something is about to replace this song and cannot be undone.
	 *
	 * `title` and `body` are already-resolved strings, so the template holds no
	 * copy decisions, and `replace` is what the destructive button does.
	 */
	/**
	 * One button on the confirmation dialog. THE LAST ANSWER IS THE SAFE ONE.
	 *
	 * `keepOpen` is for the escape hatch: exporting first is not an answer, it is
	 * something you do before answering, so it must not close the dialog.
	 */
	type Answer = { label: string; run?: () => void; destructive?: boolean; keepOpen?: boolean };
	let pendingConfirm = $state<{ title: string; body: string; answers: Answer[] } | null>(null);
	const safeAnswer = $derived(pendingConfirm?.answers.at(-1) ?? null);

	async function askToReplace(title: string, body: string, answers: Answer[]): Promise<void> {
		pendingConfirm = { title, body, answers };
		// RENDERED BEFORE THE DIALOG OPENS. Without this tick the buttons do not
		// exist yet, so `showModal()`'s own focus algorithm settles on the dialog
		// and the explicit focus below reaches nothing. The safe answer is last
		// in the DOM, which is `keepButtonEl`.
		await tick();
		replaceDialogEl?.showModal();
		// Focus the SAFE answer. Done here rather than with `autofocus`, which
		// raises `a11y_autofocus` and would move the web-check gate; and the DOM
		// order is the visual order, so nothing a singer sees disagrees with
		// what a screen reader is told (Dann, 2026-08-16).
		keepButtonEl?.focus();
	}

	/**
	 * Every accepted score comes through here first.
	 *
	 * Before this existed, a second score overwrote the song's title and file in
	 * place while the first song's placements survived onto music they were
	 * never made for (measured at `5c9c7f3`). Now Ilya can tell that a different
	 * piece has arrived, and says so before anything is lost.
	 */
	/** N.59 step 7: the page provenance of the arrival currently being applied. */
	let arrivalPage: PageProvenance | null = null;

	/**
	 * N.108-5, WIDENED BY DANN 2026-09-07: whenever text is present, the
	 * transcription exists.
	 *
	 * `transcribedText` IS THE TEXT THE CURRENT `lines` WERE BUILT FROM, and
	 * `null` when there are none. It replaced a boolean when the join widened
	 * from "a score arrived" to "the field changed": a singer types, so the
	 * question is not whether the pipeline has run but whether it has run over
	 * THIS text. It is session state and is never stored, exactly like `lines`,
	 * whose freshness it describes.
	 */
	let transcribedText = $state<string | null>(null);

	// Row 108 C: where the music ends a phrase, read from the TRANSCRIBED text, never `doc.inputText` (it changes per key).
	const phraseEnds = $derived(ingestedScore ? musicPhraseEnds(wordsOf(ingestedScore.result.score), doc.pairings, wordGrid(transcribedText ?? '')) : undefined);
	let lastPhraseEndsKey = '';
	$effect(() => { const key = phraseEndsKey(phraseEnds); untrack(() => { if (shouldRerunForPhraseEnds(lastPhraseEndsKey, key, transcribedText, doc.inputText, lines.length > 0)) { runPipeline(); const fresh = refreshPairings(doc.pairings, buildSlotQueue(lines)); if (Object.keys(fresh).some((k) => fresh[k] !== doc.pairings[k])) doc.pairings = fresh; } lastPhraseEndsKey = key; }); });

	/**
	 * The word grid the current `lines` were built from. N.112.
	 *
	 * HELD RATHER THAN RE-DERIVED, and the reason is cost rather than
	 * cleanliness: `wordGrid` runs the pipeline's own tokenizer, which
	 * modernises pre-1918 spellings against the dictionary, and this path runs
	 * on every 600 ms typing pause. Deriving the old side from
	 * `transcribedText` would tokenize the whole poem twice per keystroke
	 * burst instead of once.
	 *
	 * IT IS NOT `lines`, AND CANNOT BE. `lines` is the grid AFTER
	 * `processText`'s step 1.5 has applied the ё toggles, and a ё toggle
	 * changes `cleanWord`. Diffing that would read the singer's own mark as a
	 * word they had replaced. See `wordGrid`'s comment.
	 *
	 * EMPTY MEANS "NO PREVIOUS TEXT", which is a boot, a Clear, or a song
	 * switch. There is nothing to carry across in any of those, and the
	 * override maps are empty in all three.
	 */
	let transcribedGrid: string[][] = [];

	/**
	 * The text waiting on a dictionary that has not loaded yet.
	 *
	 * A "NOT YET" IS NOT A "NO". At boot the poem is restored before
	 * `loadDictionary` finishes, and a singer can type into the field while it
	 * is still loading. Both land here and are spent by the effect below.
	 */
	let transcribeWhenDictionaryReady = $state(false);

	/** The quiet timer for typing. Never more than one. */
	let quietTimer: ReturnType<typeof setTimeout> | null = null;

	function cancelQuietTimer(): void {
		if (quietTimer === null) return;
		clearTimeout(quietTimer);
		quietTimer = null; settledPoem = null; /* a cancelled pause lets Text follow the live poem (row 172) */
	}

	/**
	 * THE ONE JOIN. Every path that can change the text or need it transcribed
	 * calls this and nothing else decides.
	 *
	 * RULED BY DANN 2026-09-07: "at boot, if the field holds text, transcribe
	 * once the dictionary is ready, score or no score. On paste, transcribe at
	 * once. While typing, transcribe after a short pause, never per keystroke."
	 * The verdict itself is `transcribeVerdict` in `one-action.ts`, out there
	 * in a `.ts` file on purpose, because a rule written inside a `.svelte`
	 * file is a rule no vitest in this repository can pin.
	 *
	 * `nothing` CANCELS A PENDING TIMER, which is not tidying: a singer who
	 * types three letters and then clears the field would otherwise have the
	 * pipeline run 600 ms later over the poem they had just deleted.
	 */
	function joinText(how: TextArrival): void {
		const verdict = transcribeVerdict(
			{
				poem: doc.inputText,
				transcribedText,
				dictionaryReady: !loaderState.isLoading && loaderState.entryCount > 0,
			},
			how,
		);
		if (verdict === 'now') {
			transcribeText();
		} else if (verdict === 'soon') {
			cancelQuietTimer();
			quietTimer = setTimeout(() => {
				quietTimer = null; settledPoem = null; /* the one pause also settles a typed poem (row 172) */
				/* ASKED AGAIN ON THE WAY OUT, as `paste`, because 600 ms is long
				   enough for the field to have been cleared or for the button to
				   have been pressed since. The verdict is the one authority and
				   this is one more reading of it, not a second opinion. */
				joinText('paste');
			}, QUIET_MS);
		} else if (verdict === 'wait') {
			cancelQuietTimer();
			transcribeWhenDictionaryReady = true;
		} else {
			cancelQuietTimer();
		}
	}

	/**
	 * Transcribe NOW if the text is not already transcribed, cancelling any
	 * pending pause.
	 *
	 * TWO CALLERS, AND BOTH ARE MOMENTS THAT CANNOT WAIT 600 ms: the singer
	 * pressing the button, and a score arriving, which reads
	 * `buildSlotQueue(lines)` in the same tick.
	 */
	function flushText(): void {
		cancelQuietTimer();
		joinText('paste');
	}

	/* N.108-5. THE WAIT, SPENT. The flag is read inside `untrack` and the
	   effect depends on the LOADER ALONE, so writing the flag here cannot
	   re-trigger the effect that wrote it; nothing about the poem or the
	   pairings is a dependency, and a singer typing does not reach this. */
	$effect(() => {
		const ready = !loaderState.isLoading && loaderState.entryCount > 0;
		if (!ready) return;
		untrack(() => {
			if (!transcribeWhenDictionaryReady) return;
			transcribeWhenDictionaryReady = false;
			joinText('paste');
		});
	});

	async function handleArrival(
		ingested: IngestedScore,
		file: File,
		origin: 'upload' | 'restore',
		page?: PageProvenance,
		scan?: { file: File; reading: KeptReading; poem?: string },
	): Promise<void> {
		const home = doc;
		// The singer opened another song in this very moment: it waits for its own (`late-arrival.ts`).
		const leftHome = (): boolean => origin === 'upload' && (switching || doc !== home) && (void arriveLate(home.id, { kind: 'score', file: scan?.file ?? file, reading: scan?.reading, poem: scan?.poem }, nextDrop(), true), true);
		if (leftHome()) return;
		arrivalPage = page ?? null;
		arrivalScan = scan ?? null;
		/* N.108-5. CONTINUE TO ANALYSIS ALSO TRANSCRIBES, and this is the one
		   site that does it, so an upload, a drop that reaches accept and a
		   boot restore cannot end up with three answers.

		   BEFORE ANYTHING ELSE IN THIS FUNCTION, because `applyArrival` reads
		   `buildSlotQueue(lines)` for the merge: a poem transcribed after that
		   line has no way to reach the notes, and the singer would read
		   `0 / 5` with their poem sitting in the field.

		   IT FLUSHES RATHER THAN SCHEDULING. A pending quiet pause is 600 ms
		   away and this tick needs the queue, so `flushText` cancels it and
		   runs. Where the text is already transcribed, which after Dann's
		   widening of 2026-09-07 is the usual case, this costs nothing. */
		flushText();
		// A restore is the song's own score coming back from the vault. It is
		// never a new arrival and must never be questioned.
		if (origin === 'restore') {
			applyArrival(ingested, file, origin, false);
			return;
		}
		const eventIds = wordsOf(ingested.result.score).vocalLine.filter((ev) => ev.type !== 'rest').map((ev) => ev.id);
		const present = new Set(eventIds);
		const stored = Object.keys(doc.pairings);
		const orphaned = stored.filter((id) => !present.has(id)).length;

		let incoming = '';
		try {
			incoming = await fingerprintVocalLine(ingested.result.score.vocalLine);
		} catch {
			// No fingerprint means no evidence, and an unprovable suspicion must
			// not stand between a singer and their score.
		}
		if (leftHome()) return;
		const decision = incoming
			? arrivalDecision({
					storedFingerprint: doc.source?.fingerprint,
					incomingFingerprint: incoming,
					orphanCount: orphaned,
				})
			: 'attach';

		// DESIGN §2.6, SECOND BRANCH. From a NEUTRAL state, which is what New
		// song creates, an arriving score is checked against the library before
		// it is attached to anything. A hash may GUIDE; only the singer decides,
		// so the answer is a prompt and never an action, and nothing at all is
		// mutated until they give one. A song that already has a score is not
		// neutral, and that path is `arrivalDecision`'s, untouched.
		if (doc.source === null) {
			const matches = await recognize(library.plural, incoming, doc.id); if (leftHome()) return;
			const match = matches[0];
			if (match) {
				void askToReplace(
					t('recognize.title', language),
					t('recognize.body', language).replace(
						'%s',
						toRows([match], t('songs.untitled', language))[0].label,
					),
					[
						{ label: t('recognize.open', language), run: () => void switchSong(match.id) },
						{ label: t('recognize.here', language), run: () => applyArrival(ingested, file, origin, false) },
					],
				);
				return;
			}
		}

		if (decision === 'ask') {
			pendingArrival = { ingested, file };
			void askToReplace(
				t('replace.title', language),
				t('replace.body', language),
				[
					{
						label: t('replace.replace', language),
						destructive: true,
						run: () => {
							const pending = pendingArrival;
							if (pending) applyArrival(pending.ingested, pending.file, 'upload', true);
						},
					},
					{ label: t('binder.exportFirst', language), run: () => void handleExport(), keepOpen: true },
					{ label: t('replace.keep', language) },
				],
			);
			return;
		}
		applyArrival(ingested, file, origin, false);
	}

	/**
	 * Answer the dialog. Closed FIRST, then acted on, so an act that opens
	 * another dialog is never fighting this one for the modal.
	 */
	function answerWith(answer: Answer): void {
		if (answer.keepOpen) {
			answer.run?.();
			return;
		}
		replaceDialogEl?.close();
		answer.run?.();
	}

	/**
	 * N.134. A score whose words filled the box while the dictionary was still
	 * loading, waiting for the transcription its seat has to read.
	 *
	 * SPENT BY `transcribeText`, once, and only while it still describes the page:
	 * the same score is attached and the box still holds that score's words
	 * verbatim. A song switch, a Clear, or an edit before the dictionary lands
	 * each fails one of those tests and the seat is dropped rather than applied
	 * to a poem it was not made for. Session state, never stored.
	 */
	let scoreSeatWaiting: IngestedScore | null = null;

	/**
	 * N.134. Seat the filled poem from the score's own mapping.
	 *
	 * The clitic seat is re-run after it, which is a no-op on the arrival path
	 * (it has already run). THE WAITING PATH NO LONGER COMES HERE (N.161b): a
	 * singer can place by hand before the dictionary lands, and this re-run
	 * would rewrite that placement. It spends through `seatWaitingScore`.
	 */
	function seatFilledPoem(ingested: IngestedScore): void {
		const parsed = wordsOf(ingested.result.score);
		doc.pairings = rekeySeatsToLines(seatCliticFolds(parsed, seatScoreWords(parsed, doc.pairings, lines).map), lines).map;
	}

	/**
	 * Attach a score to the open song.
	 *
	 * `replaceWholeSong` empties the placements FIRST, so the merge rule below
	 * sees a fresh map and proposes into it: title, score file, and placements
	 * all become the new piece's together, which is the whole point. Without it
	 * this is step 3's behaviour exactly, unchanged.
	 */
	/** A scan homr read, as it arrived: stored as the source with its reading beside it (`attachUploadedSource`). */
	let arrivalScan: { file: File; reading: KeptReading; poem?: string } | null = null;

	async function applyArrival(
		ingested: IngestedScore,
		file: File,
		origin: 'upload' | 'restore',
		replaceWholeSong: boolean,
	): Promise<void> {
		const poem = arrivalScan?.poem; // row 112: the poem printed in the score, which goes to Poem last, once the staves' words have theirs
		if (replaceWholeSong) {
			doc.pairings = {};
			/* N.160 step 3. The seats are cleared, so the seated text restarts
			   at the text any new seat below is made from. */
			doc.seatedText = transcribedText ?? doc.inputText;
		}
		// N.67 step 2. The singer's own bytes go down with the song, in one
		// transaction, so a reload brings the score back. Only a real upload
		// writes: a restore's bytes came from the vault.
		//
		// AWAITED, N.143 half B, 2026-09-16: this used to fire with `void` and
		// run in the background while the rest of this function continued
		// synchronously. `nameIfUnnamed` (below, and inside `handleInput`) reads
		// `doc.source` to propose a name from the file, and a name is
		// built from one source and keeps to it (`followName`). Naming used to
		// run before this promise resolved, so `doc.source` was still null, the
		// file name never got a turn, and a headerless upload was named from the
		// poem's first four words instead. Awaiting here costs one microtask
		// tick of local hashing (`hashBytes`, `fingerprintVocalLine`), no
		// network, so it does not delay the fill a singer would notice; it is
		// the same single call to `attachSource`, not a second save site.
		//
		// CAUGHT, NOT LET FLY: `attachUploadedSource`'s own hashing is already
		// best-effort (its internal `try`/`catch`), but `file.arrayBuffer()`
		// ahead of it is not. Before this change a throw there was an unhandled
		// rejection that never touched the rest of this function, because
		// nothing awaited it. Awaiting it now would otherwise abort the fill and
		// the seat below over a failure that is only the source recording, so it
		// is caught here and the arrival continues without a stored source.
		if (origin === 'upload') {
			try {
				await attachUploadedSource(ingested, file, arrivalPage ?? undefined);
			} catch (err) {
				console.error('[Ilya] score kept, but its source could not be attached:', err);
			}
		}
		// Live-wired (§E.7 slice 1): MarkupPane renders this as paginated
		// notation on the Markup page.
		ingestedScore = ingested;
		// N.55b R3: the first pass runs on accept, and the N.55a courtesy message
		// arrives in the same moment or it has no moment at all. It runs ONLY
		// where the file carried no lyrics, because it counts syllables from the
		// top. Where the score has an underlay, the desk's INFERENCE here was that
		// Ilya must not place at all; RULED BY DANN 2026-09-14 (N.134), that is
		// overturned: a score carrying words seats them on its own notes, from the
		// file's own mapping, below.
		const noLyrics = ingested.result.warnings.some((w) => w.code === 'no-lyrics-found');
		const notice = scanNotice(ingested.result.warnings, ingested.provenance, ingested.result.score.source.origin, ingested.fileName); noLyricsFile = notice?.arg ?? null; noLyricsKey = notice?.key ?? 'upload.banner.noLyrics'; scanBanners.reset();
		// A new score arrives: clear whatever the previous score filled, then
		// fill the blanks from this score's header if it carries one. A score
		// with no header still clears, and that case is the whole point: at E.23,
		// Musorgsky's Sunless 1 rendered under the Schubert's title, composer,
		// and poet, because a header-less score reached no code that touched
		// metadata at all.
		//
		// N.134 MOVED THIS ABOVE THE FILL, and nothing in it changed. Both the
		// header and the fill name an unnamed song (`nameIfUnnamed`), and the
		// first to run wins. Below the fill, a song would be named after the
		// poem's first four words even where the file carries a title and a
		// composer, which is the name design §2.3 ranks first. Nothing in this
		// call reads the placements, so the merge below is unaffected.
		commitMetadataState(
			onScoreIngested(
				{ metadata: doc.metadata, fromScore: doc.fromScoreFields },
				ingested.result.score.workMetadata,
			),
		);
		/* N.134, RULED BY DANN 2026-09-10: a score arriving with words into an
		   EMPTY poem box fills that box. No question and no narration. A singer's
		   own words are never overwritten, so any text at all stops it here, and
		   nothing below fills or seats.

		   BEFORE THE MERGE, because the merge and the seat both read `lines`, and
		   `lines` is empty until the pipeline has run over this text.
		   `handleInput` transcribes in this same tick when the dictionary is
		   ready (a paste's verdict is `now`), so both see this poem's queue.

		   AN UPLOAD, NOT A RESTORE (DESK DEFAULT, 2026-09-14): a restore is the song's own score coming back and "must never be
		   questioned". ONE EXCEPTION, N.204: a scan read again whose words nobody has touched is seated as a new one (`saved-scan-seat.ts`). */
		const again = seatAgain({ text: doc.inputText, poem: doc.publishedPoem, pairings: doc.pairings, marked: doc.lyricsMarked }, ingested.before, ingested.result);
		if (again) doc.pairings = {};
		// Strophic lane B: every written-out verse. A song that holds verse 1's words verbatim, saved before the others came with them, takes them on a new drop.
		const every = wordLineText(wordLine(ingested.result.score)), first = scoreWordsText(collectScoreWords(ingested.result.score, 1));
		const fillText = again ? again.words : origin === 'upload' && !noLyrics && (doc.inputText.trim() === '' || (every !== first && sameWords(doc.inputText, first))) ? every : '';
		if (again) handleInput(again.words);
		else if (fillText !== '') { handleInput(fillText); inputViews.land('lyrics', doc.publishedPoem.trim() === ''); void poemOffer.offer(fillText); /* POEM LIBRARY: a file's or a scan's words are an arrival */ }
		// ROW 109 B: a score with no words onto an empty Lyrics takes the poem's text, and the seat below runs on it.
		else if (lyricsTakesPoem(origin === 'upload' && noLyrics, doc.inputText, doc.publishedPoem, 0)) handleInput(doc.publishedPoem, 'paste');
		// N.67 step 3, design §2.6. THE MERGE RULE, and where N.68 closed: an
		// upload never destroys placements; only the singer does, on purpose,
		// with Start placement over or with the replace dialog above.
		//
		// N.134 LEFT THIS FUNCTION'S SHAPE ALONE. It still decides the one thing
		// it decided: whether the map is fresh. Its `scoreCarriesNoLyrics` branch
		// is still the only caller of `firstPass`; the score's own seat is not
		// folded into it, because that seat needs the parsed score's cells and
		// the clitic seat has to run between the two (see below).
		//
		// N.142, 2026-09-16: TWO LISTS, NOT ONE. `eventIds` (every sung note,
		// rests excluded) still decides ORPHANED: a tie's continuation is a
		// real, present note, so a placement sitting on one must not misreport
		// as belonging to a note the score no longer has. `syllableTargetIds`
		// narrows further, for `firstPass` alone: a tie's continuation may
		// never begin a syllable (`pairings.ts`).
		const rekeyed = rekeyOnArrival(doc.pairings, wordsOf(ingested.result.score).vocalLine, () => file.text()); // row 93, before the merge counts orphans
		doc.pairings = (rekeyed instanceof Promise ? await rekeyed : rekeyed).map;
		const foldOnArrival = shouldFoldOnArrival(doc.pairings), arrived = wordsOf(ingested.result.score);
		const merged = mergeOnUploadObserving(doc.pairings, arrived.vocalLine, buildSlotQueue(lines), noLyrics);
		doc.pairings = withExtenderMelismas(merged.map, withLaterExtenders(ingested.result.warnings, arrived)); // row 181: the print's extender line is a melisma here too
		// N.157: a replacement re-derives its seats (`replace-seat.ts`); a restore or a first upload does not.
		const reseated = origin === 'upload' && !foldOnArrival ? reseatOnReplace(doc.pairings, arrived, lines) : null;
		if (reseated) doc.pairings = reseated.map;
		/* N.111 increment 3, RULED BY DANN 2026-09-04: Ilya seats a vowelless
		   clitic with its host HERE, at ingest, with no proposal and no button.
		   A lone vowelless clitic cannot exist on the page.

		   AFTER THE MERGE, and ONLY WHERE THE MAP HELD NO SYLLABLE BEFORE IT
		   (N.161, `shouldFoldOnArrival`). A first ingest and a whole-song
		   replace still seat. A restore and a re-upload onto placed work do
		   not: the fold reads the score alone, and whenever `isCliticSeated`
		   read a stored seat as unseated it rewrote the run from «в» to the
		   end, up to 60 decided notes, on a plain reload. */
		if (foldOnArrival) doc.pairings = seatCliticFolds(arrived, doc.pairings);
		// Kept, never dropped, and reported as a count.
		orphanedCount = reseated?.orphaned ?? merged.orphaned.length; newlyLost = origin === 'upload' || Boolean(ingested.before); if (origin === 'upload') loupePrint.arrived(); // row 181 step 6: the Loupe opens itself once, on a dropped scan with bars to check
		/* N.134, RULED BY DANN 2026-09-14: the words the box was just filled with
		   are seated on the notes the file engraved them under.
		   ONLY INTO A FRESH MAP, the gate `firstPass` runs behind: a song with
		   placements has decisions on it (a replacement is N.157's, above).
		   AFTER THE CLITIC SEAT, AND THE ORDER IS MEASURED (`score-seat.test.ts`).
		   The fold writes the run from «в» to the end and leaves the last note
		   undecided. Seating first would put the last syllable there, the fold
		   would move it to the note before, and the page would read `ка ка`
		   (Dann, 2026-09-04). Seating second, every slot the fold placed is
		   skipped.
		   WITH THE DICTIONARY STILL LOADING, `lines` is empty, so the seat waits
		   for the transcription (`scoreSeatWaiting`). A replacement in that window
		   re-seats nothing, and `scoreSeatWaiting` does not cover it. */
		if (fillText !== '' && !merged.proposed && Object.keys(merged.map).length === 0) {
			if (transcribedText === fillText && lines.length > 0) { seatFilledPoem(ingested); adoptPoemLines('paste'); }
			else scoreSeatWaiting = ingested;
		}
		if (again) { adoptPoemLines('paste'); handleInput(again.corrected(doc.inputText)); } // the poem's lines, then its corrections
		if (poem) handlePoemPage(poem, fillText === '' ? 'poem' : 'both');
	}

	/* ── N.67 step 5: the binder ────────────────────────────────────── */

	let importInputEl = $state<HTMLInputElement | undefined>(undefined);
	let binderError = $state<string | null>(null);
	/** What an import added. Cleared by the next export or import, never stale. */
	let binderNotice = $state<string | null>(null);

	/* ── N.67 step 6, the sweep: what storage tells the singer ───────── */

	// The last reading of `navigator.storage.estimate()`. Taken at boot and read
	// again the moment a write refuses for quota, because the boot figure is the
	// one thing a full origin is guaranteed to have moved past.
	let storageReading = $state<StorageReading>(opened?.storage ?? { persisted: null });
	// Decided once, at mount. The eviction line counts as said only when REPERTOIRE is open to show it.
	let bootLines = $state<ReturnType<typeof bootNotices>>({ overPage: [], library: [] });
	$effect(() => { if (bootLines.library.length > 0 && sections.has(BAND_IDS.repertoire) && (!isMobile || drawerRaised)) markEvictionNoticeShown(globalStore()); });
	/** A refused save, said over the page (`SaveNotice`) until the singer closes it, and in REPERTOIRE from then until a save lands. */
	const refusedSave = $derived(
		refusedSaveNotices({ saveFailure: doc.saveFailure, profileSaveFailure: profileSave.failure, reading: storageReading }).map((line) => fillNotice(t(line.key, language), line.args)),
	);
	let refusedSaveClosed = $state(false);
	$effect(() => { if (refusedSave.length === 0) { refusedSaveClosed = false; noticeExportError = null; } });
	/** Why the notice's Export made no file. REPERTOIRE's says so under its own button, which may be folded away here. */
	let noticeExportError = $state<string | null>(null);
	const exportFromNotice = async () => { await handleExport(); noticeExportError = binderError; };
	/* Everything said over the page. Another tab's change (N.67 step 1: last write wins, WITH the notice) stood in VOICE, where a closed
	   band hid it. Lost placements speak here once, when the score arrives: VOICE keeps the count, or every opening would say it again. */
	const orphanedLine = $derived(t(orphanedCount === 1 ? 'station.orphanedOne' : 'station.orphaned', language).replace('%s', String(orphanedCount)));
	const overPage = $derived([
		...(refusedSaveClosed ? [] : refusedSave),
		...(noticeExportError ? [noticeExportError] : []),
		...(doc.remoteChange ? [t('storage.otherTab', language)] : []),
		...bootLines.overPage.map((line) => t(line.key, language)),
		...(newlyLost && orphanedCount > 0 ? [orphanedLine] : []),
	]);
	function closeOverPage(): void {
		refusedSaveClosed = refusedSave.length > 0;
		noticeExportError = doc.remoteChange = null;
		newlyLost = false;
		bootLines.overPage = [];
	}
	$effect(() => {
		// A REAL FIGURE OR NONE: the numbers worth showing are from the moment a write refused.
		if (doc.saveFailure !== 'quota-exceeded' && profileSave.failure !== 'quota-exceeded') return;
		void readStorageEstimate().then((reading) => (storageReading = reading));
	});

	/** A date a singer would write, in their own language. */
	function todayInWords(): string {
		return new Date().toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-CA', {
			day: 'numeric',
			month: 'long',
			year: 'numeric',
		});
	}

	/**
	 * Write the binder to the singer's own device.
	 *
	 * A Blob and an anchor, which lands in Downloads or the Files app. **NOT
	 * `navigator.share`**, which would be the sharing affordance design §8
	 * rules out: the binder is addressed to nobody, and the moment it is handed
	 * to another person that act is the person's, not the tool's.
	 *
	 * WHICH SONGS is the only difference between the two export controls, which
	 * is design §5's "a binder of one song and a binder of the whole library are
	 * the same object at different sizes". Everything else, the gathering, the
	 * naming, and the open song coming from the document rather than the vault,
	 * is `exchange.ts`, where a gate can reach it.
	 */
	async function writeBinder(ids: string[], withSettings = false): Promise<void> {
		binderError = null;
		binderNotice = null;
		const result = await exportBinder({
			ids,
			openId: doc.id,
			// Taken live: the document holds edits the vault has not seen, and a
			// rename debounces like everything else.
			openRecord: { ...doc.toRecord(), name: doc.name },
			openReadOnly: doc.readOnly,
			openSource: doc.unsavedSource,
			// THE WHOLE LOAD RESULT. A record that failed validation comes back with
			// its raw stored value beside it, and that is what the binder carries:
			// design §4's salvage path, which is the only way anything ever comes
			// back out of a record Ilya has promised never to write to again.
			load: (id) => library.load(id),
			loadSource: (id) => library.loadSource(id),
			appVersion: ILYA_VERSION,
			build: ILYA_BUILD,
			exportedAt: new Date().toISOString(),
			today: todayInWords(),
			untitled: t('songs.untitled', language),
			settings: withSettings ? collectSettings(deviceStorage()) : undefined,
		});
		if (!result.ok) {
			binderError = t(result.unread === 1 ? 'song.readFailed' : 'binder.err.notMade', language);
			return;
		}
		if (result.unread > 0) binderNotice = t(result.unread === 1 ? 'binder.unreadOne' : 'binder.unreadMany', language).replace('%s', String(result.unread));
		const url = URL.createObjectURL(new Blob([result.bytes as BlobPart], { type: 'application/zip' }));
		const anchor = document.createElement('a');
		anchor.href = url;
		anchor.download = result.fileName;
		anchor.click();
		URL.revokeObjectURL(url);
	}

	const handleExport = (songId: string = doc.id): Promise<void> => writeBinder([songId]);
	/** Every song the list holds, in the order it draws them. */
	const handleExportAll = (): Promise<void> => writeBinder(songRows.map((row) => row.id), true);

	/**
	 * Raise design §5's three answers for one colliding song, and wait.
	 *
	 * PROMISE-SHAPED RATHER THAN CALLBACK-SHAPED, because the songs in a binder
	 * are asked about one at a time and each answer must land before the next is
	 * asked.
	 *
	 * **THE PRESS SETTLES IT, NOT THE CLOSE EVENT.** Measured 2026-08-18: in the
	 * browser this walk ran in, `close()` fires NO `close` event at all, on a
	 * bare `<dialog>` with no framework anywhere near it. An answer that waited
	 * for that event waited forever and the import hung on the first collision.
	 * `answerWith` closes before it runs, so the dialog is already shut when
	 * this resolves and the next `showModal()` is safe.
	 *
	 * Escape settles to Keep mine, because closing without answering changes
	 * nothing: nothing is mutated before the answer. Both `cancel` and `close`
	 * are listened for, and whichever arrives first wins; the rest are no-ops,
	 * because a question can only be answered once.
	 */
	let collisionResolve: ((answer: CollisionAnswer) => void) | null = null;

	function settleCollision(answer: CollisionAnswer): void {
		const resolve = collisionResolve;
		collisionResolve = null;
		resolve?.(answer);
	}

	function askCollision(collision: Collision): Promise<CollisionAnswer> {
		// N.67 step 6, walk finding W1. The title names the song being asked
		// about, so two collisions in a row are two questions rather than one
		// stubborn dialog. The name comes from `exchange.ts`, which knows the
		// placeholder rule for a song that was never named.
		const name = collisionName(collision, t('songs.untitled', language));
		return askThree('collide', name, collision.mine.updatedAt, collision.incoming.record.updatedAt);
	}
	/** Ilya 2027: the same three answers for a voice; its own keys, because French agrees with « voix ». */
	const askVoiceCollision = (c: VoiceCollision): Promise<CollisionAnswer> =>
		askThree('collide.voice', c.mine.name, c.mine.updatedAt, c.incoming.updatedAt);
	function askThree(prefix: string, name: string, mineAt: string, theirsAt: string): Promise<CollisionAnswer> {
		// ISO, YYYY-MM-DD: it reads the same in both languages and cannot be
		// misread as a different day (`placeholderName` sets the precedent).
		const k = (key: string) => t(key === 'both' ? 'collide.both' : `${prefix}.${key}`, language);
		return new Promise((resolve) => {
			collisionResolve = resolve;
			void askToReplace(
				t(`${prefix}.title`, language).replace('%s', name),
				t(`${prefix}.body`, language).replace('%s', mineAt.slice(0, 10)).replace('%s', theirsAt.slice(0, 10)),
				[
					{ label: k('take'), destructive: true, run: () => settleCollision('take') },
					{ label: k('both'), run: () => settleCollision('both') },
					{ label: k('mine'), run: () => settleCollision('mine') },
				],
			).then(() => {
				// A dialog that never opened must not hang the import forever.
				// Nothing was asked, so nothing is taken.
				if (!replaceDialogEl?.open) settleCollision('mine');
			});
		});
	}

	/**
	 * Read a binder in.
	 *
	 * **AN IMPORT ADDS SONGS TO THE LIBRARY. IT NEVER TOUCHES THE SONG YOU ARE
	 * IN** (Dann's ruling, 2026-08-18). The open-song warning that used to stand
	 * here is RETIRED: it existed because there was only ever one song to
	 * destroy, and songs have been plural since `cb7a15a`. The one question left
	 * is the id collision, and a singer who re-imports a binder of the song they
	 * are working in still meets it, because that is an id collision and that is
	 * the one moment the question is worth asking.
	 */
	async function handleImportFile(file: File): Promise<void> {
		binderError = null;
		binderNotice = null;
		const bytes = new Uint8Array(await file.arrayBuffer());
		const read = await readBinder(bytes, new Date().toISOString());
		if (!read.ok) {
			binderError = t(binderFailureKey(read.reason, file.name), language);
			return;
		}
		const outcome = await importBinder({
			songs: read.songs,
			// The ids the vault ACTUALLY holds. `library.load` cannot answer this:
			// an absent id yields an empty record rather than an error, so a check
			// written on it would report "no collision" for every song in the file.
			existing: await listSongsOrNull(library.plural),
			save: (record, source) => announced(record.id, library.save(record, source)),
			// N.67 step 6. A song that could not be read in the origin it left is
			// written back EXACTLY AS THE FILE CARRIES IT, with no stamp and no
			// rebuild, or the round trip would repair what design §4 promised to
			// leave untouched.
			salvage: (raw, id, source) => announced(id, library.salvage(raw, id, source)),
			setAside: async (id) => (await library.plural?.setAside(id)) ?? { ok: false },
			ask: askCollision,
			newId,
			openId: doc.id,
		});
		// Ilya 2027: then the voices, glossary, and IPA preferences, by `backup.ts`'s rules (it adds and never quietly overwrites).
		const kept = await restoreSettings({ settings: read.settings, storage: deviceStorage(), ask: askVoiceCollision, newId: newVoiceId });
		if (outcome.failed || kept.failed) binderError = t('songs.err.write', language);
		const said = [importNoticeKey(outcome), voiceNoticeKey(kept)].flatMap((n) => (n ? [t(n.key, language).replace('%s', String(n.count))] : []));
		binderNotice = said.length > 0 ? said.join(' ') : binderError || outcome.replaced > 0 ? null : t('binder.importedPlain', language);
		if (kept.glossaryAdded > 0) glossary.reload();
		if (kept.voicesChanged) voiceEpoch += 1; // the voice panel reads its store once, so it is remounted on the new one
		if (kept.ipaApplied) restoreIpaPrefs();
		// THE ONLY CASE THAT RELOADS. The live document was replaced underneath,
		// and the document's own guarantee is that it is constructed FROM a
		// record already read, so a reload is the honest way to get that for a
		// record which has just arrived.
		if (outcome.replacedOpen) {
			location.reload();
			return;
		}
		// Every other answer leaves the singer exactly where they were, because
		// an import ADDS. The list is refreshed and the pointer does not move.
		await refreshSongs();
	}

	/* ── N.67 step 4b: the library door ─────────────────────────────── */

	// The library, as the drawer draws it. Read from the vault, refreshed after
	// every act that changes what is in it. The OPEN song's live name is laid
	// over its row below, because a rename debounces like every other write and
	// the singer must see it land immediately.
	let songs = $state<SongSummary[]>([]);
	let libraryError = $state<string | null>(null);
	let switching = false;

	async function refreshSongs(): Promise<void> {
		songs = await listSongs(library.plural);
	}

	const songRows = $derived(
		libraryRows(
			withWaitingNames(songs), doc.summary, t('songs.untitled', language),
			// N.67 step 6: a song that cannot be written to keeps its STORED name in the list, never the live one, which for a damaged
			// record is a name the page invented and can never save.
			doc.readOnly,
		),
	);

	/* N.201 step 4: THE TWO NEW CLOSED LINES. REPERTOIRE: the rows the list draws
	   (`songRows`, the one count the closed line reads; the others are `songs`,
	   the library pointer's `songCount`, `RootPanel`'s `songs.length > 1` and
	   `SongList`'s `canDelete`). ANALYSIS: the chosen word and its IPA as the
	   stack shows it, else the count of VERIFY words on the page, which reads
	   `effectiveLines`, the lines `Paper` draws, so it follows the shown witness
	   and is the same on MELODY. */
	/* Lane 158: the blank, never-stored open song is not counted until it has words (`repertoireCount`). */
	const repertoireStateText = $derived(repertoireStateLine(repertoireCount(songRows.length, songs.some((song) => song.id === doc.id), lyricsHas || poemHas || doc.source != null), language));
	const analysisStateText = $derived(
		analysisStateLine(
			selectedWord,
			selectedWord ? shownIpaAt(effectiveLines, selectedWord.lineIndex, selectedWord.wordIndex, notationPrefs, spotInverts) : null,
			countVerifyWords(effectiveLines),
			language,
		)
	);

	/**
	 * Open another song. CLOSE() THEN OPEN(), never a prop change and never a
	 * reload.
	 *
	 * Measured 2026-08-18 on this Mac in Chromium, before the branch was chosen,
	 * from the score's bytes reaching the ingest path to a stave in the DOM:
	 * about 49 ms for a .musicxml and about 343 ms for a real 143 KB .musx, plus
	 * a vault read under a millisecond. A `location.reload()` measured 97 ms and
	 * 448 ms for the same two files and additionally throws away the tab, the
	 * drawer, the scroll position, and the loaded dictionary. So the reload
	 * branch costs more and buys nothing.
	 *
	 * `close()` flushes the outgoing song's debounce tail and tears its autosave
	 * down BEFORE the next document exists, so two documents never share an
	 * effect and a switch cannot cross-write one song's work into another's.
	 */
	async function switchSong(id: string, leaving: 'saved' | 'deleted' = 'saved'): Promise<void> {
		if (id === doc.id || switching) return;
		switching = true;
		try {
			await doc.flush(); // A song whose last write was refused stays open: its work is nowhere but on this page (N.204 unit m, D6).
			if (doc.saveFailure && leaving === 'saved') { libraryError = t('songs.err.write', language); sections.reveal(BAND_IDS.repertoire); return; }
			libraryError = null; undoHistory.clear(); await doc.close();
			writeActiveSongId(localStorage, id);
			const next = await SongDocument.open(library, id);
			const bytes = await library.loadSource(id);
			// Everything belonging to the OUTGOING song, dropped before the new
			// document lands, so nothing of one song is ever drawn against the
			// other's music.
			resetSessionState();
			ingestedScore = null;
			lines = [];
			/* N.108-5. The outgoing song's transcription is forgotten with its
			   lines, or the incoming song's identical first line would read as
			   already transcribed. A pending pause goes too: it belongs to a
			   field the singer has left. */
			transcribedText = null;
			cancelQuietTimer();
			orphanedCount = 0;
			noLyricsFile = null; scanBanners.reset();
			restoreSource = restoreFrom(bytes);
			doc = next;
			revealUnread();
			await refreshSongs();
			/* A SWITCH IS NOT A BOOT. The singer just chose this song, so Ilya
			   shows it to them rather than making them press Transcribe to see
			   what they left. It also has to run: `slotQueue` comes from
			   `lines`, so without it the placements would come back looking
			   like drift.

			   N.108-5 ROUTES IT THROUGH THE ONE JOIN. This block used to call
			   `runPipeline` and `keepSurvivingGlosses` itself behind its own
			   copy of the "is the dictionary ready" test, which was a second
			   opinion about the same rule and which did nothing at all where
			   the dictionary was still loading. `joinText` answers `wait`
			   there, and the loader effect spends it. */
			joinText('boot');
		} finally {
			switching = false;
		}
	}

	/** A song that could not be read is an empty page, and its row is what says so: open the band the row is in. */
	const unread = (): boolean => !!opened?.libraryClosed || (!!doc.loadFailure && doc.loadFailure !== 'no-storage');
	const revealUnread = (): void => { if (unread()) sections.reveal(BAND_IDS.repertoire); };
	// A visit starts with a phone's CONTROLS lowered, which would hide that row. Raising it writes history, so it waits for the router.
	afterNavigate(({ type }) => { if (type === 'enter' && isMobile && unread()) drawerRaised = true; });

	async function handleNewSong(): Promise<void> {
		// WRITTEN BEFORE IT IS OPENED, so a reload between the two finds a song
		// that is really there.
		const created = await createSong({ library, newId, now: () => new Date().toISOString() });
		if (!created.ok) {
			libraryError = t('songs.err.write', language);
			return;
		}
		libraryError = null;
		/* N.201: New song folds REPERTOIRE and opens INPUT, only after the
		   write succeeded (the error line is inside REPERTOIRE's body). */
		sections.fold(BAND_IDS.repertoire);
		sections.reveal(BAND_IDS.input);
		await refreshSongs();
		await switchSong(created.record.id);
	}

	function handleRenameSong(id: string, name: string): void {
		libraryError = null;
		// THE OPEN SONG IS RENAMED THROUGH ITS DOCUMENT. The document holds the
		// live record and would write its own name back over a rename that went
		// round it, so the rename would appear to work and then undo itself.
		if (id === doc.id) {
			// N.67 step 6: except when this song refuses to be written to at all.
			// Reported rather than swallowed, which is N.27's rule, and the sentence
			// already exists.
			if (doc.readOnly) {
				libraryError = t('songs.err.write', language);
				return;
			}
			Object.assign(doc, chosenName(name));
			return;
		}
		void renameSong(library, id, name).then(async (outcome) => {
			if (!outcome.ok) libraryError = t('songs.err.write', language);
			await refreshSongs();
		});
	}

	function handleDeleteSong(id: string): void {
		const row = songRows.find((candidate) => candidate.id === id);
		if (!row) return;
		void askToReplace(
			t('songs.deleteTitle', language),
			t('songs.deleteBody', language).replace('%s', row.label),
			[
				{ label: t('songs.deleteConfirm', language), destructive: true, run: () => void commitDelete(id) },
				{ label: t('binder.exportFirst', language), run: () => void handleExport(id), keepOpen: true },
				{ label: t('replace.keep', language) },
			],
		);
	}

	/**
	 * Remove a song and its bytes together, or neither (design §2.1).
	 *
	 * SWITCH FIRST when the target is the song you are in. Its document is still
	 * autosaving, and a delete underneath a live document would be undone by that
	 * document's next write. `switchSong` closes it and flushes its tail, so what
	 * is deleted is a settled record and the survivor is already open.
	 */
	async function commitDelete(id: string): Promise<void> {
		if (id === doc.id) {
			const survivor = songRows.find((row) => row.id !== id);
			if (!survivor) {
				libraryError = t('songs.err.write', language);
				return;
			}
			await switchSong(survivor.id, 'deleted');
		}
		const outcome = await deleteSong(library.plural, id);
		libraryError = outcome.ok ? null : t('songs.err.write', language);
		if (outcome.ok) await forgetArrivals(id);
		await refreshSongs();
	}

	const songLibrary = $derived({
		songs: songRows,
		activeId: doc.id,
		// Six localStorage keys have no room for a second song and are not being
		// given one, so on the legacy driver New song and Delete do not render.
		plural: library.plural !== undefined, closed: !!opened?.libraryClosed,
		notes: bootLines.library.map((line) => t(line.key, language)),
		error: libraryError ?? (refusedSaveClosed && refusedSave.length > 0 ? refusedSave.join(' ') : null),
		// N.67 step 6. The two sentences a row may have to say about itself,
		// looked up here because the list holds no dictionary: `SongList.svelte`
		// draws, and every string it draws is handed to it.
		unreadable: t('song.unreadable', language),
		newerIlya: t('song.newerIlya', language),
		/* N.201: a pick folds REPERTOIRE, the song already open included, so
		   the fold sits here and not in `switchSong` (which returns early for
		   that song and is also Delete's and `recognize.open`'s). */
		onopen: (id: string) => {
			sections.fold(BAND_IDS.repertoire);
			void switchSong(id);
		},
		onnew: () => void handleNewSong(),
		onrename: handleRenameSong,
		ondelete: handleDeleteSong,
	});

	/* ── N.67 step 2: the source survives ──────────────────────────── */

	// The stored score, handed to the uploader so it can re-ingest it once at
	// boot. Read from the load result, not from the document: the document
	// carries the score's provenance, never its bytes.
	/**
	 * What the uploader needs to bring a stored score back.
	 *
	 * The stored page's clef and key answers are no longer handed on: they were
	 * the old page reader's (retired 2026-10-27), so the function takes no
	 * `page`; `SongSource.page` still holds them for older songs.
	 */
	function restoreFrom(source: SourceBytes | null) {
		if (!source) return null;
		return {
			fileName: source.fileName,
			bytes: source.bytes,
			reading: source.reading ?? null,
		};
	}

	// N.67 step 4b: STATE, because a switch hands the uploader a different
	// song's bytes. The uploader is keyed on `doc.id`, so it remounts and its
	// own restore runs, which is the same path a reload takes and no other.
	let restoreSource = $state(restoreFrom(opened?.source ?? null));

	/**
	 * N.108 increment 2. THE UPLOADER INSTANCE, so the one intake can hand it a
	 * file. It is null with the Markup and Insights wall up, and the call site chains on that.
	 *
	 * `$state`, AND THE COMPILER ASKS FOR IT. `svelte-check` raises
	 * `non_reactive_update` on a plain `let` that a `bind:this` writes, and it
	 * is describing a real consequence rather than a style: the uploader is
	 * inside `{#key doc.id}`, so a song switch unmounts and remounts it and this
	 * binding has to be able to say so. `RootPanel`'s own file input carries the
	 * same note for the same reason.
	 */
	let uploaderEl = $state<ScoreUploader | null>(null);

	/* N.115's `transcribeActs` IS REMOVED, 2026-09-16 (N.145), along with the
	   Transcribe and fit pill it filled: with no button there is nothing
	   left to fill or leave a ghost. `uploaderEl` itself stays, still bound
	   to `ScoreUploader` and still read by `onfile` below for `take()`. */

	/**
	 * Keep the singer's own file, byte for byte.
	 *
	 * Two hashes, doing two different jobs (design §2.3, §2.4): `contentHash`
	 * names these exact bytes and can never go stale, and `fingerprint` answers
	 * "have I met this music before" for the recognition prompt step 4 builds.
	 * Neither is identity; the song id is.
	 */
	async function attachUploadedSource(
		ingested: IngestedScore,
		file: File,
		page?: PageProvenance,
	): Promise<void> {
		// N.59 step 7: on the reader route `file` is already the GREYSCALE INK,
		// so these bytes are the ones the retention ruling keeps and the ones a
		// re-read reproduces exactly. The picture the singer supplied is recorded
		// by name and hash inside `page` rather than kept twice.
		const scan = arrivalScan;
		arrivalScan = null; if (scan?.reading.bands) loupePrint.dropped(doc.id, scan.file, scan.reading.bands);
		if (scan) file = scan.file;
		const bytes = await file.arrayBuffer();
		// THE HASHES ARE BEST EFFORT; THE BYTES ARE NOT. `crypto.subtle` is
		// absent outside a secure context, and losing it must cost recognition
		// (a step 4 convenience) and never the singer's file. An empty hash is
		// honestly empty and recomputable at any time from the stored bytes.
		let contentHash = '';
		let fingerprint = '';
		try {
			[contentHash, fingerprint] = await Promise.all([
				hashBytes(bytes),
				fingerprintVocalLine(ingested.result.score.vocalLine),
			]);
		} catch (err) {
			console.error('[Ilya] score kept, but it could not be hashed:', err);
		}
		const importedAt = new Date().toISOString();
		doc.attachSource(
			{ songId: doc.id, fileName: file.name, bytes, byteLength: bytes.byteLength, contentHash, importedAt, ...(scan && { reading: scan.reading }) },
			{
				fileName: file.name,
				byteLength: bytes.byteLength,
				importedAt,
				contentHash,
				fingerprint,
				page: page ?? null,
			},
		);
	}
	function handleLanguageChange(lang: Language) {
		const doSwap = () => {
			language = lang;
			try {
				localStorage.setItem('ilya:language', lang);
			} catch {
				// localStorage unavailable
			}
			// Re-run pipeline to update glosses in the new language
			if (hasResults && doc.inputText.trim().length > 0) {
				runPipeline();
			}
		};
		// If there's content visible, use breath cycle; otherwise swap immediately
		if (hasResults) {
			triggerViewBreathCycle(doSwap);
		} else {
			doSwap();
		}
	}
	function handleMetadataChange(meta: SongMetadata) {
		// A "from score" tag fades on the field's first edit (Kimi's Q1
		// refinement, 2026-07-13). The callers below set the tags AFTER
		// calling this, so their own writes do not clear them.
		const kept = dropTagsForEdits(doc.metadata, meta, doc.fromScoreFields);
		if (kept !== doc.fromScoreFields) setFromScoreFields(kept);
		doc.metadata = meta;
		nameIfUnnamed();
	}

	/**
	 * Design §2.3 layer 3, called where the singer's material arrives: the
	 * metadata, whether typed or filled from a score header, and the poem.
	 *
	 * Not at creation, because a song made a moment ago has nothing to be named
	 * after. A name Ilya gave follows the words as they are typed; a name the
	 * singer chose is theirs. `followName` holds the rule.
	 */
	function nameIfUnnamed(): void {
		// N.67 step 6. Naming is a WRITE, and a record that could not be read is
		// never written to. Without this the page invents a name for a damaged
		// song on the singer's first keystroke and nothing can ever store it.
		if (doc.readOnly) return;
		const named = followName({ ...doc.toRecord(), source: doc.source }, songs); // walk 5: the live source; toRecord's is the last save's, null on a new song
		if (named) Object.assign(doc, { name: named.name, namedBy: named });
	}

	// ── §A.6 metadata provenance ──
	// The transitions live in $lib/metadata-provenance, where vitest can
	// reach them; the document holds the state and the library persists it.
	// Kimi's rulings, 2026-07-13, on filling blanks and fading a tag on a
	// hand edit; Dann's ruling, 2026-08-04, on what a second score does to
	// the first score's identity.
	//
	// The tags are persisted beside the values, in the same record now, so
	// the provenance can no longer come back without its values or the values
	// without their provenance.
	function setFromScoreFields(next: ReadonlySet<MetadataField>) {
		doc.fromScoreFields = next;
	}

	function commitMetadataState(next: MetadataState) {
		handleMetadataChange(next.metadata);
		setFromScoreFields(next.fromScore);
	}

	// Kimi's Q2 safety net: restore the header's fields verbatim (fields
	// the header does not carry are left untouched).
	function handleRevertToScoreHeader() {
		const wm = ingestedScore?.result.score.workMetadata;
		if (!wm) return;
		commitMetadataState(revertToScoreHeader({ metadata: doc.metadata, fromScore: doc.fromScoreFields }, wm));
	}

	// Q4 provenance line (Kimi's §A.28 ruling, 2026-07-13): an arranger
	// detected in the score header surfaces as a small line beneath the
	// Metadata block — never a drawer field — and is omitted entirely when
	// absent. The format label names where it was detected; in practice
	// only MusicXML-parsed scores can carry one (MNX defines no work
	// metadata anywhere, v38 §A.27).
	const PROVENANCE_FORMAT_LABELS: Record<IngestedScore['provenance']['format'], string> = {
		musicxml: 'MusicXML',
		mnx: 'MNX'
	};
	let arrangerProvenance = $derived.by(() => {
		const s = ingestedScore;
		const name = s?.result.score.workMetadata?.arranger;
		if (!s || !name) return null;
		return `${t('meta.arrAbbr', language)} ${name} · ${t('meta.detectedFrom', language)} ${PROVENANCE_FORMAT_LABELS[s.provenance.format]}`;
	});
	/* THE PULL'S PRESS, AND THE SWIPE'S. N.108 increment 1a: it writes nothing.
	   `ilya:drawerCollapsed` is retired with the collapsed state it stored, so
	   this is the one place in the app that had a save site and lost it. */
	function handlePullToggle() {
		drawerRaised = !drawerRaised;
	}
	function handleTabChange(tab: TabId, fromHistory = false) {
		if (!fromHistory) writeTab({ destination, tab: activeTab }, surfaceFor(tab).destination);
		const oldIndex = TAB_ORDER.indexOf(activeTab);
		const newIndex = TAB_ORDER.indexOf(tab);
		// Compute direction: moving right in tab order → content enters from right
		const direction = newIndex > oldIndex ? 'tab-enter-from-right' : 'tab-enter-from-left';
		/* The desk head hands back a wire id, because it draws four names.
		   `surfaceFor` is what turns it into the two values, and it is the
		   same function the stored-tab migration uses, so an id chosen by
		   hand and an id read out of localStorage cannot disagree. */
		({ destination, studioDocument } = surfaceFor(tab));
		tabTransitionClass = direction;
		try {
			localStorage.setItem('ilya:activeTab', tab);
		} catch {
			// localStorage unavailable
		}
		// Clear animation class after it completes (175ms + buffer)
		setTimeout(() => {
			tabTransitionClass = '';
		}, 200);
	}

	/* ── Heading navigation from Drawer TOC ────────────────── */

	function handleHeadingNavigate(id: string) {
		activeHeadingId = id;
		writeHeading(destination, id);
		scrollToAnchor(id);
	}

	/* ── Lazy reading content: readiness signal ──────────── */

	let readingContentEpoch = $state(0);

	function handleReadingContentReady() {
		readingContentEpoch++;
		handleHashNavigation();
	}

	/* ── N.40: mirror the language state onto <html lang> ────
	   app.html:2 hardcodes lang="en" and nothing ever wrote the
	   attribute afterwards, so a screen reader announced every French
	   string with English pronunciation rules. It also governs
	   hyphenation and quote rendering.

	   This tracks `language` itself rather than its three writers (the
	   initialiser, handleLanguageChange, and the onMount restore), so
	   no path can miss it.

	   RESIDUAL, stated rather than hidden: the served document is
	   lang="en" until hydration, because the language is restored from
	   localStorage on the client and the server cannot know it. */
	$effect(() => {
		document.documentElement.lang = language;
	});

	$effect(() => { if (readingArrival.id) activeHeadingId = readingArrival.id; }); // a screen opened by a link or Back
	/* ── IntersectionObserver for scroll-based active heading ─ */

	$effect(() => {
		void readingContentEpoch; // re-run when lazy reading content mounts
		if (destination === 'studio' || !mainContentEl) return;

		// Collect all heading elements with ids inside main-content
		const headings = mainContentEl.querySelectorAll('[id^="learn-"], [id^="guide-"]');
		if (headings.length === 0) return;

		const observer = new IntersectionObserver(
			(entries) => {
				// Find the topmost intersecting heading
				const visible = entries
					.filter(e => e.isIntersecting)
					.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
				if (visible.length > 0) {
					activeHeadingId = visible[0].target.id;
				}
			},
			{
				root: mainContentEl,
				rootMargin: '-25% 0px -60% 0px',
				threshold: 0,
			}
		);

		headings.forEach(h => observer.observe(h));
		return () => observer.disconnect();
	});

	/* ── Handle URL hash on page load ──────────────────────── */

	function handleHashNavigation() {
		// An anchor renamed by N.174 D.3 is read as its new id, and the address shows the new one.
		const saved = window.location.hash.slice(1), hash = currentGuideAnchor(saved);
		if (hash !== saved) history.replaceState(null, '', `#${hash}`);
		if (hash) { activeHeadingId = hash; scrollToAnchor(hash); }
	}
	onMount(() => {
		// N.67 step 6. Step 1's storage console line is GONE, not moved: it said
		// it was there because "the storage COPY is step 6's work", and this is
		// step 6. What it logged is now drawn, in both languages.
		bootLines = bootNotices(
			{
				loadFailure: doc.loadFailure,
				persisted: opened?.storage.persisted ?? null,
				// A prerender pass has no vault and nothing to have lost.
				pointer: opened?.pointer ?? { stored: false, found: true, songCount: 0 },
			},
			globalStore(),
		);
		// N.67 step 4b. The library, read once at boot and refreshed after every
		// act that changes it. Not awaited into the boot path: a slow list must
		// not hold up the song the singer is already looking at.
		void refreshSongs();
		// Restore persisted state.
		//
		// N.67 step 0: the six per-song keys are NOT read here any more. The
		// document read them before this component rendered, which is why the
		// pairings guard flag could be deleted rather than moved. What is left
		// in this block is the device preferences, which are not a song and do
		// not move (design §2.2).
		/* MOBILE DETECTION, AND IT RUNS FIRST NOW. N.108 increment 1 moved it
		   above the restores from below the dictionary load, because the open
		   set's migration keeps one station on a phone and has to be told
		   which display it is on. Nothing about the three measures changed;
		   only when they are first taken.

		   `sections.exclusive` IS SET ON THE SAME LINE AS `isMobile` AND IN
		   THE SAME PLACE, which is the point: the drawer's one-station-at-a-
		   time rule and the layout rule are the same rule, and this function is
		   its one owner. Ruled 2026-09-02.

		   N.108 INCREMENT 1a MOVED THE THRESHOLD AND NOT THE MEANING. It was
		   `window.innerWidth < 768`, a round number with no relation to
		   anything this app draws. It is `isDeskLayout` now (`layout.ts`),
		   which is the arithmetic Dann's ruling states: the width at which the
		   520 px drawer and a whole 816 px sheet stop both fitting. That is
		   1400, and below it "the layout is the phone's", which is why this
		   one assignment moves the drawer, the sheet's fit, the desk's padding
		   and the one-station rule together. */
		function checkMobile() {
			isMobile = !isDeskLayout(window.innerWidth);
			sections.exclusive = isMobile;
			isPhone = Math.min(window.innerWidth, window.innerHeight) < 768;
			phonePortrait = window.innerHeight >= window.innerWidth;
		}
		checkMobile();
		try {
			language = firstLanguage(localStorage.getItem('ilya:language'), navigator.languages); // lane 148 fix 7: a French browser opens in French; never saved
			firstSuccess = pastFirstSuccess(localStorage.getItem(FIRST_SUCCESS_KEY), opened?.pointer.songCount ?? 0);
			readingView.restore(localStorage); // lane 158
			restoreIpaPrefs();
			/* `ilya:drawerCollapsed` is retired (N.108 increment 1a): not read, and not cleared from the singer's device. */
			/* N.73 S3 ship two, THE STORED-TAB MIGRATION. Every stored value is
			   named in `restoreSurface`, including the two that mean Studio and
			   the ones that mean nothing, so a value this build does not know
			   lands somewhere on purpose rather than by falling through a
			   four-way string comparison. E.27 §3.4. */
			({ destination, studioDocument } = restoreSurface(localStorage.getItem('ilya:activeTab')));
			/* N.65 ship B, §B.4. THE OPEN SET PERSISTS PER DEVICE, under
			   `ilya:openStations`. An unrecognised or corrupt stored value
			   falls back to the first-run default and does not throw, which
			   is the pattern `restoreSurface` above established for
			   `ilya:activeTab`. NOTATION is never in the stored array, so a
			   reload always returns it to its ruled collapsed default.

			   N.108 INCREMENT 1: THIS CALL IS ALSO THE MIGRATION, and it is
			   the only site that writes `ilya:openStations` at boot. It maps
			   ship B's five ids onto the three-group drawer, drops what has no
			   successor, keeps one station on a phone, and writes back only
			   when something changed. `sections.svelte.ts` holds the whole of
			   that decision; nothing about it is here, because a decision in a
			   `.svelte` file is a decision no vitest in this repository can
			   reach.

			   `isMobile` IS ALREADY SET, which is why `checkMobile` moved
			   above this block. The phone keeps one open station, so the
			   migration has to know which display it landed on, and reading
			   the width a second time here would put a second opinion about
			   the layout rule in the tree. */
			sections.restore(localStorage.getItem(OPEN_STATIONS_KEY), isMobile);
			/* N.201 ARRIVAL: a desk opens REPERTOIRE at two or more songs, so the
			   singer sees the files once; fewer, and the stored set stands (a
			   first run opens INPUT alone). A phone never does. `songs` is
			   empty here (`refreshSongs` is not awaited), so the count is the
			   pointer's, read at open. */
			if (repertoireOpensOnArrival(isMobile, opened?.pointer.songCount ?? 0)) sections.open([BAND_IDS.repertoire]);
		} catch {
			// localStorage unavailable
		}
		revealUnread();
		/* N.108-5 (Dann 2026-09-07): at boot, text in the field is transcribed once the dictionary is ready. `loadDictionary` is not awaited, so this
		   usually returns `wait` and the effect on `loaderState` spends it; a dictionary already in IndexedDB can be ready inside this tick. */
		joinText('boot');
		loadDictionary({
			onStateChange(state) {
				loaderState = state;
			}
		});
		window.addEventListener('resize', checkMobile);
		const detachHistory = attachAppHistory({ destination: () => destination, drawerRaised: () => drawerRaised, lowerDrawer: () => { drawerEntry = false; drawerRaised = false; }, showTab: (tab) => handleTabChange(tab, true) });
		// The phone's drawer default is declared (`drawerRaised = false`), not restored. N.108 increment 1a.
		handleHashNavigation();
		return () => {
			window.removeEventListener('resize', checkMobile);
			detachHistory();
			/* N.108-5. A pending quiet pause does not outlive the page. */
			cancelQuietTimer();
		};
	});
</script>

<!-- N.92. The correction keys, bound at the window because the score is
     injected SVG with nothing to hang a handler on, the same reason
     MarkupPane delegates its click. The handler stands down entirely
     unless a note is selected, and inside any text field, so nothing else in
     the app loses a key it already had. -->
<!-- N.92 mobile slice 2. THREE LIVE GESTURES AND NO COLLISION, per the ruled
     tap grammar: a tap chooses, the browser's own pinch reads, and a swipe
     down dismisses. Double tap and drag are unassigned, and press-and-hold
     stays reserved, because the platform trains it for text selection and for
     context menus and neither belongs here.

     Bound at the window for the reason the correction keys already are: the
     score is injected SVG with nothing to hang a handler on. Each of the three
     stands down entirely off a phone. -->
<svelte:window
	on:keydown={handleCorrectionKey}
	on:click={handlePageTap}
	on:pointerdown={(e) => swipe.down(e)}
	on:pointerup={(e) => swipe.up(e)}
	on:pointercancel={(e) => swipe.cancel(e)}
/>

<!-- N.73 portrait C, ruling 4: THE INTERSTITIAL IS RETIRED. The gate that
     stood here ("Ilya is designed for desktop / Continue anyway") met every
     phone visit and is Fable's audit finding F5. A portrait visit now arrives
     at the fitted page. Nothing replaced it: no residue, no toast, no
     one-time note, because Dann has never ruled where a residue goes. -->
<div class="screen-only">
	<!-- N.115 increment 3, RULED BY DANN 2026-09-10 late: "I hate where they are
	     placed." UNDO AND REDO LEAVE THIS BAR for the right end of the SCORE
	     MARKUP band header, and the bar keeps the sigil and the language
	     toggle. `drawerWidth` goes with them: N.114b added it only so the pair
	     could stand flush with the drawer's edge. The stack, `pushUndo`, the
	     two handlers and the Cmd-Z pair are untouched; only the place changed,
	     and `Drawer` below is given the same two labels and the same two
	     handlers. -->
	<HeaderBar {language} {activeTab} onlanguagechange={handleLanguageChange} covered={isMobile && drawerRaised} />
	<!-- The first-visit welcome sheet (cloud-lane-57): portaled to <body>, stands over everything, never prints. Its flag is `ilya:welcomeSeen`. -->
	<WelcomeSheet {language} onlanguagechange={handleLanguageChange} />
<!-- N.67 step 4a. A NATIVE <dialog>, Dann's ruling 2026-08-16: bits-ui's
     AlertDialog measured +18.7 KB gzipped for this one thing, against about
     8 KB budgeted for the whole of N.67, and showModal() gives the modality,
     the focus trap, Escape, and the backdrop for nothing.

     THE SAFE ANSWER IS LAST IN THE DOM, which is both where Tab reaches it
     last and where it is drawn rightmost, which is where macOS puts the default
     and where a tired hand goes (Dann's ruling 2026-08-16, after he met this
     dialog at half past four in the morning). It is focused programmatically on
     open, so keyboard and mouse both land on it. This comment said `row-reverse`
     until N.67 step 5: the CSS reversal was removed when DOM order was made the
     visual order, and the actions row below has said so since. Escape resolves
     to the safe answer, because closing without answering changes nothing:
     nothing is mutated before the answer. -->
<!-- N.67 step 5. ONE hidden input serves both tabs' Import controls.
     `accept` is dropped on mobile for N.70's reason exactly: iOS matches by
     registered type and knows nothing of `.ilya`, so it would grey out every
     binder a singer owns, which would make the AirDrop half of the walk
     impossible.

     N.108 INCREMENT 1a: THE TEST IS `isPhone`, NOT `isMobile`, AND THE
     BEHAVIOUR IS UNCHANGED BY THE SWAP. `isMobile` used to mean "narrower than
     768" and now means "the layout is the phone's", which is true on a 1366
     laptop; leaving this on it would have dropped the filter on a desktop file
     picker, which is the opposite of what N.70 ruled ("filtered list on
     desktop, no accept at all on mobile", walked by Dann on his own iPhone).
     `isPhone` is the smallest-side test and it is true on exactly the devices
     N.70 was walked on. Increment 2 replaces it with a coarse-pointer test,
     which the build brief already names. -->
<input
	type="file"
	accept={isPhone ? undefined : '.ilya'}
	bind:this={importInputEl}
	class="binder-input" tabindex="-1" aria-hidden="true"
	onchange={(e) => {
		const input = e.currentTarget;
		const file = input.files?.[0];
		input.value = '';
		if (file) void handleImportFile(file);
	}}
/>

<dialog
	class="replace-dialog"
	bind:this={replaceDialogEl}
	oncancel={() => settleCollision('mine')}
	onclose={() => {
		// GUARDED ON THE DIALOG BEING SHUT. One collision's close event can arrive
		// after the next collision's dialog has already opened, and unguarded it
		// would blank the question now on screen and answer it for the singer.
		if (replaceDialogEl?.open) return;
		pendingArrival = null;
		pendingConfirm = null;
		settleCollision('mine');
	}}
	aria-labelledby="replace-title"
>
	{#if pendingConfirm}
		<h2 id="replace-title"><IlyaName text={pendingConfirm.title} /></h2>
		<p><IlyaName text={pendingConfirm.body} /></p>
		<!-- DOM ORDER IS THE VISUAL ORDER. It used to be reversed in CSS, which
		     told a screen reader one order and showed a sighted singer another.
		     Keep is last, so it is rightmost where a tired hand goes, and it is
		     focused programmatically on open. -->
		<div class="replace-actions">
			{#each pendingConfirm.answers.slice(0, -1) as answer (answer.label)}
				<button
					type="button"
					class:replace-destructive={answer.destructive}
					onclick={() => answerWith(answer)}
				>
					{answer.label}
				</button>
			{/each}
			{#if safeAnswer}
				<button type="button" bind:this={keepButtonEl} onclick={() => answerWith(safeAnswer)}>
					{safeAnswer.label}
				</button>
			{/if}
		</div>
	{/if}
</dialog>

<InstallPrompt {language} ready={firstSuccess} phone={isPhone && phonePortrait} busy={isMobile && drawerRaised} />
</div>
<!-- ONE PAINTED DESK, UNDER THE DRAWER AND THE PAPER BOTH (N.108 increment
     1a). It carries the tab class now, which `.main-content` below used to
     carry alone, and the four per-destination surrounds moved up here with it.

     WHY IT MOVED. Dann ruled the slab away on 2026-09-02 so the three groups
     float on the desk; that only works if the desk runs under them. Increment
     1 had the drawer paint its own copy of the surround, and the copy showed
     the wrong desk under the Score markup document, which is what he saw. Two
     boxes agreeing by hand is the defect; one box cannot disagree with itself. -->
<div class="app-content tab-{activeTab} {viewBreathClass}">
	<Drawer
		width={drawerWidth}
		raised={drawerRaised}
		{isMobile}
		{language}
		{destination}
		{activeTab}
		{activeHeadingId}
		takeoverActive={calibrating}
		onexittakeover={exitCalibration}
		{sections}
		repertoireState={repertoireStateText}
		pieceState={pieceStateText}
		pieceFromScore={doc.fromScoreFields.has('title')}
		inputState={inputStateText}
		analysisState={analysisStateText}
		analysisOpenState={verifyCountLine(countVerifyWords(effectiveLines), language)}
		scoreState={scoreStateText}
		ontogglepull={handlePullToggle}
		{revealRequest}
		{revealTarget}
		gesturesBlocked={loupeOpen}
		ontabchange={handleTabChange}
		onheadingnavigate={handleHeadingNavigate}
	>
			<!-- METADATA'S BODY (N.108 increment 1). It was `pieceAnchor`, the
			     drawer's pinned top region; there is no pinned region now and
			     no station row either. The Piece band carries the affordance,
			     `Drawer.svelte` draws it, and this is what it opens. The props
			     are unchanged except the two the header owned. -->
			{#snippet metadataBody()}
				<MetadataFields
					metadata={doc.metadata}
					{language}
					onchange={handleMetadataChange}
					fromScore={doc.fromScoreFields}
					onrevert={ingestedScore?.result.score.workMetadata ? handleRevertToScoreHeader : undefined}
				/>
				{#if arrangerProvenance}
					<!-- Q4 provenance line (Kimi §A.28): beneath the Metadata block,
					     never a drawer field, omitted when absent. Clamped to one
					     line (Dann's ruling, 2026-07-13, on the Gretchen IMSLP-blob
					     evidence): verbatim, never parsed, but the drawer stays
					     quiet; title carries the full string on hover. Its rule
					     travels with it, N.73 S3, for the same reason it travelled
					     into RootPanel at N.73 S2: Svelte scopes a rule to the
					     component that authors the markup. -->
					<p class="markup-provenance" title={arrangerProvenance}>{arrangerProvenance}</p>
				{/if}
			{/snippet}
			<!-- THE CALIBRATION TAKEOVER (N.73 S3 ship one). The wizard MOVED
			     here from the old shane panel; not one line of it is rewritten. Its
			     props are the ones it already had, in the order it already had
			     them. -->
			{#snippet voiceTakeover()}
				{#if INCLUDE_MARKUP_INSIGHTS}
					<div class="takeover-panel">
					<!-- N.114b item 8: `scoreRenders` and `bind:collapsed` are gone
					     with the wizard's collapse. The takeover is the ritual's own
					     surface, so a score rendering on the page behind it has
					     nothing to ask of it. -->
					{#key voiceEpoch}<CalibrationWizard
						{language}
						takeoverVisible={calibrating}
						openRequest={calibrationRequest}
						onComplete={exitCalibration}
						onSeamChange={(s) => (voiceSeam = s)}
						onLeave={() => { exitCalibration(); const run = afterLeave; afterLeave = null; run?.(); }}
						onActiveProfileChange={(f, name, characteristics, updatedAt, intake, voiceType) => {
							voiceFormants = f;
							voiceName = name;
							voiceCharacteristics = characteristics;
							voiceUpdatedAt = updatedAt;
							voiceIntake = intake;
							voiceTypeChoice = voiceType;
						}}
						onOpenLearnNote={() => {
							// The sung-[o] glyph's deep link: Learn tab, then the
							// note's anchor. handleHeadingNavigate already retries
							// while the lazy Learn content mounts. The takeover is
							// left first, because Learn is a different destination
							// and a takeover held open behind it would be waiting
							// on a drawer the singer is no longer in.
							exitCalibration();
							handleTabChange('learn');
							handleHeadingNavigate('learn-u3-note-o');
						}}
					/>{/key}
					</div>
				{/if}
			{/snippet}
			<!-- ═══ REPERTOIRE'S BODY (N.201): the song list, then Export and
			     import. It was the Piece group's contents; REPERTOIRE is the
			     first band now. -->
			{#snippet repertoireGroup()}
				<RootPanel
					{language}
					onexport={() => void handleExport()}
					onimport={() => importInputEl?.click()}
					onexportall={() => void handleExportAll()} notices={[binderError, binderNotice].filter((n) => n !== null)}
					holdsMore={voiceName !== undefined || glossary.size > 0}
					{songLibrary}
					{sections}
				/>
			{/snippet}
			<!-- ═══ THE INPUT GROUP (N.108-5). RULED BY DANN 2026-09-07: the
			     intake becomes its own group band between Piece and Text,
			     named INPUT, painted sage like Text, and it "holds the whole
			     intake frame (field, receipts, Choose a file, the drop hint,
			     the button) and nothing else."

			     THE WIRING IS THE SAME WIRING. Every prop below was on
			     `RootPanel` an hour ago and is passed here unchanged, and the
			     `sourceScore` snippet came across verbatim with its comments.
			     Nothing about what the intake does changed; only which band it
			     stands under. -->
			{#snippet inputGroup()}
				<IntakePanel
					inputText={shownPoem}
					songId={doc.id}
					poemText={doc.publishedPoem}
					onpoemedit={handlePoemEdit}
					onclearpoem={() => { doc.publishedPoem = ''; poemOffer.onClear(); }}
					poemDerived={derivedPoem !== ''}
					{loaderState}
					{transcribeError}
					{language}
					oninput={handlePoemInput}
					onflush={flushText}
					onclear={handleClear}
					{wordCount}
					lineCount={poemLineCount}
					{hasResults}
					isMobile={isPhone}
					score={ingestedScore ? { fileName: ingestedScore.fileName } : null}
					poemFromScore={poemFromScore || derivedPoem !== ''}
					onfile={(file) => void uploaderEl?.take(file)}
					onclearscore={handleClearScore}
					keyRuler={INCLUDE_MARKUP_INSIGHTS ? keyRuler : undefined}
				>
					{#snippet sourceScore()}
						{#if INCLUDE_MARKUP_INSIGHTS}
							<!-- The drop surface sits directly beneath the textarea it
							     twins: N.73 S2 made text intake and score intake one
							     Source region. The EngravingControls panel is removed
							     and the stave target is fixed (Dann's ruling,
							     2026-07-15; Kimi Q1 and Q2). -->
							<!-- N.67 step 4b. KEYED ON THE OPEN SONG. A switch replaces
							     the document, and this makes the uploader replace itself
							     with it, so the new song's stored score comes back
							     through the uploader's OWN restore: the same path a
							     reload takes, and no second one. -->
							<!-- N.108 increment 1a. `isMobile={isPhone}`, and the prop
							     name is the uploader's, not this file's. It feeds
							     `acceptList`, which is N.70's ruling and not a layout
							     question; see the binder input above for the whole
							     reason. -->
							<!-- N.108 increment 2. `bind:this`, because the one intake
							     hands files IN: `RootPanel`'s field takes the drop and
							     the pick and calls `take()` on this instance, which
							     sniffs and routes. `isMobile` left, because the picker
							     N.70 governs left with it.

							     THE BINDING IS OPTIONAL-CHAINED AT ITS ONE CALL SITE,
							     which is not defensive tidying: this component is
							     behind `INCLUDE_MARKUP_INSIGHTS`, so with the wall up there is
							     no instance to call and the field's file handlers do
							     nothing, which is what a walled-off score path should
							     do. -->
							{#key doc.id}
								<ScoreUploader
									bind:this={uploaderEl}
									{language}
									restore={restoreSource}
									oningested={(ingested, file, origin, page, scan) => {
										void handleArrival(ingested, file, origin, page, scan);
										if (origin === 'upload') { succeeded(); stepAside(); } // lane 148 fixes 1 and 3: a read that succeeded
									}}
									onreading={(reading) => restoreSource && doc.keepReading(storedWithReading(doc.id, restoreSource, doc.source, reading), reading)}
									onpoem={(text) => handlePoemPage(text)}
									{loaderState}
									{loupeOpen}
									songId={doc.id}
								/>
							{/key}
							{#if readerNoticeKey(ingestedScore?.result.score.source.origin) && !scanBanners.isDismissed('upload.banner.reader', '')}<ScanBanner noticeKey="upload.banner.reader" arg="" {language} onbar={() => {}} ondismiss={() => scanBanners.dismiss('upload.banner.reader', '')} />{/if}{#if otherLinesKey(ingestedScore?.result.warnings) && !scanBanners.isDismissed('upload.banner.otherLines', '')}<ScanBanner noticeKey="upload.banner.otherLines" arg="" {language} onbar={() => {}} ondismiss={() => scanBanners.dismiss('upload.banner.otherLines', '')} />{/if}{#if noLyricsFile}
								<!-- N.55a's courtesy message (Dann, E.47). It lives in the
								     DRAWER and not on the page because it names the FILE, and
								     a file name dates a printed study sheet to an export
								     rather than to a song. Unstyled on purpose for the first
								     walk. -->
								{#if !scanBanners.isDismissed(noLyricsKey, noLyricsFile)}<ScanBanner noticeKey={noLyricsKey} arg={noLyricsFile} {language} onbar={(bar) => loupePrint.goto(bar)} ondismiss={() => scanBanners.dismiss(noLyricsKey, noLyricsFile!)} />{/if}
							{/if}
						{/if}
					{/snippet}
					<!-- N.147, RULED BY DANN 2026-09-17: THE SYLLABLE LINE LEFT
					     THIS DRAWER ENTIRELY, collapsed row and all. N.114
					     (2026-09-07, 2026-09-09) had put it here, under the
					     poem field; his reason for taking it out again is
					     that two copies of the syllabified text confuse the
					     singer, and moving between drawer and loupe to place
					     syllables is inconvenient, worst on a phone. It lives
					     in the loupe now (`LoupeSyllables.svelte`, rendered by
					     `Loupe.svelte`), beside the notes it places onto. -->
				</IntakePanel>
			{/snippet}
			<!-- ═══ ANALYSIS'S BODY (N.201): the chosen word's Inspector, then
			     NOTATION. It moved out of `inputGroup` verbatim. -->
			{#snippet analysisGroup()}
				<AnalysisStation {loaderState} {language} {showInspector}>
				{#snippet consoleContent()}
					{#if selectedWord}
						{@const wordKey = `${selectedWord.lineIndex}-${selectedWord.wordIndex}`}
						{@const wordYoToggles = (() => {
							const prefix = `${wordKey}-`;
							const m = new Map<number, import('$lib/types').YoToggle>();
							for (const [k, v] of marks.yo) {
								if (k.startsWith(prefix)) {
									const ci = parseInt(k.substring(prefix.length), 10);
									if (!isNaN(ci)) m.set(ci, v);
								}
							}
							return m;
						})()}
						<InspectorPanel
							word={selectedWord}
							{language}
							{notationPrefs}
							openSyllabification={doc.openSyllabification}
							{showStressDiacritics}
							syllableOverride={marks.syllables.get(wordKey) ?? null}
							spotReconstituted={spotInverts.has(wordKey)}
							rhymeSetAside={marks.rhyme.has(wordKey)}
							onrhymetoggle={handleRhymeToggle}
							promotedFromClitic={marks.stress.get(wordKey)?.promotedFromClitic ?? false}
							yoCharToggles={wordYoToggles}
							onspotrecontoggle={handleSpotReconToggle}
							onstressassign={handleStressAssign}
							onstressrevert={() => handleStressAssign(null)}
							onyochartoggle={handleYoCharToggle}
							onsyllableoverride={(override) => handleSyllableOverride(selectedWord!.lineIndex, selectedWord!.wordIndex, override)}
							onsyllableoverrideclear={() => handleSyllableOverride(selectedWord!.lineIndex, selectedWord!.wordIndex, null)}
							onreset={handleReset}
							onreading={handleReading} glossEdit={shownEdits.get(wordKey)}
							gloss={shownGlosses.get(wordKey)} {glossary} offerScope={`${doc.id}|${wordKey}`} song={pieceStateText}
							onglossoverride={handleGlossOverride}
						/>
					{/if}
				{/snippet}
				</AnalysisStation>
				<!-- NOTATION (item N.7), at ANALYSIS's foot (Dann, 2026-12-02 20:09): the
				     analysis stands under the header, and NOTATION opens downward and never
				     displaces the Inspector. A station, closed on arrival and never stored
				     open; sage unconditionally (N.73 S3 ship two). -->
				<NotationFields
					{notationPrefs}
					{showStressDiacritics}
					openSyllabification={doc.openSyllabification}
					{language}
					accent="var(--sage)"
					onnotationchange={handleNotationChange}
					onstressdiacriticschange={handleStressDiacriticsChange}
					onopensyllabificationchange={handleOpenSyllabificationChange}
					expanded={sections.has(STATION_IDS.notation)}
					onexpandedchange={() => sections.toggle(STATION_IDS.notation)}
					changed={notationStateText}
				/>
			{/snippet}
			<!-- ═══ THE VOICE GROUP (N.108 increment 1, renamed N.150 from Score
			     markup; Corrections left it at N.149). It was `shanePanel`, a column of score
			     work with the voice pinned below it in its own anchor.

			     UNDERLAY IS GONE FROM THIS GROUP, N.114, RULED BY DANN
			     2026-09-07: the queue and the SABB moved under the poem field,
			     inside the Input band, where the text they belonged to was.
			     The station is deleted rather than emptied, and `underlay` is
			     out of `STATION_IDS` with it, so nothing here can be stored
			     open. N.147, 2026-09-17, MOVED THE QUEUE AGAIN, out of the
			     drawer entirely and into the loupe (`LoupeSyllables.svelte`);
			     the Input band now keeps the source text only.

			     The lyric VERBS never moved: they are in Corrections with the
			     note they act on, because they render only when a paired note
			     is selected, and their label and their placed-syllable counter
			     stay with them. That is where N.65 ship B put the count and
			     N.114 leaves it there.

			     THE NOTICES SIT WHERE THEY SAT, between Corrections and the
			     voice, in the order they had. Where a notice belongs in a
			     three-group map is not ruled, and this ship does not decide it.

			     CORRECTIONS KEEPS TODAY'S GATE: it is drawn only when a score
			     has been read, which is what the score capability's own wall
			     already did. -->
			{#snippet scoreGroup()}
				{#if INCLUDE_MARKUP_INSIGHTS}
					<!-- CORRECTIONS ARE NOT IN THE DRAWER. N.149, RULED BY DANN
					     2026-09-20 12:07: "it was always the plan to migrate
					     Corrections from the Drawer to the Loup surface. Remove
					     it." The loupe's Corrections panel (`loupeCorrections`,
					     below) is the one surface, so the drawer's mount, its
					     station, and `corrections` in `STATION_IDS` are gone.
					     The corrected-count sentence went with them, RULED BY
					     DANN 2026-09-20 12:09: deleted, not relocated.
					     THIS BAND IS VOICE (N.150) and holds only the Voice
					     station, so the station's own header retired below and
					     the band carries the name once. -->
					<!-- ── VOICE. N.108: the anchor line is inside a station now,
					     and the station is the last one in Score markup. It was
					     the drawer's pinned BOTTOM region, one line with its own
					     lavender rule; the group's band carries that hue one step
					     down, so the rule of 2026-08-19 survives in the band and
					     no lavender is lost.

					     THE VOICE STATION ITSELF DOES NOT RETRACT (N.114a, Dann 2026-09-09:
					     it has nothing to collapse for), so it has no header and no id; the
					     band carries the name. The wizard is the drawer's one takeover,
					     rendered from the `voiceTakeover` snippet above, not here.

					     THE PANE AT REST (N.203 lane 60) replaces the anchor: the voice, its
					     three rows (the voice type and, from lane 61, the two stations), its
					     sentence, then its doors (`VoicePane.svelte`).
					     "Recorded" is `usableReadingCount`; the wizard's opening phase uses a
					     wider test, on purpose. -->
					<div class="station">
						<div class="station-body">
							<VoicePane {language} seam={voiceSeam} voiceType={voiceTypeChoice} usable={usableReadingCount(voiceFormants)} core={stableCore(voiceFormants)}
								hasStoredReading={hasAnyReadings(voiceFormants)} restWorkedOut={finishEarlyState(voiceFormants, voiceTypeChoice?.voiceType).kind === 'work-out'} synthetic={SYNTHETIC_VOWELS.filter((v) => !isSung(voiceFormants[v]))} onopen={openVoice} {sections} characteristics={voiceCharacteristics} intake={voiceIntake} />
						</div>
					</div>
					<!-- ── THE NOTICES. Unstyled on purpose, as they have always
					     been, and in the order they had among themselves.

					     THEY ARE LAST IN THE GROUP, which is where they were:
					     they sat at the foot of `.shane-panel`, and the voice
					     that followed them was a PINNED anchor outside that
					     panel, so "after the panel" and "last in the scroll" were
					     the same place. The voice is a station in this group now,
					     so keeping them physically before it would move them up.
					     They keep the position they had.

					     THE ALTERNATIVE WAS MEASURED AND REJECTED: before Voice,
					     a first-run storage notice with no score read lands
					     directly under the SCORE MARKUP band, where a station
					     name belongs, and reads as the group's first entry. Seen
					     at 430 x 932 on the built site.

					     They are not stations, so they carry the group's inset
					     themselves rather than borrowing the station box's;
					     `.group-notices` is that inset and the 6px column
					     `.shane-panel` used to give them, and nothing else.

					     `binderError` and `binderNotice` LEFT THIS BLOCK (lane 201):
					     they answer Export and Import, which are in REPERTOIRE, and
					     while VOICE was closed an import seemed to do nothing. They
					     stand under those buttons now (`RootPanel.svelte`). -->
					<div class="group-notices">
					{#if ingestedScore}
						<!-- N.97. A correction whose event id no longer resolves after a
						     re-read did not land, and a correction that fails to land must
						     never fail silently. The DRAWER says so and the paper carries no
						     mark, which is E.47's strike applied here. Kept verbatim from the
						     palette this re-cut replaces. -->
						{#if orphanCount > 0}
							<p>
								{t('notation.orphans', language).replace('%s', String(orphanCount))}
							</p>
						{/if}
					{/if}
					{#if orphanedCount > 0}
						<!-- N.67 step 3. Reported, not acted on: the placements are
						     KEPT and this only says how many have no note to sit on in
						     the score just uploaded. Twins the drift surface in
						     restraint, and unstyled on purpose like its neighbours. -->
						<p>
							<IlyaName text={orphanedLine} />
						</p>
					{/if}
					<!-- START PLACEMENT OVER LEFT THIS BLOCK, N.114b item 3, RULED BY
					     DANN 2026-09-10, for `IntakePanel`'s syllable row, beside the
					     count it reset. N.147, 2026-09-17, DELETED THAT ROW WITH THE
					     REST OF THE DRAWER'S SYLLABLE LINE, and named no new home for
					     the pill. N.179 (2026-10-02) RETIRED `handleStartPlacementOver`:
					     Clear placements and Place from here, a row under the loupe's
					     tray (`LoupePlacementRow.svelte`), cover it. Whole-piece Clear,
					     then Place from here on the first note. -->
					</div>
				{/if}
			{/snippet}
	</Drawer>
	<main
		class="main-content tab-{activeTab} {tabTransitionClass}"
		class:reading-mode={isReadingMode}
		class:loupe-up={loupeOpen}
		bind:this={mainContentEl}
		tabindex="0"
		inert={isMobile && drawerRaised}
	><!-- Lane 178 (VoiceOver walk, 2026-12-21): the raised drawer covers the whole paper, so the paper leaves the tab order while it is covered; a keyboard went on into controls it could not see. -->
		<!-- THE DESK HEAD (N.73 S1 §2.2). One line across the top of the desk,
		     above the sheet, on every display. It is the cure for audit finding
		     F4: with the tab bar living inside the drawer, closing the drawer
		     took every destination with it. -->
		<DeskHead {activeTab} {language} ontabchange={handleTabChange} />
		{#if destination === 'studio' && studioDocument === 'text'}
			<!-- ONE Paper, rendered from one snippet in both branches. Two call
			     sites for the same component drift, and a drifted prop list here
			     would mean the phone and the desk stopped showing the same
			     document. -->
			{#snippet transcriptionPaper()}
				{#if witnessDiffer}<TextSourceLine {language} witness={shown} />{/if}
				<Paper lines={effectiveLines} witness={shown} {notationPrefs} {language} metadata={doc.metadata} pageSize={paperSize.current} {isMobile} {showStressDiacritics} spotReconstitution={spotInverts} glossOverrides={shownGlosses} {mutedWords} onwordclick={handleWordClick} selectedKey={selectedWordKey} emptyNotice={emptyTextNotice(shownText, loaderState)} onopeninput={openInput} />
			{/snippet}
			{#if isMobile}
				<!-- N.73 portrait C. The stage holds both views. The one that is
				     not showing goes off-stage rather than to display:none,
				     because TitleHeader measures itself with bind:offsetHeight
				     and a display:none element measures 0, which would
				     re-paginate the document on every tap. -->
				<div class="portrait-stage">
					<div class="stage-page" class:offstage={portraitView === 'aid'} inert={portraitView === 'aid'}>
						{#if effectiveLines.length > 0}
							<!-- ONE labelled action, ABOVE the page and never on it (lane 158): a singer who reopens on the page sees the way back. -->
							<button class="portrait-action" type="button" onclick={() => chooseView('aid')}>{t('aid.label', language)}<span class="portrait-action-chevron" aria-hidden="true">&rsaquo;</span></button>
						{/if}
						{@render transcriptionPaper()}
					</div>
					{#if effectiveLines.length > 0}
						<div class="stage-aid" class:offstage={portraitView === 'page'} inert={portraitView === 'page'}>
							<ReadingAid
								lines={effectiveLines}
								{notationPrefs}
								{language}
								{showStressDiacritics}
								spotReconstitution={spotInverts}
								glossOverrides={shownGlosses}
								onreturn={() => chooseView('page')}
								phone={isPhone && phonePortrait}
								onwordclick={handleWordClick} selectedKey={selectedWordKey}
							/>
						</div>
					{/if}
				</div>
			{:else}
				{@render transcriptionPaper()}
			{/if}
		{:else if destination === 'studio' && studioDocument === 'insights'}
			<!-- N.127 INSIGHTS, increment 1. Studio's third document, read-only.
			     It reads what the marked score reads (the corrected score, the
			     singer's pairings and transcription, the active voice), so the
			     findings it names are the marks that page draws. -->
			<InsightsPane
				{isMobile} pageSize={paperSize.current}
				formants={voiceFormants}
				characteristics={voiceCharacteristics}
				intake={voiceIntake}
				voiceName={voiceName}
				voiceUpdatedAt={voiceUpdatedAt}
				voiceType={voiceTypeChoice}
				{language}
				ingested={correctedScore}
				scoreTitle={doc.metadata.title} composer={doc.metadata.composer} poet={doc.metadata.poet}
				transcribedLines={lines}
				pairings={shownPairings}
				{drawnUnderlay}
				openSyllabification={doc.openSyllabification}
				onaddrange={() => openStation('describe', 'range')}
				links={{ shares: voiceSeam?.voices.length ? () => openStation('insights') : undefined, record: () => openVoice('record'), recordKey: recordDoorKey(usableReadingCount(voiceFormants)), input: openInput, voice: openVoiceBand }}
				{keyRuler}
				octaveReading={doc.octaveReading}
				ontoggleoctave={clefUi.toggle}
				tempoChoice={doc.tempo}
				ontempo={tempoUi.openControl}
			/>
		{:else if destination === 'studio'}
			<!-- The Voice Profile envelope (handover v30 §C.1, page furniture
			     per Dann's review ruling): the interim main pane, a fixed
			     letter page with the Paper system's header and footer. The
			     wizard in the drawer publishes the active voice's readings
			     and name into the state above. -->
			<!-- N.10 (Dann, 7 August): Markup consumes Transcription's output.
			     `lines` is passed RAW, not `effectiveLines` — the Markup resolver
			     applies its own open syllabification, so the display view would
			     be sliced twice. Lane 180: the card over it names the next step for a score with no words (`WordlessHint`). -->{#if noLyricsFile && !scanBanners.isDismissed(noLyricsKey, noLyricsFile) && (noLyricsKey.startsWith('upload.banner.wordsPartlyRead') || noLyricsKey.startsWith('upload.banner.page') || (doc.inputText.trim() === '' && doc.publishedPoem.trim() === ''))}<WordlessHint {language} noticeKey={noLyricsKey} arg={noLyricsFile} onpoem={() => { inputViews.show('poem'); openInput(); }} onbar={(bar) => loupePrint.goto(bar)} ondismiss={() => scanBanners.dismiss(noLyricsKey, noLyricsFile!)} />{/if}
			<MarkupPane
				{isMobile} pageSize={paperSize.current}
				transcribedLines={lines}
				pairings={shownPairings}
				{drawnUnderlay}
				{blankUnderlay}
				onnotepick={handleNotePick}
				selectedEventId={versePlace.pageId(selectedEventId)}
				formants={voiceFormants}
				voiceName={voiceName}
				characteristics={voiceCharacteristics}
				{language}
				ingested={correctedScore}
				scoreTitle={doc.metadata.title} composer={doc.metadata.composer} poet={doc.metadata.poet} voiceType={voiceTypeChoice?.voiceType} voiceTypeChoice={voiceTypeChoice}
				{engraving}
				{notationPrefs}
				openSyllabification={doc.openSyllabification}
				{showStressDiacritics}
				onpagesdrawn={handlePagesDrawn}
				{keyRuler}
				octaveReading={doc.octaveReading}
				ontoggleoctave={clefUi.toggle}
				tempoChoice={doc.tempo} links={{ input: openInput, voice: openVoiceBand }}
			/>
		{:else}
			<ReadingPaper {language}>
				{#snippet content()}
					<ReadingDocument which={destination === 'learn' ? 'learn' : 'guide'} {language} onready={handleReadingContentReady} />
				{/snippet}
			</ReadingPaper>
		{/if}
		<TempoControl {language} />
		<!-- PRINT, UNDER THE SHEET AND FLUSH WITH ITS LEFT EDGE. N.65, and it
		     is Dann's amended ruling of 2026-08-21 rather than his first one.
		     He first asked for it beside the pair: "I want it to float next to
		     the Transcribe / Score Markup selector." Then he walked the desk
		     head on a phone and found no room: "On mobile it looks like there
		     is not enough room to insert a print button where i suggested.
		     what if we add it under the WYSIWYG flush left? Visually it can
		     parallel the Transcription button above the WYSIWYG." He was given
		     four placements with a critique of each and chose this one KNOWING
		     IT LOSES THE DESK HEAD'S STICKINESS.

		     STUDIO ONLY, RULED BY DANN THE SAME DAY, reversing his own "always
		     live on all four" of the night before: "we will simply not offer a
		     Print button for the Learn or Guide sections." A singer can still
		     print those pages from the browser's own menu; Ilya does not
		     invite it. `destination === 'studio'` is the whole test, so it
		     covers the transcription and the marked score and nothing else.

		     ALWAYS LIVE WHERE IT APPEARS. No disabled state and no greying,
		     which is why `printDisabled` left with it.

		     CONTRACT §6's "do not put a control on the paper" GOVERNS THE
		     SHEET. Below the sheet is the desk, which is where the desk head
		     already stands. -->
		{#if destination === 'studio'}
			<div class="sheet-print">
				<button class="sheet-print-btn" type="button" onclick={() => window.print()}>
					{t('input.print', language)}
				</button>
			</div>
		{/if}
	</main>
</div>
<!-- N.92 mobile slice 2. THE LOUPE AND THE DOCK, siblings of the drawer and
     of the desk, outside `.app-content` because they answer to the viewport
     rather than to the desk's flow. The drawer's E.36 §1.4 anchors are
     untouched: this is a second surface, not the drawer re-anchored.

     THEY ARRIVE AS ONE MOTION AND LEAVE AS ONE, a single 180 ms fade on both,
     which is what teaches the singer they are one object on the first raise
     rather than on the first dismissal. -->
{#snippet loupeCorrections()}
	<CorrectionSurface
			open={loupeOpen}
			{language}
			readout={readoutLine}
			{selectedBase}
			{selectedDotted}
			shiftDisabled={dockShiftDisabled}
			ondismiss={dismissLoupe}
			onwalk={handleMove}
			onbase={handleDurationCell}
			ondot={handleDotCell}
			onstep={handleStep}
			onoctave={handleOctave}
			onsemitone={handleSemitone}
			onaccidental={handleAccidental}
			ondelete={handleDeleteNote}
			onshift={handleDockShift}
			onmelisma={handleMelisma}
			{selectedMelisma}
			{melismaDisabled}
			{inGap}
			{armedBase}
			armedDots={armedDots > 0}
			arrivalName={gapAnchorName}
			{selectedIsRest}
			{selectedTied}
			{tieAvailable}
			onrest={handleRest}
			ontie={handleTie}
			onrestore={handleRestoreNote}
			grace={verbs.graceCells}
			marks={verbs.markCells}
			{restoreAvailable}
			placed={placedSlotCount}
			total={slotQueue.length}
			tupletOpen={tuplet.open}
			tupletDef={tuplet.def}
			tupletFits={tuplet.fits}
			onopentuplet={tuplet.openRow}
			onclosetuplet={tuplet.close}
			ontupletdef={tuplet.apply}
			{onhold}
		/>
{/snippet}
{#if loupeAvailable && loupeOpen && cursor}
	<Loupe
		open={loupeOpen}
		measureLabel={loupePlace > 1 && heldMeasureLabel ? t('markup.verseTag', language).replace('%m', heldMeasureLabel).replace('%v', String(loupePlace)) : heldMeasureLabel}
		noteLine={loupeNoteLine}
		measureIndex={heldMeasureIndex}
		ownIds={held.ids}
		nextIds={held.nextIds}
		{selectedEventId} {gapAfter}
		revision={pageRevision}
		bundle={verseBundle}
		{language}
		fill={heldFill}
		meter={heldMeter}
		onpick={handleLoupePick}
		positions={held.positions}
		onpickgap={handleLoupePickGap}
		dockInset={loupeInset}
		{isPhone}
		slots={slotsOfPlace(shownSlots, shownPairings, loupePlace)}
		pairings={pairingsOfPlace(shownPairings, loupePlace, new Set(eventIds))}
		onplace={placeSyllableOnSelected}
		placement={placementControls}
		syllablesOpen={loupePanel.open}
		ontogglesyllables={loupePanel.toggle}
		mode={loupePanel.mode}
		onmode={loupePanel.choose}
		{undoLabel}
		{redoLabel}
		onundo={handleUndo}
		onredo={handleRedo}
		onclose={dismissLoupe}
		corrections={loupeCorrections}
	/>
{/if}
<SaveNotice notices={overPage} {language} onexport={refusedSave.length > 0 && !refusedSaveClosed ? () => void exportFromNotice() : undefined} onclose={closeOverPage} />
<!-- Not while a save is refused: Refresh reloads the page, and the work is nowhere else. -->
{#if updated.current && !updateDismissed && !calibrating && refusedSave.length === 0}
	<div class="update-toast screen-only" role="status">
		<span class="update-toast-text"><IlyaName text={t(updateOffline ? 'update.offline' : 'update.notice', language)} /></span>
		<!-- N.54: location.reload() alone lands the singer back on the OLD build.
		     static/sw.js serves the app shell stale-while-revalidate, so a plain
		     reload returns the cached document and only then fetches the new one.
		     `refreshToNewVersion` (`$lib/update-check`) drops the caches that worker
		     owns, but only after a probe of the host succeeds; offline it keeps them
		     and the notice says so. The notice does not rise over the calibration takeover. -->
		<button class="update-toast-action" onclick={async () => (updateOffline = (await refreshToNewVersion()) === 'offline')}>{t('update.action', language)}</button
		>
		<button class="update-toast-dismiss" aria-label={t('update.dismiss', language)} onclick={() => (updateDismissed = true)}>×</button>
	</div>
{/if}

<style>
	/* ── `.shane-panel` IS GONE (N.108 increment 1) ──────────
	   It was the Fit drawer's column, then the score work's column inside the
	   one Studio drawer: 1rem sides, a 6px gap, and a 40px foot. All three are
	   the Score markup GROUP's now, and the group is `Drawer.svelte`'s. The
	   wrapper had to go rather than be restyled, because a box between the
	   group and its stations puts the band's adjacency rule out of reach and
	   the stations would lose their boundaries.

	   ITS LAVENDER FOCUS RING SURVIVED THE MOVE. That rule was Dann's
	   2026-07-13 arrangement, so a score field's focus ring mirrors the sage one
	   in purple; it is declared on `.group-score` in `Drawer.svelte` now,
	   which is the same set of surfaces under a name that describes them.

	   `.group-notices` below is what is left of the column: the inset and the
	   6px, for the notices, which are not stations and have no station box. */
	/* NO PADDING, AND `:empty` CANNOT BE USED TO GIVE IT ANY. Svelte renders
	   each `{#if}` as a comment node, so this box is never `:empty` even when
	   it draws nothing, and a `:not(:empty)` rule spent 12px on every drawer
	   that has no notices. MEASURED at 1366 x 768 before it was removed.
	   Nothing needs the padding: the gap between the last notice and the
	   station below it is that station's own header padding, above its
	   hairline. */
	.group-notices {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 0 1rem;
	}

	/* N.73 S3 ship one. The takeover's own column, so the ritual keeps the
	   drawer's left edge. The wizard drops its own outer padding in favour of
	   this.

	   THE PADDING MOVED OUT AT N.108 INCREMENT 3, and this is the second half
	   of one change rather than a loss. `.takeover-body` in `Drawer.svelte`
	   now spends the prototype's `4px 18px 16px`, which is the 18 px inset
	   every station in the new dress takes; the `12px 1rem 40px` here was the
	   old takeover's own copy of the same idea, and two boxes both padding
	   would have set the ritual in from the frame twice. The column stays,
	   because the 6 px gap between the wizard's parts is its own. */
	.takeover-panel {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.takeover-panel :global(:focus-visible) {
		outline-color: var(--rose-jewel);
	}

	/* The Q4 provenance line: tertiary, one quiet line beneath the Metadata
	   block, sharing the drawer's content edges. Clamped to a single line with
	   an ellipsis (Dann's ruling, 2026-07-13): real headers carry IMSLP credit
	   blobs and URLs; the text stays verbatim (no parsing of publisher habits)
	   but never wraps. It came back here at N.73 S3 with the metadata block,
	   for the reason it left at S2: Svelte scopes a rule to the component that
	   authors the markup, so the rule travels or the line loses its style
	   silently. */
	.markup-provenance {
		margin: 0;
		font-family: var(--font-ui, var(--font-sans));
		font-size: var(--text-2);
		color: var(--ink-tertiary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* N.67 step 5. The import input is never seen: both Import controls click
	   it. Not `display: none`, which some browsers refuse to activate. */
	.binder-input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		pointer-events: none;
	}
	/* N.67 step 4a. The replace dialog. Unstyled beyond what modality needs,
	   matching the drawer's register rather than inventing a look. The
	   ::backdrop is the browser's own, dimmed a little. */
	.replace-dialog {
		/* The reset in `app.css` sets margin to 0 on every element, which overrides
		   the user-agent's `dialog { margin: auto }` and drops a modal at the
		   viewport's top-left corner. Measured on the deploy: (0, 0), 512 wide,
		   `:modal` true. Restoring the centring the browser already intended. */
		margin: auto;
		max-width: 32rem;
		padding: 1.25rem 1.5rem;
		border: 1px solid var(--stone-600, #57534e);
		border-radius: var(--float-radius);
		background: var(--paper-cream, #f5f0e6);
		color: var(--ink-primary, #1a1612);
		font-family: var(--font-sans);
	}
	.replace-dialog::backdrop {
		background: rgb(0 0 0 / 0.45);
	}
	.replace-dialog h2 {
		margin: 0 0 0.5rem;
		font-size: var(--text-3);
		font-weight: 600;
	}
	.replace-dialog p {
		margin: 0 0 1rem;
		font-size: var(--text-2);
		line-height: 1.5;
	}
	.replace-actions {
		display: flex;
		/* No `row-reverse` any more: the DOM order IS this order, so nothing a
		   singer sees disagrees with what a screen reader is told. */
		justify-content: flex-end;
		gap: 0.5rem;
	}
	/* PILL ENDS, N.108 increment 4. Ruled by Dann 2026-09-03 from the
	   calibration ritual's own two buttons (`CalibrationWizard.svelte`'s
	   `.wizard-primary` and `.wizard-secondary`, `border-radius: 999px`):
	   "The buttons shown here can form the template. Can we make other
	   buttons share its rounded ends?" Only the corners move; the fill, the
	   border, the type and the padding are untouched.

	   The confirm panel's answers. `.replace-destructive` sets colour only and
	   inherits the ends. */
	.replace-actions button {
		padding: 0.5rem 0.75rem;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		color: var(--ink-secondary);
		background: var(--control-surface);
		border: 1px solid var(--stone-600, #57534e);
		border-radius: 999px;
		cursor: pointer;
	}
	/* The destructive one is not the pretty one, and it is not the loud one
	   either: no border, no fill, just the word in the colour of the warning.
	   It has to be findable, not inviting. */
	.replace-actions .replace-destructive {
		color: #7f1d1d;
		background: transparent;
		border-color: transparent;
		font-weight: 500;
	}
	/* N.67 step 3. Sits inline rather than full width: it is the destructive
	   control on this panel and should not be the loudest thing on it. It was
	   twinned on .shane-print-btn, which N.73 S2 deleted; the values are the
	   same ones RootPanel's .action-btn carries. */
	/* `.start-over` IS GONE, N.114b item 3, with the pill it drew. The verb is
	   a `.receipt-btn` on the syllable line's own row now (`IntakePanel`), so
	   the pill ends N.108 increment 4 gave it are not its shape any more.
	   Deleted rather than left, because `svelte-check` counts an unused
	   selector as a warning and gate 3's baseline is 7. */

	/* ── Glyph Table (LEARN Section 1) ─────────────────── */

	:global(.gt-table) {
		border-collapse: collapse;
		width: max-content;
		table-layout: fixed;
	}

	:global(.gt-table thead) {
		position: sticky;
		top: 0;
		z-index: 10;
	}

	:global(.gt-table thead th) {
		background: #f5f7f3;
		border-bottom: 2px solid #3c3a36;
		border-right: 1px solid #c8c8c3;
		padding: 6px 2px;
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-1);
		font-weight: 600;
		text-align: center;
		vertical-align: bottom;
		line-height: 1.3;
		color: #3c3a36;
		min-width: 72px; /* ITALIQUE at 11 px; a phone scrolls the table */
		max-width: 72px;
		width: 72px;
		white-space: normal;
		word-wrap: break-word;
		overflow-wrap: break-word;
	}

	:global(.gt-table thead th:last-child) { border-right: none; }

	:global(.gt-num-h) { min-width: 30px !important; width: 30px !important; }
	:global(.gt-label-h) { min-width: 56px !important; width: 56px !important; }

	:global(.gt-col-sub) {
		font-weight: 400;
		font-size: var(--text-1);
		color: #8a8780;
		white-space: normal;
	}

	:global(.gt-cursive-h) {
		border-bottom-color: var(--sage) !important;
		border-bottom-width: 3px !important;
	}

	:global(.gt-table tbody tr) { border-bottom: 1px solid #c8c8c3; }
	:global(.gt-table tbody tr:nth-child(even) td) { background: #fcfdfc; }
	:global(.gt-table tbody tr:last-child) { border-bottom: none; }

	:global(.gt-table td) {
		border-right: 1px solid #c8c8c3;
		text-align: center;
		vertical-align: middle;
		height: 48px;
		min-width: 72px;
		max-width: 72px;
		width: 72px;
		aspect-ratio: 1;
		padding: 0;
	}

	:global(.gt-table td:last-child) { border-right: none; }

	:global(.gt-num) {
		min-width: 30px !important;
		width: 30px !important;
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-1);
		color: #aaa8a0;
	}

	:global(.gt-label) {
		min-width: 56px !important;
		width: 56px !important;
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
		text-align: right !important;
		padding-right: 8px !important;
		white-space: nowrap;
		overflow: hidden;
	}

	:global(.gt-cell) {
		font-size: var(--text-5);
		line-height: 1;
	}

	:global(.gt-serif) { font-family: 'Noto Serif', 'DejaVu Serif', serif; font-style: normal; }
	:global(.gt-sans) { font-family: 'Noto Sans', 'DejaVu Sans', sans-serif; font-style: normal; }
	:global(.gt-serif-it) { font-family: 'Noto Serif', 'DejaVu Serif', serif; font-style: italic; }
	:global(.gt-sans-obl) { font-family: 'Noto Sans', 'DejaVu Sans', sans-serif; font-style: italic; }

	:global(.gt-cursive) {
		background: #ebeee8 !important;
		color: var(--sage-ink);
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-style: normal;
		font-size: var(--text-1) !important;
		letter-spacing: 0.03em;
	}

	/* The drawn cursive letters (Reading/CursiveGlyph.svelte): one height for every letter, so the baseline is shared along the row.
	   Global, because a scoped selector does not reach {@html} content and would count as unused. Widest at 40 px is capital Ж, 47.2 px, inside the 48 px cell. */
	:global(.gt-cursive svg) { display: block; height: 40px; width: auto; margin: 0 auto; }

	:global(.gt-null) {
		font-size: var(--text-4) !important;
		font-weight: 700;
		letter-spacing: 0.12em;
		line-height: 48px;
		color: var(--ochre-ink);
	}

	:global(.gt-hi) {
		background: var(--rose-desk) !important;
		box-shadow: inset 0 0 0 1.5px var(--rose);
	}

	:global(.gt-obsolete td) { background: #f8f6f0 !important; }
	:global(.gt-obsolete .gt-label),
	:global(.gt-obsolete .gt-num) { color: #96918a !important; }

	:global(.gt-divider td) {
		background: #fff !important; /* white: the glyph table is a plate with its own near-whites */
		border-bottom: 2px solid #a0a09b !important;
		padding: 0.5rem 8px !important;
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-1) !important;
		color: #a0a09b;
		letter-spacing: 0.04em;
		height: auto !important;
		text-align: left !important;
	}
	/* THE DESK IS PAINTED HERE (N.108 increment 1a). It was
	   `var(--drawer-bg)`, a fill nobody saw, because `.main-content` painted
	   the desk over all of it and the drawer painted itself over the rest.
	   Now the drawer paints nothing, so this is the desk, and the four
	   per-destination rules below are its. */
	.app-content {
		display: flex;
		flex: 1;
		overflow: hidden;
		/* ONE NAME FOR THE DESK, DECLARED ONCE. The four rules below set
		   `--desk-fill` and nothing else; this is the only place the value is
		   spent as a colour, and the phone's drawer INHERITS the property
		   rather than being given a second copy of the token. That is what
		   makes "no corner can mismatch the desk" true by construction rather
		   than by two boxes agreeing: there is one value, and everything that
		   paints the desk reads it from here. */
		--desk-fill: var(--desk-surface, #D8D4C8);
		background-color: var(--desk-fill);
	}
	.main-content { scroll-padding-bottom: 64px; /* Lane 192: a control reached by Tab stops above the CONTROLS pull, not under it. */
		flex: 1;
		overflow-y: auto;
		padding: 2rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		/* TRANSPARENT. The desk is `.app-content`'s, one box, so this one adds
		   nothing and cannot disagree with it. */
		background-color: transparent;
		transform: none;
		/* The desk head is flush with the SHEET's left edge, not the desk's
		   (placement B, ruled by Dann, N.42 §1.3). The two sheets are not the
		   same width, so the desk publishes the width of whichever one it is
		   holding and DeskHead takes its max-width from it. 816px is
		   PAGE_SIZES.letter.width in `$lib/page-config.ts`, which TitlePage
		   and SubsequentPage set on `.paper-page`. Below the mobile
		   breakpoint both sheets go full width and so does the head, so the
		   edges still agree. */
		--sheet-width: 816px;
		/* The desk head sticks to the top of this scroll region, and the
		   region's own top padding would otherwise leave a strip above the
		   head where the sheet slides past in the open. The head pulls itself
		   up by this much and pads itself back down by the same, so it covers
		   the strip and nothing below it moves. Every rule that changes the
		   desk's top padding sets this with it. */
		--desk-pad-top: 2rem;
	}

	/* ── Print, under the sheet ──────────────────────────── */

	/* FLUSH WITH THE SHEET'S LEFT EDGE, BY THE DESK HEAD'S OWN MECHANISM.
	   `--sheet-width` is set per destination just above and `DeskHead` takes
	   its `max-width` from it; this row takes the same one, so Print lands in
	   the same column as the `TRANSCRIPTION` half of the pair above the sheet,
	   which is what Dann asked for. `align-self` overrides `.main-content`'s
	   `align-items`, which is `center` on the desk and `flex-start` on the
	   phone.

	   NOT STICKY, and Dann was told. The desk head is; this is not, because it
	   sits below a sheet that can be several pages long. He chose this
	   placement knowing that. */
	.sheet-print {
		align-self: center;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--sheet-width, 816px);
		display: flex;
		justify-content: flex-start;
		/* The desk head's own gap to the sheet, spent on the other side of it.
		   `.desk-head` is `padding: 0.35rem 0 0.6rem`, so 0.6rem is the ruled
		   distance between the pair and the paper. */
		padding-top: 0.5rem;
	}

	/* THE PAIR'S IDIOM, NOT THE ACTION BUTTONS'. The brief left this open and
	   Dann's own words settle it: "Visually it can parallel the Transcription
	   button above the WYSIWYG." Every value here is `.pair` and `.pair-member`
	   from `DeskHead.svelte`, so the two read as one vocabulary and no new one
	   enters. It is NOT drawn as a card, because the cream fill is how the pair
	   says which document you are looking at, and Print is an act rather than a
	   place.

	   IT TAKES THE PAIR'S BOX ON A COARSE POINTER TOO, which is under the 44px
	   floor, exactly as its twin `TRANSCRIPTION` is. Giving Print a floor its
	   twin does not have would make it stop paralleling the twin, which is the
	   thing Dann ruled. */
	/* N.77 ship 4 part B. THE SIZE IS THE DRAWER'S QUIET-BUTTON MODEL,
	   `.action-btn.btn-ghost` in `RootPanel.svelte:694` and `:705`: its
	   `padding: 0.45rem 0.5rem` and its `font-size: 0.8rem`. Print measured
	   26.59px tall against the model's 34.38px before this.

	   ITS LOOK IS UNTOUCHED, AND THAT IS DANN'S RULING OF 2026-08-21 READ
	   AS WRITTEN: the ruling governs Print's position and its idiom, not its
	   size. So the uppercase, the 0.1em tracking, the 600 weight, the ink
	   border, and the transparent fill all stay exactly as they were, and
	   `.sheet-print`'s own layout rules were not opened. Only the two
	   declarations that set the box changed. */
	/* PILL ENDS, N.108 increment 4. Ruled by Dann 2026-09-03 from the
	   calibration ritual's own two buttons (`CalibrationWizard.svelte`'s
	   `.wizard-primary` and `.wizard-secondary`, `border-radius: 999px`):
	   "The buttons shown here can form the template. Can we make other
	   buttons share its rounded ends?" Only the corners move; the fill, the
	   border, the type and the padding are untouched.

	   Its look was ruled untouched on 2026-08-21 as to POSITION and IDIOM; the
	   corners are neither, and Dann's 2026-09-03 ruling reaches every button. */
	.sheet-print-btn {
		border: 1px solid var(--ink-primary, #1a1612);
		border-radius: 999px;
		background: transparent;
		color: var(--ink-primary, #1a1612);
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.5rem 0.5rem;
		cursor: pointer;
	}

	/* GUARDED AT BIRTH. `.pair-member`'s own hover is not, and N.65 item 5
	   leaves the unguarded ones alone this ship; this rule is new, so it is
	   written with the guard rather than added to the list. A tap on iOS
	   latches `:hover` until the next touch elsewhere, which would leave this
	   button tinted after a singer printed. */
	@media (hover: hover) {
		.sheet-print-btn:hover {
			background: rgba(26, 22, 18, 0.06);
		}
	}

	.sheet-print-btn:focus-visible {
		outline: 2px solid var(--ink-primary, #1a1612);
		outline-offset: 2px;
	}

	/* IT IS CHROME, SO IT HIDES AT PRINT. `DeskHead.svelte` carries the same
	   rule and the reasoning is its own: the page prints; the desk does not. */
	@media print {
		.sheet-print {
			display: none;
		}
	}

	/* On the phone the gutter is the ruled distance, the same one `.desk-head`
	   spends above the sheet. N.108 increment 1a moved the query with the
	   layout it belongs to: this row sits under the sheet, and the sheet is
	   full width wherever the layout is the phone's. */
	@media (max-width: 1399px) {
		.sheet-print {
			padding-top: var(--portrait-gutter, 24px);
		}
	}

	/* N.73 S1b §4 deleted the override that stood here. It set --sheet-width
	   to 720px for Learn and Guide because ReadingPaper's max-width was 720px;
	   that max-width is now 816px, the same letter sheet the transcription
	   draws, so all four destinations take the 816px above and the desk head
	   lands on the sheet's left edge on every one of them. */

	/* ── Floating Paper: tab-specific surrounds (Approach A) ── */
	/* N.108 increment 1a: ON `.app-content`, NOT `.main-content`. The selector
	   moved up one box so the desk runs under the drawer as well as under the
	   paper; nothing else about these four rules changed, and the tokens are
	   the same four. See the element's own comment. */

	.app-content.tab-text {
		--desk-fill: var(--sage-desk);
	}

	.app-content.tab-learn {
		--desk-fill: var(--paper-cream); /* Lane 136: GUIDE and LEARN sit on cream, with no sheet. */
	}

	.app-content.tab-guide {
		--desk-fill: var(--paper-cream);
	}

	/* N.127: Insights' desk, rose, ruled by Dann 2026-09-11 as the document's
	   governing colour. It reads rose's own desk token. Learn read it too until
	   stage 4 of the colour story moved Learn to umber, 2026-09-14. */
	.app-content.tab-insights {
		--desk-fill: var(--rose-desk);
	}

	.app-content.tab-markup {
		/* One hue per working surface. Ruled by Dann 2026-08-19 during the
		   walk, superseding "one desk, many papers" (2026-07-12) and the S1
		   sage desk that carried it: the Marked score is a distinct working
		   surface, so it takes its own desk. --lavender-desk is
		   --lavender tinted 60 percent toward white, parallel to the
		   other three. It is not --surround-voice, which is the calibration
		   wheel's band on white, which went with the wheel (N.199 Step 8). The bar moves with
		   the desk (HeaderBar.svelte, .header-bar.tab-markup). */
		--desk-fill: var(--lavender-desk);
	}

	/* ── Floating Paper: the shadow ────────────────────────── */

	/* N.73 S1b §1 deleted three rules that stood here, one per destination,
	   each with its own shadow. They were `.main-content.tab-X :global(.Y)`,
	   which outweighs the sheets' own `.paper-page` and `.reading-paper` by
	   two class selectors, so a sheet's declared shadow never reached the
	   screen and changing it there would have done nothing. There is one
	   ruled shadow now, 0 3px 12px rgba(0, 0, 0, 0.35), and each sheet
	   component declares it. No per-destination differences: the sheet is
	   the same sheet on every desk, and only the desk under it changes. */

	/* ── Transcription mode: Paper centres naturally within flex ── */

	/*
	 * Reading mode: no translateX offset. The Reading Paper fills available
	 * width naturally via flex. When the Drawer collapses, the flex container
	 * grows and ReadingPaper's max-width centres it. Smooth width transition
	 * handled by the Drawer's own 1000ms cubic-bezier.
	 */
	/* N.73 S3 ship two. READING MODE NO LONGER SETS VERTICAL POSITION.
	   Ruled by Dann on the 63c2bb4 walk: the desk head takes ONE position on
	   all four destinations, at Learn and Guide's lower placement.

	   This rule carried `padding-top: 1rem` and `--desk-pad-top: 1rem`, and
	   two classes outweigh the one class every other rule for this element
	   uses, so it won in BOTH directions rather than one: on the desktop it
	   pulled Learn and Guide 1rem ABOVE Studio's 2rem, and on the phone it
	   pushed them 0.5rem BELOW Studio's 0.5rem. Deleting both declarations
	   leaves one value per breakpoint, set in one place, and the phone
	   breakpoint's base rises to 1rem to keep Learn and Guide where they
	   already were. The transform and the justification stay: they are what
	   this rule is actually for. */
	.main-content.reading-mode {
		transform: none;
		justify-content: flex-start;
	}

	/* ── Tab transition animations ──────────────────────── */

	@keyframes tabSlideFromRight {
		from {
			opacity: 0;
			transform: translateX(12px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	@keyframes tabSlideFromLeft {
		from {
			opacity: 0;
			transform: translateX(-12px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	.main-content.tab-enter-from-right {
		animation: tabSlideFromRight 175ms cubic-bezier(0.25, 0, 0.15, 1) both;
	}

	.main-content.tab-enter-from-left {
		animation: tabSlideFromLeft 175ms cubic-bezier(0.25, 0, 0.15, 1) both;
	}

	/* ── THE PAGE'S TWO STATES (N.92 mobile slice 2) ─────────────────────
	   Before the loupe, the page is the navigation interface: full ink, and
	   every measure takes a tap. While the loupe is up, the page stops taking
	   gestures and becomes texture. It is still the object being worked on and
	   it is no longer a control.

	   ONLY THE INK CHANGES. No layout moves, nothing reflows, no measure
	   changes place, so the geometry is identical pixel for pixel and the
	   transition is a fade rather than a move. That is the motion rule
	   satisfied exactly: opacity, and the paper never animates.

	   THE STEP IS SMALL ON PURPOSE. Enough to say the page is not taking taps
	   right now, and not enough to suggest it has been dismissed or disabled.
	   The right amount is NOT ESTABLISHED: the schematic draws roughly one
	   value of contrast and settles no number, so 0.78 is a first reading for
	   Dann's eye and not a derivation.

	   `.paper-fit` IS PageFit'S OWN ROOT, which both Studio documents share.
	   Only the score document ever raises a loupe, so the transcription is
	   reached by this rule and never matched by it. */
	.main-content :global(.paper-fit) {
		transition: opacity 180ms ease-out;
	}

	.main-content.loupe-up :global(.paper-fit) {
		opacity: 0.78;
		pointer-events: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.main-content :global(.paper-fit) {
			transition: none;
		}
	}

	/* THE PAGE PRINTS AT FULL INK, whatever is on screen. Print carries none of
	   this slice's furniture. */
	@media print {
		.main-content :global(.paper-fit),
		.main-content.loupe-up :global(.paper-fit) {
			opacity: 1 !important;
			/* The transition has to go with the opacity. Without this the print
			   layout catches the fade mid-flight and the sheet prints at
			   whatever value the animation had reached. Measured: 0.813. */
			transition: none !important;
		}
	}

	/* screen-only wrappers: visible on screen, hidden in print */
	.screen-only {
		display: contents;
	}
	@media print {
		.screen-only {
			display: none !important;
		}
		.app-content {
			display: block;
			overflow: visible;
		}
		.main-content {
			display: block;
			flex: none;
			padding: 0;
			overflow: visible;
			transform: none;
		}
	}
	/* Breath animation: two-phase CSS transitions for moments of meaning */
	@keyframes breathOut {
		from { opacity: 1; transform: translateY(0); }
		to   { opacity: 0; transform: translateY(-2px); }
	}
	@keyframes breathIn {
		from { opacity: 0; transform: translateY(-2px); }
		to   { opacity: 1; transform: translateY(0); }
	}
	:global(.breath-out) {
		animation: breathOut 150ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
	}
	:global(.breath-in) {
		animation: breathIn 250ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
	}
	/* Respect reduced motion preferences */
	@media (prefers-reduced-motion: reduce) {
		:global(.breath-out),
		:global(.breath-in) {
			animation: none !important;
		}
		.main-content {
			transition: none !important;
		}
		.main-content.tab-enter-from-right,
		.main-content.tab-enter-from-left {
			animation: none !important;
		}
	}
	/* ── Editorial mark callout (scholarly departure/note) ──── */
	:global(.learn-callout) {
		border-left: 4px solid var(--ochre);
		border-top: none;
		border-right: none;
		border-bottom: none;
		background: none;
		padding: 0 0 0 1rem;
		margin: 2rem 0;
		border-radius: 0;
		font-size: var(--text-3);
		position: relative;
	}
	:global(.learn-callout)::before {
		content: "NOTE";
		display: block;
		font-variant: small-caps;
		font-weight: 600;
		letter-spacing: 0.05em;
		color: var(--ochre-ink);
		margin-bottom: 0.5rem;
		margin-left: -4px;
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
	}
	:global(.learn-callout p:last-child) {
		margin-bottom: 0;
	}
	/* Variant labels via data attribute */
	:global(.learn-callout[data-label="departure"])::before {
		content: "DEPARTURE";
	}
	:global(.learn-callout[data-label="method"])::before {
		content: "METHOD";
	}
	:global(.learn-callout[data-label="context"])::before {
		content: "CONTEXT";
	}
	/* ── Guide question headers: welcoming landmarks ───────── */
	.main-content.tab-guide :global(.reading-inner h4) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-5);
		font-weight: 500;
		color: var(--ink-primary, #1a1612);
		margin-top: 3rem;
		margin-bottom: 0.75rem;
		line-height: 1.35;
	}

	/* Tab-scoped heading colours */

	.main-content.tab-learn :global(.reading-inner h1),
	.main-content.tab-learn :global(.reading-inner h2),
	.main-content.tab-learn :global(.reading-inner h3),
	.main-content.tab-learn :global(.reading-inner h4) {
		color: var(--ink-primary); /* Lane 136: plain ink; the hue lives in the fields, eyebrows, and numerals. */
	}

	.main-content.tab-guide :global(.reading-inner h1),
	.main-content.tab-guide :global(.reading-inner h2),
	.main-content.tab-guide :global(.reading-inner h3),
	.main-content.tab-guide :global(.reading-inner h4) {
		color: var(--ink-primary);
	}

	.main-content.tab-guide :global(.reading-inner h3) {
		border-top-color: var(--hairline);
	}

	/* ── Text input field: the sage border (item 6) ────────
	   N.65 ship one. THESE TWO RULES ARE GONE, AND FINDING THEM IS THE
	   REASON THE BORDER CHANGE LANDED AT ALL. They set the border on
	   `.drawer-content textarea` with `!important`, so `RootPanel`'s own
	   `.text-input` rule declared a border it did not paint, and brief
	   §3.6's "`.text-input` is `3px solid var(--sage)`" was true of the
	   source and false of the screen. Editing `.text-input` alone changed
	   nothing.

	   There is exactly ONE textarea in the app, `RootPanel`'s, so a global
	   reaching into the drawer to style it bought nothing and cost a lie.
	   Both rules, the resting border and the focus colour, are on
	   `.text-input` in `RootPanel.svelte` now, where the rest of that
	   field's design already lived. Same defect as the station label
	   declared five times: one thing, more than one owner. */
	/* ── Portrait C: the stage (N.73, ruled by Dann 2026-08-18) ──

	   The eleven rules that stood here dressed the interstitial. Ruling 4
	   retired it, so they are gone with it.

	   The stage exists on the phone and on the Transcription destination
	   only: the desktop renders Paper as a direct child of .main-content, as
	   it always has, and this wrapper is never in its DOM. */
	.portrait-stage {
		position: relative;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.stage-page,
	.stage-aid {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	/* NOT display:none. TitleHeader measures its own height with
	   bind:offsetHeight and a display:none element measures 0, so hiding the
	   page that way would collapse the row budget to its 9-row fallback,
	   re-slice the document, and re-slice it again on the way back. Off-stage
	   keeps the layout alive at a coordinate no scroll can reach: a left-to-
	   right document does not scroll into negative space. */
	.offstage {
		position: absolute;
		top: 0;
		left: -100000px;
		width: 100%;
	}

	/* ── The one labelled action ───────────────────────────── */

	/* PILL ENDS, N.108 increment 4. Ruled by Dann 2026-09-03 from the
	   calibration ritual's own two buttons (`CalibrationWizard.svelte`'s
	   `.wizard-primary` and `.wizard-secondary`, `border-radius: 999px`):
	   "The buttons shown here can form the template. Can we make other
	   buttons share its rounded ends?" Only the corners move; the fill, the
	   border, the type and the padding are untouched. */
	.portrait-action {
		flex: 0 0 auto;
		align-self: stretch;
		margin: 0 0 1rem;
		border: none;
		border-radius: 0;
		/* The reading view's band, THE PAGE (`ReadingAid.svelte`): sage jewel with cream at 5.29:1 (lane 158). */
		background: var(--sage-jewel, #45693C);
		color: var(--paper-cream, #F0EBE0);
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
		font-weight: 600;
		/* 0.9rem either side of a 0.85rem line clears the 44px floor. */
		padding: 1rem 0;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		touch-action: manipulation;
	}

	.portrait-action-chevron {
		margin-left: 0.4em;
	}

	.portrait-action:focus-visible {
		outline: 2px solid var(--paper-cream, #F0EBE0);
		outline-offset: -4px;
	}

	/* PRINT EMITS THE PAGE. Whichever view the singer is looking at, the
	   action and the aid leave the sheet, and the page comes back on stage. */
	@media print {
		.portrait-action {
			display: none !important;
		}

		.stage-aid {
			display: none !important;
		}

		.stage-page.offstage {
			position: static !important;
			left: auto !important;
		}
	}
	/* ── THE PHONE'S LAYOUT (N.108 increment 1a) ─────────────
	   THE BREAKPOINT IS 1400, NOT 768. `layout.ts` owns the arithmetic and
	   the test beside it pins the sum; the literal is repeated here because
	   there is no custom-media syntax. Dann's ruling of 2026-09-02: below the
	   width where the 520 px drawer and a whole sheet both fit, "the layout is
	   the phone's."

	   THE WHOLE BLOCK IS UNCHANGED except the query and the bottom padding.
	   Every value in it was ruled for a narrow screen and every one of them is
	   still right at 1366, where the sheet is now the only thing on the desk. */
	@media (max-width: 1399px) {
		.app-content {
			position: relative;
			height: 100vh;
			overflow: hidden;
		}

		.main-content {
			height: 100%; /* Lane 192: was 100vh, which ran one header past the window and left PRINT under the pull. */
			overflow: auto;
			/* N.73 C2: the horizontal padding IS the gutter, so the page below
			   fills what is left and lands on the viewport width less twice
			   this number. --desk-pad-top must match the top padding, and
			   does. The clause that used to follow, "the vertical stays where
			   portrait C left it", is struck: it stopped being true when this
			   ruling raised the top. The BOTTOM is still portrait C's. */
			/* N.73 S3 ship two raised the vertical from 0.5rem to 1rem, on
			   Dann's ruling of the 63c2bb4 walk: Learn and Guide already sat
			   at 1rem here, through a two-class override that has now been
			   deleted, and this is the value that keeps them there and brings
			   Studio's two documents down to meet them. The BOTTOM is
			   unchanged: `padding-bottom` below re-sets it to 0.5rem. */
			padding: 1rem var(--portrait-gutter, 24px);
			width: 100%;
			align-items: flex-start;
			-webkit-overflow-scrolling: touch;
			transform: none;
			--desk-pad-top: 1rem;

			/* THE PULL IS FIXED FURNITURE AGAIN, N.108 increment 1a, and this
			   is what reserves room for it. The paragraph that stood here
			   recorded the opposite and it is kept because the history is the
			   argument: 92px was reserved for a tab bar and a paper handle,
			   N.73 S1 deleted both and gave the phone its 92px back, and the
			   note ended "nothing is fixed to the bottom of the desk any more;
			   the drawer's pull is on the side."

			   THE PULL IS BACK ON THE BOTTOM, ruled by Dann 2026-09-02, and it
			   is 44px rather than 92. `0.5rem` is portrait C's own bottom
			   padding and it is kept, spent above the bar rather than at the
			   viewport's edge, so the last line of a sheet still clears the
			   pull by the ruled distance. */
			padding-bottom: calc(44px + 0.5rem);
		}
	}

	/* ── Update notice toast ─────────────────────────── */

	/* N.53. The shape did not hold: a shrink-wrapped flex row with no width
	   let the French string wrap to five lines, and border-radius 999px on a
	   tall box is a squircle rather than a pill. Width is now determinate
	   (left/right + margin auto + max-width) instead of shrink-to-fit, so the
	   radius always resolves against a known height. Dann, E.43: keep the
	   pill, bind it in a thicker lavender border. */
	.update-toast {
		position: fixed;
		bottom: 1.25rem;
		left: 1rem;
		right: 1rem;
		margin: 0 auto;
		max-width: 30rem;
		z-index: 200;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.5rem 1rem 0.5rem 1rem;
		background: var(--paper, #faf7f2);
		border: 2px solid var(--stone-300, #d6d3d1);
		border-radius: 999px;
		box-shadow: 0 4px 16px rgba(40, 38, 35, 0.18);
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
		color: var(--ink-secondary, #4a4540);
	}
	/* The sentence takes the slack; the two controls never shrink. */
	.update-toast-text {
		flex: 1 1 auto;
		min-width: 0;
	}

	.update-toast-action {
		flex: 0 0 auto;
		border: none;
		border-radius: 999px;
		padding: 0.25rem 1rem;
		background: var(--sage-jewel);
		color: var(--ink-on-jewel);
		font-family: inherit;
		font-size: var(--text-2);
		cursor: pointer;
	}

	.update-toast-action:hover {
		filter: brightness(0.95);
	}

	.update-toast-dismiss {
		border: none;
		background: none;
		color: var(--ink-secondary, #4a4540);
		font-size: var(--text-4);
		line-height: 1;
		cursor: pointer;
		padding: 0.25rem;
	}

	/* N.53 raised the toast to clear the fixed tab bar it was sitting on:
	   the bar was bottom 0, height 56px, z-index 50, and the toast at bottom
	   1.25rem covered its upper 36px. N.73 S1 deleted the bar, so the
	   clearance has nothing left to clear and the toast sits where the phone
	   has room for it. */
	@media (max-width: 767px) {
		.update-toast {
			bottom: 0.75rem;
		}
	}

	@media print {
		.update-toast {
			display: none;
		}
	}
</style>
