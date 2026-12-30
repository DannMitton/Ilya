<!--
  The app's one page. It holds the open song, the voice in use, and where the singer is, and hands them to the drawer, the paper, and the Loupe.
  Each kind of work has its own file, joined here: the words (`text/`), the syllables and the corrections (`score/`), the songs (`library/`).
  The page itself keeps what more than one of them reads.
-->
<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { innerWidth } from 'svelte/reactivity/window';
	import { afterNavigate } from '$app/navigation';
	import { updated } from '$app/state';
	import type { NotationPreferences } from '@ilya/phonology';
	import { isReadScan, type ParsedScore } from '@ilya/score-parser';
	import { blend } from '$lib/blend';
	import { fetchDocument } from '$lib/components/Reading/reading-documents';
	import { arrivals, closesDrawer } from '$lib/arrival-close.svelte';
	import DeskHead from '$lib/components/DeskHead.svelte';
	import AnalysisStation from '$lib/components/Drawer/AnalysisStation.svelte';
	import {
		analysisStateLine,
		inputStateLine,
		notationStateLine,
		pieceStateLine,
		repertoireCount,
		repertoireStateLine,
		scoreStateLine,
		verifyCountLine,
	} from '$lib/components/Drawer/bandState';
	import { DrawerDoors } from '$lib/components/Drawer/drawer-doors.svelte';
	import { calculateDrawerWidth } from '$lib/components/Drawer/drawer-width';
	import { DeskControls } from '$lib/components/Drawer/desk-controls.svelte';
	import Drawer from '$lib/components/Drawer/Drawer.svelte';
	import InspectorPanel from '$lib/components/Drawer/InspectorPanel.svelte';
	import IntakePanel from '$lib/components/Drawer/IntakePanel.svelte';
	import { DRAWER_WIDTH, isDeskLayout } from '$lib/components/Drawer/layout';
	import MetadataFields from '$lib/components/Drawer/MetadataFields.svelte';
	import NotationFields from '$lib/components/Drawer/NotationFields.svelte';
	import RepertoirePanel from '$lib/components/Drawer/RepertoirePanel.svelte';
	import ChorusNote from '$lib/components/Drawer/ChorusNote.svelte';
	import ScanBanner from '$lib/components/Drawer/ScanBanner.svelte';
	import {
		BAND_IDS,
		FIRST_RUN_STATIONS,
		OPEN_STATIONS_KEY,
		repertoireOpensOnArrival,
		SectionSet,
		STATION_IDS,
		UNPERSISTED_STATIONS,
	} from '$lib/components/Drawer/sections.svelte';
	import { recordDoorKey } from '$lib/components/Drawer/voice-pane';
	import VoicePane from '$lib/components/Drawer/VoicePane.svelte';
	import HeaderBar from '$lib/components/HeaderBar.svelte';
	import IlyaName from '$lib/components/IlyaName.svelte';
	import InstallPrompt from '$lib/components/InstallPrompt.svelte';
	import Paper from '$lib/components/Paper/Paper.svelte';
	import ReadingPaper from '$lib/components/Paper/ReadingPaper.svelte';
	import QuestionDialog from '$lib/components/QuestionDialog.svelte';
	import ReadingDocument from '$lib/components/Reading/ReadingDocument.svelte';
	import ReadingAid from '$lib/components/ReadingAid.svelte';
	import ReadingWait from '$lib/components/ReadingWait.svelte';
	import SaveNotice from '$lib/components/SaveNotice.svelte';
	import TextSourceLine from '$lib/components/TextSourceLine.svelte';
	import WelcomeSheet from '$lib/components/Welcome/WelcomeSheet.svelte';
	import MelodyHints from '$lib/components/MelodyHints.svelte';
	import { type Destination, restoreSurface, type StudioDocument, surfaceFor, type TabId, tabIdFor } from '$lib/destinations';
	import { ACTIVE_TAB_KEY, LANGUAGE_KEY, NOTATION_PREFS_KEY, recall, remember, STRESS_DIACRITICS_KEY } from '$lib/device-store';
	import { isDictionaryReady } from '$lib/dictionary-ready';
	import { firstLanguage } from '$lib/first-language';
	import { FIRST_SUCCESS_KEY, pastFirstSuccess, recordFirstSuccess } from '$lib/first-success';
	import { currentGuideAnchor } from '$lib/guide-anchors';
	import { type Language, t } from '$lib/i18n';
	import InsightsPane from '$lib/insights/InsightsPane.svelte';
	import type { OpenedLibrary } from '$lib/library';
	import { SongDocument } from '$lib/library/document.svelte';
	import { createMemoryDriver, type SourceBytes } from '$lib/library/driver';
	import { Library } from '$lib/library/library';
	import { saveThroughLink, SongExchange } from '$lib/library/song-exchange.svelte';
	import { SongShelf } from '$lib/library/song-shelf.svelte';
	import { followName, recognize, toRows } from '$lib/library/songs';
	import { StorageNotices } from '$lib/library/storage-notices.svelte';
	import { emptySongRecord, LEGACY_SONG_ID } from '$lib/library/types';
	import { loadDictionary, type LoaderState, fourthLines, poemLibrary } from '$lib/loader';
	import MelodyPane from '$lib/melody/MelodyPane.svelte';
	import { transpositionRulerState } from '$lib/melody/transposition-ruler-state.svelte';
	import { clearScoreFilled, dropTagsForEdits, type MetadataState, onScoreIngested, revertToScoreHeader } from '$lib/metadata-provenance';
	import { storedWithReading } from '$lib/omr/restore';
	import { emptyTextNotice } from '$lib/one-action';
	import { syncPageTitle } from '$lib/page-name';
	import { paperSize } from '$lib/paper-size.svelte';
	import { fillSlots } from '$lib/phrasing';
	import { wordGrid } from '$lib/pipeline';
	import { Questions } from '$lib/questions.svelte';
	import { attachAppHistory, consumeDrawerEntry, pushDrawerEntry, screensBehind, writeHeading, writeTab } from '$lib/reading-screens.svelte';
	import { ReadingViewChoice } from '$lib/reading-view.svelte';
	import { BarLayer } from '$lib/score/bar-layer';
	import { barlineUi } from '$lib/score/barline-ui';
	import { clefUi } from '$lib/score/clef-ui.svelte';
	import { orphanIds } from '$lib/score/correction';
	import { CorrectionCursor } from '$lib/score/correction-cursor.svelte';
	import { createCorrectionKeys } from '$lib/score/correction-keys';
	import { CorrectionVerbs } from '$lib/score/correction-verbs.svelte';
	import CorrectionSurface from '$lib/score/CorrectionSurface.svelte';
	import { beatOfEntry, measureFill } from '$lib/score/entry';
	import { lineWithGraceStops } from '$lib/score/grace-layer';
	import { heldMeasureReads } from '$lib/score/held-measure';
	import { otherLinesKey, readerNoticeKey, type ScanNoticeKey } from '$lib/score/ingestion/ingest';
	import { keyUi } from '$lib/score/key-signature-ui.svelte';
	import { forgetArrivals } from '$lib/score/late-arrival';
	import { LoupePanel } from '$lib/score/loupe-panel.svelte';
	import { printDeps } from '$lib/score/loupe-print-wiring';
	import { loupePrint } from '$lib/score/loupe-print.svelte';
	import { gapFollows, gapLine, headerLine, takenLine } from '$lib/score/loupe-readout';
	import { bundleForVerse, type LoupeRenderBundle } from '$lib/score/loupe-render-bundle';
	import { LoupeSwipe } from '$lib/score/loupe-swipe.svelte';
	import Loupe from '$lib/score/Loupe.svelte';
	import { clickLeavesLoupe, entryTapped } from '$lib/score/page-tap';
	import { drawPairings } from '$lib/score/pairings';
	import { musicPhraseEnds, phraseEndsKey, shouldRerunForPhraseEnds } from '$lib/score/phrase-ends';
	import { Placements } from '$lib/score/placements.svelte';
	import { createPressAndHold } from '$lib/score/press-and-hold';
	import { scanBanners } from '$lib/score/scan-banner-state.svelte';
	import { ScoreArrival } from '$lib/score/score-arrival.svelte';
	import ScoreUploader from '$lib/score/ScoreUploader.svelte';
	import { SeatKeeper } from '$lib/score/seat-keeper.svelte';
	import { timeSignatureUi } from '$lib/score/time-signature-ui.svelte';
	import { TupletRow } from '$lib/score/tuplet-row.svelte';
	import { stackLabel } from '$lib/score/undo-history.svelte';
	import { createUndoHistory } from '$lib/score/undo-wiring.svelte';
	import { VersePlace } from '$lib/score/verse-place.svelte';
	import { withWaitingNames } from '$lib/score/waiting-names.svelte';
	import { wordLineText, wordScoreFor } from '$lib/score/word-line';
	import { readingArrival, scrollToAnchor } from '$lib/scroll-to-anchor';
	import { applyOpenSyllabificationToLines } from '$lib/syllable-utils';
	import { tempoUi } from '$lib/tempo/tempo-ui.svelte';
	import TempoControl from '$lib/tempo/TempoControl.svelte';
	import { ChosenWord } from '$lib/text/chosen-word.svelte';
	import { FourthLine } from '$lib/text/fourth-line.svelte';
	import { resolvedGlosses } from '$lib/text/gloss-edit';
	import { GlossaryStore } from '$lib/text/glossary.svelte';
	import { inputViews } from '$lib/text/input-views.svelte';
	import { verseLineCount } from '$lib/text/line-ends';
	import { joinDeps } from '$lib/text/poem-join-lend';
	import { poemJoin } from '$lib/text/poem-join.svelte';
	import { poemOffer } from '$lib/text/poem-offer.svelte';
	import { poemQuestion } from '$lib/text/poem-question.svelte';
	import { shownIpaAt } from '$lib/text/shown-ipa';
	import { ShownText } from '$lib/text/shown-text.svelte';
	import { spotInversions } from '$lib/text/spot-choice';
	import { TextEntry } from '$lib/text/text-entry.svelte';
	import { Transcriber } from '$lib/text/transcriber.svelte';
	import { countVerifyWords } from '$lib/text/verify-words';
	import { WordEdits } from '$lib/text/word-edits.svelte';
	import type { SongMetadata, WordStackData } from '$lib/types';
	import { refreshToNewVersion, startUpdateChecks } from '$lib/update-check';
	import { type ActiveVoice, NO_VOICE } from '$lib/voice/active-voice';
	import FirstSheet from '$lib/components/Welcome/FirstSheet.svelte';
	import { FirstSteps } from '$lib/components/Welcome/first-steps.svelte';
	import CalibrationWizard from '$lib/voice/CalibrationWizard.svelte';
	import { isPersonal, isSung, stableCore } from '$lib/voice/engine/sung';
	import { SYNTHETIC_VOWELS } from '$lib/voice/engine/synthesis';
	import { VOWELS } from '$lib/voice/engine/types';
	import { finishEarlyState } from '$lib/voice/finish-early';
	import { pitchLabel } from '$lib/voice/note-picker';
	import { hasAnyReadings, usableReadingCount } from '$lib/voice/profileStore';
	import { INCLUDE_MARKUP_INSIGHTS } from '$lib/wall';

	let { data }: { data: { opened: OpenedLibrary | null } } = $props();

	let loaderState = $state<LoaderState>({
		isLoading: true,
		error: null,
		entryCount: 0,
		durationMs: 0,
		progress: 0,
		receivedBytes: 0,
		totalBytes: null,
		homographsReady: false,
	});
	let language = $state<Language>('en');

	/* ── The open song ── */

	/* `+page.ts` opened the library before this page existed, so there is no moment when an empty song could be saved over a real one. It is read
	   once: a document made again would lose what is not saved yet. A prerender has no library, and gets an empty one in memory. */
	const opened = untrack(() => data.opened);
	const library = opened?.library ?? new Library(createMemoryDriver());
	/** Everything that belongs to the song. The shelf puts another one here. */
	let doc = $state(
		SongDocument.fromLoaded(library, opened?.loaded ?? { record: emptySongRecord(LEGACY_SONG_ID, new Date().toISOString()) }),
	);
	const questions = new Questions();
	const chosen = new ChosenWord();

	/* ── The words, the syllables under the notes, and a score's arrival ── */

	const transcriber: Transcriber = new Transcriber({
		doc: () => doc,
		language: () => language,
		dictionaryReady: () => isDictionaryReady(loaderState),
		phraseEnds: () => phraseEnds,
		starting: () => (chosen.word = null),
		// On words that the score lent, the chosen one is found in their own lines, which are made again already.
		drawn: (made) => chosen.reread(shown.which === 'poem' ? shown.poemLines : made.length > 0 ? made : shown.lentLines),
		seat: (first) => seats.follow(first),
	});

	const seats: SeatKeeper = new SeatKeeper({
		doc: () => doc,
		score: () => ingestedScore,
		lines: () => transcriber.lines,
		transcribedText: () => transcriber.text,
		slots: () => placements.slots,
		notes: () => placements.targets,
		scoreText: () => scoreText,
		seated: () => poemJoin.retry(),
		layInPoemLines: () => entry.layInPoemLines('paste'),
	});

	const entry: TextEntry = new TextEntry(transcriber, chosen, questions, {
		doc: () => doc,
		language: () => language,
		derivedPoem: () => shown.lent,
		scoreText: () => scoreText,
		wordlessScore: () => arrival.notice !== null && ingestedScore !== null,
		switching: () => shelf.switching,
		nameSong: nameIfUnnamed,
	});

	const edits = new WordEdits(chosen, {
		doc: () => doc,
		language: () => language,
		shown: () => shown.which,
		lines: () => shown.lines,
		reconstitution: () => notationPrefs.reconstitution,
		claimScoreWords: () => entry.claimScoreWords(),
		soundChanged: () => (shown.which === 'lyrics' ? transcriber.run() : chosen.reread(shown.poemLines)),
	});

	const arrival: ScoreArrival = new ScoreArrival(seats, questions, {
		doc: () => doc,
		language: () => language,
		lines: () => transcriber.lines,
		transcribeNow: () => transcriber.flush(),
		setLyrics: (text) => entry.setLyrics(text),
		layInPoemLines: () => entry.layInPoemLines('paste'),
		forgetUndo: () => undoHistory.clear(),
		clearWords() {
			entry.clearWords();
			handleMetadataChange({ ...doc.metadata, title: '' });
		},
		wordsArrived(text) {
			inputViews.land('lyrics', doc.publishedPoem.trim() === '');
			void poemOffer.offer(text);
		},
		poemArrived: (text, where) => entry.poemPage(text, where, 'score'),
		fillHeader: (score) =>
			commitMetadata(onScoreIngested({ metadata: doc.metadata, fromScore: doc.fromScoreFields }, score.result.score.workMetadata)),
		scanArrived: ({ file, reading }) => {
			if (reading.bands) loupePrint.dropped(doc.id, file, reading.bands);
		},
		arrived: () => loupePrint.arrived(),
		resetNotices: () => scanBanners.reset(),
		switching: () => shelf.switching,
		async recognize(fingerprint) {
			const found = await recognize(library.plural, fingerprint, doc.id);
			return toRows(found.slice(0, 1), t('songs.untitled', language)).map((song) => ({ song, label: song.label }));
		},
		openSong: (id) => void shelf.open(id),
		exportSong: () => void exchange.export([doc.id]),
	});
	/** The score as it was read. The singer's corrections are kept apart, in `doc.corrections`. */
	const ingestedScore = $derived(arrival.score);

	/** A score as one line of words, every written-out verse of it. */
	const wordsOf = (score: ParsedScore) => wordScoreFor(score, doc.inputText, doc.pairings);
	const wordScore = $derived(ingestedScore ? wordsOf(ingestedScore.result.score) : null);
	const scoreText = $derived(wordScore ? wordLineText(wordScore) : '');

	const shown: ShownText = new ShownText({
		doc: () => doc,
		language: () => language,
		dictionaryReady: () => isDictionaryReady(loaderState),
		homographsReady: () => loaderState.homographsReady,
		scoreText: () => scoreText,
		lines: () => transcriber.lines,
		settledPoem: () => transcriber.settledPoem,
	});
	/* The song's marks go on their words once those can be read, and before the words are transcribed: this stands before `dictionaryArrived`. */
	$effect(() => void (isDictionaryReady(loaderState) && doc.placeMarks(shown.lent)));
	/* The words with two readings load last. Words that carry the singer's stress are read again then, so that замо́к shows its own meaning. */
	$effect(() => {
		if (!loaderState.homographsReady) return;
		untrack(() => {
			if (doc.lyricsMarks.stress.size > 0 && transcriber.lines.length > 0) transcriber.run();
		});
	});
	$effect(() => {
		void shown.which;
		untrack(() => (chosen.word = null));
	});

	/* ── Where the singer is ── */

	let destination = $state<Destination>('studio');
	let studioDocument = $state<StudioDocument>('text');
	/** The two as one id: what the tabs name and the device stores. MELODY's id is 'markup', which stored tabs hold. */
	const activeTab = $derived(tabIdFor({ destination, studioDocument }));
	const onMelody = $derived(destination === 'studio' && studioDocument === 'markup');

	/**
	 * The phone's layout: the drawer covers the paper and rises from the bottom, one band open at a time. It is a matter of room, so a narrow
	 * window has it too (`layout.ts`).
	 */
	let phoneLayout = $state(false);
	/** A phone in the hand, whichever way it is held: its shorter side is under 768. The Loupe and the file picker ask this. */
	let isPhone = $state(false);
	let phonePortrait = $state(true);
	let mainContentEl: HTMLElement | undefined = $state(undefined);

	/** In the phone's layout, whether the drawer is up. It is never stored: the paper is what a singer meets (Dann 2026-08-18). */
	let drawerRaised = $state(false);
	/** On the desk, how wide CONTROLS stands beside the page, and whether the singer has hidden it. */
	const deskControls = new DeskControls();
	const controlsHidden = $derived(!phoneLayout && deskControls.hidden);
	/** Whatever opens something in CONTROLS brings CONTROLS back first, on both layouts. */
	function raiseControls() {
		if (phoneLayout) drawerRaised = true;
		else deskControls.show();
	}
	const sections = new SectionSet({
		open: FIRST_RUN_STATIONS,
		storageKey: OPEN_STATIONS_KEY,
		unpersisted: UNPERSISTED_STATIONS,
	});
	const doors = new DrawerDoors({
		raise: raiseControls,
		reveal: (id) => sections.reveal(id),
	});

	/** The voice in use. The calibration panel holds the stored voices and says which it is. */
	let voice = $state<ActiveVoice>(NO_VOICE);
	/** An import that changes the stored voices builds the panel again, since it reads them once. */
	let voiceEpoch = $state(0);

	/* ── The corrections and the Loupe ── */

	const loupePanel = new LoupePanel(() => stationCursor.leaveGap());
	const stationCursor = new CorrectionCursor(() => stopLine, () => loupePanel.caretsShown);
	const selectedEventId = $derived(stationCursor.selectedEventId);
	const cursor = $derived(stationCursor.cursor);
	const inGap = $derived(stationCursor.inGap);
	const { set: setCursor, move: handleMove } = stationCursor;

	/** The line before any correction. */
	const readLine = $derived(ingestedScore?.result.score.vocalLine ?? []);
	const layer = new BarLayer({ score: () => ingestedScore?.result.score ?? null, corrections: () => doc.corrections });
	/** The line as the page draws it: corrected, with the notes that the singer entered. */
	const correctedLine = $derived(layer.line);
	/** The same with each grace note as a stop of its own, for the cursor and the verbs. */
	const stopLine = $derived(lineWithGraceStops(layer.line, layer.score?.graceNotes));
	/** Corrections of a note that this reading of the scan does not have. Counted afresh, since the next reading may have it. */
	const orphanCount = $derived(orphanIds(readLine, doc.corrections, (ingestedScore?.result.score.graceNotes ?? []).map((g) => g.id)).length);
	/** The score as the page draws it. */
	const correctedScore = $derived.by(() => {
		if (!ingestedScore || Object.keys(doc.corrections).length === 0) return ingestedScore;
		return { ...ingestedScore, result: { ...ingestedScore.result, score: layer.score ?? ingestedScore.result.score } };
	});
	const scoreClef = $derived(ingestedScore?.result.score.clefs?.[0]?.clef ?? ingestedScore?.result.score.measures[0]?.clef);

	const correctedWords = $derived(layer.score ? wordsOf(layer.score).vocalLine : correctedLine);
	const versePlace = new VersePlace(() => correctedWords.map((ev) => ev.id));

	const undoHistory = createUndoHistory(() => doc, stationCursor, entry.setLyrics);
	const { push: pushUndo, undo: handleUndo, redo: handleRedo } = undoHistory;
	const undoLabel = $derived(stackLabel(undoHistory.undoStack, (key) => t(key, language)));
	const redoLabel = $derived(stackLabel(undoHistory.redoStack, (key) => t(key, language)));

	/** Takes a note as the page or the word line names it, with its verse. */
	const takeNote = (id: string): void => setCursor({ kind: 'entry', id: versePlace.take(id) });

	const placements: Placements = new Placements(
		{
			doc: () => doc,
			lines: () => transcriber.lines, lentLines: () => shown.lentLines,
			readWords: () => wordScore,
			words: () => correctedWords,
			selected: () => selectedEventId,
			inGap: () => inGap,
			take: takeNote,
			pushUndo,
			setLyrics: entry.setLyrics,
			transcribeNow: () => transcriber.flush(),
		},
		seats,
		versePlace,
	);

	/** The key slider over MELODY. On a phone the drawer goes down and the Loupe closes, since both would lie over it. */
	const keyRuler = transpositionRulerState(
		() => doc,
		() => correctedScore?.result.score,
		() => onMelody,
		() => {
			if (!onMelody) goToTab('markup');
		},
		() => isPhone,
		() => {
			if (isPhone) loupeOpen = false;
			stepAside();
		},
	);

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
		inKey: (line) => (layer.score ? keyRuler.inOtherKey({ ...layer.score, vocalLine: line }) : null),
		clef: () => scoreClef,
		label: pitchLabel,
		word: (key) => t(key, language),
		pushUndo,
		barlineVerb: (id) => layer.barlineVerb(id),
		bars: () => layer.bars,
		keySignature: { held: (id) => layer.heldKey(id), write: (id, spec) => layer.keyWrite(id, spec) },
		timeSignature: { held: (id) => layer.heldBar(id), write: (id, sig, through, rebar) => layer.signatureWrite(id, sig, through, rebar) },
	});
	const {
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
	barlineUi.attach({ mode: () => verbs.barline?.kind ?? null, act: () => verbs.handleBarline() });
	keyUi.attach({ held: (id) => (id ? layer.heldKey(id) : verbs.heldKey), commit: (spec, id) => verbs.handleKeySignature(spec, id) });
	timeSignatureUi.attach({
		held: (id) => (id ? layer.heldBar(id) : verbs.heldBar),
		commit: (sig, through, id, rebar) => verbs.handleTimeSignature(sig, through, id, rebar),
	});
	tempoUi.attach(() => doc, () => correctedScore?.result.score);
	clefUi.attach(
		() => doc,
		() => correctedScore?.result.score,
		() => {
			const { rangeLow: lowest, rangeHigh: highest } = voice.characteristics ?? {};
			return lowest && highest ? { lowest, highest } : undefined;
		},
		() => voice.type?.voiceType,
	);

	const { onhold, stopHold } = createPressAndHold();
	const tuplet = new TupletRow({
		corrections: () => doc.corrections,
		setCorrections: (next) => (doc.corrections = next),
		line: () => correctedLine,
		selectedEventId: () => selectedEventId,
		inGap: () => inGap,
		pushUndo,
	});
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

	/* The Loupe magnifies one bar of the page. A tap on the page chooses the bar and changes nothing (Dann 2026-08-27); every change is made in the
	   Loupe, and the page takes no taps until it closes. */
	let loupeOpen = $state(false);
	const loupeAvailable = $derived(INCLUDE_MARKUP_INSIGHTS && onMelody && ingestedScore !== null);

	/**
	 * The bar in the Loupe. The end of one bar and the start of the next are the same place between two notes, so a cursor there carries the bar it
	 * was put in, and without one stands in the bar of the note before it.
	 */
	const heldMeasureIndex = $derived.by(() => {
		if (verbs.selectedEvent) return verbs.selectedEvent.measureIndex;
		if (!inGap) return null;
		return stationCursor.gapMeasure ?? verbs.gapAnchor?.measureIndex ?? correctedLine[0]?.measureIndex ?? null;
	});
	const heldMeasure = $derived(heldMeasureIndex === null ? undefined : layer.measureAt(heldMeasureIndex));
	/** What the bar holds against its own time signature, or null where they agree. The Loupe says so, and nothing is blocked (Dann 2026-08-26). */
	const heldFill = $derived(heldMeasureIndex === null ? null : measureFill(correctedLine, heldMeasureIndex, heldMeasure?.timeSignature));
	const heldMeter = $derived(heldMeasure ? { beats: heldMeasure.timeSignature.beats, beatType: heldMeasure.timeSignature.beatType } : null);
	const heldMeasureLabel = $derived.by(() => {
		const label = heldMeasureIndex === null ? null : layer.labelOf(heldMeasureIndex);
		return label && placements.place > 1 ? t('markup.verseTag', language).replace('%m', label).replace('%v', String(placements.place)) : label;
	});
	const held = $derived(heldMeasureReads(stopLine, heldMeasureIndex));

	/* What the Loupe says of the taken note, or of the place between two notes. */
	const gapAnchorName = $derived(gapFollows(verbs.gapAnchor, placements.shown, doc.corrections, pitchLabel));
	const takenValue = $derived({ isRest: verbs.selectedIsRest, label: verbs.selectedLabel, base: verbs.selectedBase, dots: verbs.selectedDots });
	const readoutLine = $derived.by(() => {
		if (inGap) return gapLine(gapAnchorName, language);
		return takenLine(takenValue, placements.note ? placements.shown[placements.note] : undefined, { language, word: verbs.durationWord });
	});
	const loupeNoteLine = $derived.by(() => {
		if (inGap || !verbs.selectedEvent) return '';
		const { id, measureIndex } = verbs.selectedEvent;
		const beat = beatOfEntry(correctedLine, measureIndex, id, layer.measureAt(measureIndex)?.timeSignature);
		return headerLine(takenValue, beat, { language, word: verbs.durationWord });
	});

	/** A note taken on the page: by a tap, or with the keyboard, where Enter opens the Loupe. */
	function handleNotePick(eventId: string, open = false): void {
		takeNote(eventId);
		if (open && loupeAvailable) loupeOpen = true;
	}

	function handlePageTap(e: MouseEvent): void {
		if (!loupeAvailable) return;
		if (loupeOpen) {
			if (!isPhone && clickLeavesLoupe(e, swipe.onSurface)) dismissLoupe();
			return;
		}
		const id = entryTapped(e, swipe.onSurface, swipe.tapPoint(e));
		if (id) handleNotePick(id, true);
	}

	/** A tap between two notes in the Loupe, in the bar it shows. */
	function handleLoupePickGap(after: string | null): void {
		setCursor({ kind: 'gap', after, ...(heldMeasureIndex !== null ? { measureIndex: heldMeasureIndex } : {}) });
	}

	function dismissLoupe(): void {
		loupeOpen = false;
		setCursor(null);
		tuplet.close();
		stopHold();
	}

	const swipe = new LoupeSwipe({ phone: () => isPhone, open: () => loupeOpen, dismiss: () => dismissLoupe() });

	$effect(() => {
		if (!loupeOpen) loupePanel.reset();
	});
	/* The Loupe holds a note, so it closes without one. Leaving MELODY lets the note go too, or the arrow keys would stay the Loupe's elsewhere. */
	$effect(() => {
		if (!loupeAvailable && cursor) dismissLoupe();
		else if (!cursor) loupeOpen = false;
	});
	/* On a phone the raised drawer covers the screen, and one thing is open at a time (Dann 2026-08-26). A desk has room for both. */
	$effect(() => {
		if (isPhone && drawerRaised && loupeOpen) dismissLoupe();
	});

	/* The Loupe draws from what MELODY last drew, and draws again when MELODY does. The function has one identity, because MELODY reads it inside
	   the effect that calls it, and a new one on every render would never end. */
	let pageRevision = $state(0);
	let loupeBundle = $state.raw<LoupeRenderBundle | null>(null);
	function handlePagesDrawn(bundle: LoupeRenderBundle | null): void {
		loupeBundle = bundle;
		pageRevision += 1;
	}

	/* ── The page and the reading view, in the phone's layout ── */

	/* Both stay on the stage. The page must be there to be printed, and drawing it again would measure and break it anew. Each keeps its place. */
	let portraitView = $state<'page' | 'aid'>('page');
	const scrollTops = { page: 0, aid: 0 };

	async function showPortraitView(next: 'page' | 'aid') {
		if (next === portraitView) return;
		if (mainContentEl) scrollTops[portraitView] = mainContentEl.scrollTop;
		portraitView = next;
		await tick();
		if (mainContentEl) mainContentEl.scrollTop = scrollTops[next];
	}

	const readingView = new ReadingViewChoice();
	function chooseView(next: 'page' | 'aid') {
		readingView.choose(next, isPhone && phonePortrait, localStorage);
		void showPortraitView(next);
	}
	$effect(() => {
		portraitView = readingView.view(
			phoneLayout && destination === 'studio' && studioDocument === 'text',
			isPhone && phonePortrait,
			effectiveLines.length > 0,
		);
	});

	/* ── The first success, and the drawer stepping aside ── */

	/** Something was transcribed or read at least once on this device: the offer to install Ilya waits for it. */
	let firstSuccess = $state(false);
	let seenPastes = 0;
	function succeeded() {
		if (firstSuccess) return;
		recordFirstSuccess(localStorage, new Date());
		firstSuccess = true;
	}
	/** The drawer goes down so that the result shows. */
	function stepAside() {
		if (!closesDrawer(phoneLayout, drawerRaised)) return;
		drawerRaised = false;
		void tick().then(() => mainContentEl?.focus({ preventScroll: true }));
	}
	$effect(() => {
		if (arrivals.pastes === seenPastes) return;
		seenPastes = arrivals.pastes;
		untrack(() => poemQuestion.open || stepAside()); // the question stands in CONTROLS
	});
	$effect(() => {
		if (effectiveLines.length > 0) untrack(succeeded);
	});
	/* The raised drawer is one entry in the browser's history, so Back lowers it. */
	let drawerEntry = false;
	$effect(() => {
		const up = drawerRaised && phoneLayout;
		if (up === drawerEntry) return;
		drawerEntry = up;
		untrack(up ? pushDrawerEntry : consumeDrawerEntry);
	});

	/* ── What the singer sees of the words ── */

	let notationPrefs = $state<NotationPreferences>({
		reducedVowel: false,
		shcha: false,
		palatalNasal: false,
		geminate: false,
		reconstitution: false,
	});
	let showStressDiacritics = $state(false);
	/** The words whose own choice of reduced or full vowels differs from the setting, in the shown text and in Lyrics. */
	const spotInverts = $derived(spotInversions(shown.marks.spot, notationPrefs.reconstitution));
	const lyricsSpotInverts = $derived(spotInversions(doc.lyricsMarks.spot, notationPrefs.reconstitution));

	/** The shown lines with their syllables as they print: the singer's own division of a word, the open-syllable setting, long consonants whole. */
	const effectiveLines = $derived(applyOpenSyllabificationToLines(shown.lines, shown.marks.syllables, doc.openSyllabification));
	const fourthLine = new FourthLine(fourthLines);
	const printedLines = $derived(fourthLine.print(effectiveLines, language, doc.poemSource?.id));
	const glossary = new GlossaryStore();
	const shownGlosses = $derived(resolvedGlosses(effectiveLines, shown.glosses, language, glossary));
	/** What each placed syllable draws in MELODY and INSIGHTS. `drawPairings` divides the words itself, so it takes them as they were transcribed. */
	const drawnUnderlay = $derived(
		drawPairings(placements.shown, placements.lines, {
			openSyllabification: doc.openSyllabification,
			reconstitution: notationPrefs.reconstitution,
			spotReconstitution: lyricsSpotInverts,
			syllableOverrides: doc.lyricsMarks.syllables,
		}),
	);

	/** The drawer widens for a long word, wherever in the three studio tabs the singer is, and not for the reading tabs, which show no word. */
	const drawerWidth = $derived(
		deskControls.width(destination === 'studio' && chosen.word ? calculateDrawerWidth(chosen.word, innerWidth.current) : DRAWER_WIDTH),
	);
	/** Whether the page is scaled to its room. */
	const fitPage = $derived(phoneLayout || deskControls.fits(drawerWidth));

	/* Each closed band of the drawer says what it holds (Dann 2026-09-10). `bandState.ts` words them. */
	const hasResults = $derived(shown.lines.length > 0);
	const wordCount = $derived(shown.lines.reduce((sum, line) => sum + line.words.length, 0));
	const poemLineCount = $derived(verseLineCount(shown.lyrics));
	const pieceStateText = $derived(pieceStateLine(doc.metadata.title, doc.metadata.composer, language));
	const inputStateText = $derived(
		inputStateLine(poemLineCount, wordCount, placements.placedCount, placements.slots.length, ingestedScore !== null, language),
	);
	const notationStateText = $derived(
		notationStateLine({ ...notationPrefs, showStressDiacritics, showTranslations: fourthLine.shown, openSyllabification: doc.openSyllabification }, language),
	);
	const scoreStateText = $derived(
		INCLUDE_MARKUP_INSIGHTS ? scoreStateLine(voice.name, usableReadingCount(voice.formants), VOWELS.length, language) : '',
	);
	/** A blank song that is not stored is not counted until it has words or a score. */
	const repertoireStateText = $derived.by(() => {
		const holdsWork = shown.hasLyrics || shown.hasPoem || doc.source != null;
		return repertoireStateLine(repertoireCount(songRows.length, shelf.holdsOpenSong, holdsWork), language);
	});
	/** The chosen word and its IPA as the page shows it, else how many words on the page ask to be verified. */
	const analysisStateText = $derived.by(() => {
		const { word } = chosen;
		const ipa = word && shownIpaAt(effectiveLines, word.lineIndex, word.wordIndex, notationPrefs, spotInverts);
		return analysisStateLine(word, ipa, countVerifyWords(effectiveLines), language);
	});

	function handleWordClick(word: WordStackData) {
		chosen.word = word;
		raiseControls();
		sections.reveal(BAND_IDS.analysis);
		doors.scrollTo('');
	}

	function handleNotationChange(prefs: NotationPreferences) {
		notationPrefs = prefs;
		remember(NOTATION_PREFS_KEY, JSON.stringify(prefs));
	}
	function handleStressDiacriticsChange(value: boolean) {
		showStressDiacritics = value;
		remember(STRESS_DIACRITICS_KEY, JSON.stringify(value));
	}
	/** The setting takes every word with it, so a word's own division goes. */
	function handleOpenSyllabificationChange(value: boolean) {
		doc.openSyllabification = value;
		doc.lyricsMarks.clearSyllables();
		doc.poemMarks.clearSyllables();
	}
	/** The IPA settings that this device stores: read at the start, and again after an import brings them. */
	function restoreIpaPrefs() {
		fourthLine.restore();
		try {
			const savedPrefs = recall(NOTATION_PREFS_KEY);
			if (savedPrefs) notationPrefs = { ...notationPrefs, ...JSON.parse(savedPrefs) };
			const savedDiacritics = recall(STRESS_DIACRITICS_KEY);
			if (savedDiacritics) showStressDiacritics = JSON.parse(savedDiacritics);
		} catch {
			// what is stored is not JSON: the defaults stand
		}
	}

	/** What belongs to the words on the page and not to the song: the chosen word, the taken note, and Lyrics' marks. */
	function forgetWords() {
		chosen.word = null;
		setCursor(null);
		doc.lyricsMarks.clear();
	}
	/** Clears Lyrics. The score, its placements, and Poem stay. */
	function handleClear() {
		doc.inputText = '';
		transcriber.forget();
		forgetWords();
		doc.glossOverrides = new Map();
		doc.glossAnchors = new Map();
	}
	/** Clears the score, and the header fields it filled that the singer has not edited (Dann 2026-09-03). The words and the placements stay. */
	function handleClearScore(): void {
		arrival.clear();
		restoreSource = null;
		doc.detachSource();
		commitMetadata(clearScoreFilled({ metadata: doc.metadata, fromScore: doc.fromScoreFields }));
	}

	poemOffer.attach({
		doc: () => doc,
		library: poemLibrary,
		put: entry.editPoem,
		setLyrics: entry.setLyrics,
		laid: { get: () => entry.lastLaid, set: (v) => (entry.lastLaid = v) },
		metadata: { get: () => doc.metadata, set: (m) => handleMetadataChange(m) },
	});
	poemQuestion.attach({
		doc: () => doc,
		scoreText: () => scoreText,
		keepsMore: () => library.plural !== undefined,
		put: entry.editPoem,
		setLyrics: entry.setLyrics,
		laid: { get: () => entry.lastLaid, set: (v) => (entry.lastLaid = v) },
		startSong: () => shelf.create(),
	});
	poemJoin.attach(
		joinDeps({
			doc: () => doc,
			setLyrics: entry.setLyrics,
			ingested: () => ingestedScore,
			scoreText: () => scoreText,
			lines: () => transcriber.lines,
			pairings: () => doc.pairings,
			ready: () => isDictionaryReady(loaderState),
			hasScan: () => loupePrint.hasScan(),
		}),
	);
	loupePrint.attach(
		printDeps({
			songId: () => doc.id,
			ingested: () => ingestedScore,
			stored: () => restoreSource,
			line: () => layer.preLine,
			readingLabel: (l) => layer.readingLabelOfLabel(l),
			markupOn: INCLUDE_MARKUP_INSIGHTS,
			show: (id) =>
				goToTab('markup', () => {
					if (isPhone) drawerRaised = false;
					setCursor({ kind: 'entry', id });
					loupeOpen = true;
				}),
		}),
	);

	/* Where the music ends a phrase, read from the transcribed text, never from the field, which changes with every key. The words are transcribed
	   again where that changes, since a phrase's end changes how a word sounds. */
	const transcribedWords = $derived(wordGrid(transcriber.text ?? ''));
	const phraseEnds = $derived(wordScore ? musicPhraseEnds(wordScore, doc.pairings, transcribedWords) : undefined);
	let lastPhraseEndsKey = '';
	$effect(() => {
		const key = phraseEndsKey(phraseEnds);
		untrack(() => {
			if (shouldRerunForPhraseEnds(lastPhraseEndsKey, key, transcriber.text, doc.inputText, transcriber.lines.length > 0)) {
				transcriber.run();
				seats.refresh();
			}
			lastPhraseEndsKey = key;
		});
	});

	$effect(() => {
		if (isDictionaryReady(loaderState)) untrack(() => transcriber.dictionaryArrived());
	});

	/* ── The songs: the list, export and import, and what storage has to say ── */

	let importInputEl = $state<HTMLInputElement | undefined>(undefined);
	const storage = new StorageNotices(
		{
			doc: () => doc,
			language: () => language,
			seats: () => seats,
			export: () => exchange.export([doc.id]).then(() => exchange.error),
		},
		opened,
	);
	$effect(() => storage.readWhenFull());
	$effect(() => storage.forgetWhenSaved());
	$effect(() => storage.markSeen(sections.has(BAND_IDS.repertoire) && (phoneLayout ? drawerRaised : !deskControls.hidden)));

	const shelf: SongShelf = new SongShelf(library, !!opened?.libraryClosed, questions, {
		doc: () => doc,
		language: () => language,
		waitingNames: withWaitingNames,
		leaving: () => undoHistory.clear(),
		show(next, source) {
			forgetWords();
			arrival.clear();
			transcriber.forget();
			restoreSource = restoreFrom(source);
			doc = next;
		},
		shown: () => transcriber.join('boot'),
		foldList: () => sections.fold(BAND_IDS.repertoire),
		revealList: () => {
			deskControls.show(); // the list's row says why a song cannot be read
			sections.reveal(BAND_IDS.repertoire);
		},
		revealInput: () => sections.reveal(BAND_IDS.input),
		export: (id) => void exchange.export([id]),
		forget: forgetArrivals,
		notes: () => storage.inLibrary,
		stillRefused: () => storage.stillRefused,
	});
	// A visit starts with a phone's drawer down, which would hide the row that says a song cannot be read. Raising it writes history, so it waits for the router.
	afterNavigate(({ type }) => {
		if (type === 'enter' && phoneLayout && shelf.unread) drawerRaised = true;
	});
	const songRows = $derived(shelf.rows);

	const exchange = new SongExchange(library, questions, {
		doc: () => doc,
		language: () => language,
		save: saveThroughLink,
		settingsArrived(kept) {
			if (kept.glossaryAdded > 0) glossary.reload();
			if (kept.voicesChanged) voiceEpoch += 1;
			if (kept.ipaApplied) restoreIpaPrefs();
		},
		reload: () => location.reload(),
		added: () => shelf.refresh(),
	});

	/** The stored score, which the uploader reads again once for each song that is opened. The document knows about its file and never holds it. */
	function restoreFrom(source: SourceBytes | null) {
		return source && { fileName: source.fileName, bytes: source.bytes, reading: source.reading ?? null };
	}
	let restoreSource = $state(restoreFrom(opened?.source ?? null));
	/** It is built again for each song, and is absent where MELODY is left out of the build. */
	let uploaderEl = $state<ScoreUploader | null>(null);

	/* ── The song's header ── */

	/** The singer's edit: a field they change is no longer marked as the score's. */
	function handleMetadataChange(meta: SongMetadata) {
		const kept = dropTagsForEdits(doc.metadata, meta, doc.fromScoreFields);
		if (kept !== doc.fromScoreFields) doc.fromScoreFields = kept;
		doc.metadata = meta;
		nameIfUnnamed();
	}
	/** The score's: its marks are set after the fields, so this write does not take them off. */
	function commitMetadata(next: MetadataState) {
		handleMetadataChange(next.metadata);
		doc.fromScoreFields = next.fromScore;
	}
	function handleRevertToScoreHeader() {
		const header = ingestedScore?.result.score.workMetadata;
		if (header) commitMetadata(revertToScoreHeader({ metadata: doc.metadata, fromScore: doc.fromScoreFields }, header));
	}
	/**
	 * Names a song after its header, its file, or its first words, as they arrive. A name that the singer chose is theirs (`followName`). A song that
	 * cannot be written is not named.
	 */
	function nameIfUnnamed(): void {
		if (doc.readOnly) return;
		const named = followName({ ...doc.toRecord(), source: doc.source }, shelf.songs); // `toRecord` gives the file as last saved
		if (named) Object.assign(doc, { name: named.name, namedBy: named });
	}

	/** An arranger in the score's header, and the format it was found in. */
	const arrangerProvenance = $derived.by(() => {
		const arranger = ingestedScore?.result.score.workMetadata?.arranger;
		if (!ingestedScore || !arranger) return null;
		const format = ingestedScore.provenance.format === 'mnx' ? 'MNX' : 'MusicXML';
		return `${t('meta.arrAbbr', language)} ${arranger} · ${t('meta.detectedFrom', language)} ${format}`;
	});

	/* ── The language ── */

	/** The page fades out, changes, and fades in, where there are words to change. */
	let viewBreathClass = $state('');
	function breathe(change: () => void) {
		viewBreathClass = 'breath-out';
		setTimeout(() => {
			change();
			viewBreathClass = 'breath-in';
			setTimeout(() => (viewBreathClass = ''), 300);
		}, 150);
	}
	function handleLanguageChange(lang: Language) {
		const change = () => {
			language = lang;
			remember(LANGUAGE_KEY, lang);
			if (hasResults && doc.inputText.trim() !== '') transcriber.run(); // the meanings are in the chosen language
		};
		if (hasResults) breathe(change);
		else change();
	}
	/* A screen reader reads the page in the language it names. The served page says English until the device's choice is known. */
	$effect(() => {
		document.documentElement.lang = language;
	});

	/* ── The tabs, and the headings of LEARN and GUIDE ── */

	$effect(() => syncPageTitle(doc, activeTab, language));

	/** Where a tap is taking the singer, until the screen has changed a frame later: a second tap, or Back, starts from there. */
	let headedFor: TabId | null = null;
	function showTab(tab: TabId) {
		({ destination, studioDocument } = surfaceFor(tab));
		if (headedFor === tab) headedFor = null;
		remember(ACTIVE_TAB_KEY, tab);
	}
	/** The screen blends into the next one. What must follow the change goes in `then` (`blend.ts`). */
	function goToTab(tab: TabId, then: () => void = () => {}, fromHistory = false) {
		const from = headedFor ?? activeTab;
		if (tab === from) return headedFor ? blend(then) : then();
		if (!fromHistory) writeTab({ destination: surfaceFor(from).destination, tab: from }, surfaceFor(tab).destination); // at once, so Back stays in Ilya
		headedFor = tab;
		const change = () => {
			showTab(tab);
			then();
		};
		blend(change, tab === 'learn' || tab === 'guide' ? () => fetchDocument(tab) : undefined);
	}

	/** The first page. Ilya's name in the header opens it. */
	const first = new FirstSteps({ songCount: () => opened?.pointer.songCount ?? 0, inStudio: () => destination === 'studio', goToTab, openInput: doors.input, openVoice: () => (hasAnyReadings(voice.formants) ? doors.voiceBand() : doors.opening()) });

	/** The heading in view, which the table of contents marks. */
	let activeHeadingId = $state<string | null>(null);
	/** LEARN and GUIDE load when they are opened. Each time one is ready, its headings are watched anew. */
	let readingContentEpoch = $state(0);
	function handleHeadingNavigate(id: string) {
		activeHeadingId = id;
		writeHeading(destination, id);
		scrollToAnchor(id);
	}
	/** The address names a heading. An older name is read as its new one, and the address then shows the new one. */
	function handleHashNavigation() {
		const saved = window.location.hash.slice(1);
		const hash = currentGuideAnchor(saved);
		if (hash !== saved) history.replaceState(null, '', `#${hash}`);
		if (!hash) return;
		activeHeadingId = hash;
		scrollToAnchor(hash);
	}
	function handleReadingContentReady() {
		readingContentEpoch++;
		handleHashNavigation();
	}
	$effect(() => {
		if (readingArrival.id) activeHeadingId = readingArrival.id;
	});
	$effect(() => {
		void readingContentEpoch;
		if (destination === 'studio' || !mainContentEl) return;
		void screensBehind(destination); // the headings behind the opening arrive a moment later
		const headings = mainContentEl.querySelectorAll('[id^="learn-"], [id^="guide-"]');
		if (headings.length === 0) return;
		const observer = new IntersectionObserver(
			(entries) => {
				const [topmost] = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
				if (topmost) activeHeadingId = topmost.target.id;
			},
			{ root: mainContentEl, rootMargin: '-25% 0px -60% 0px', threshold: 0 },
		);
		headings.forEach((h) => observer.observe(h));
		return () => observer.disconnect();
	});

	/* ── The start ── */

	let updateDismissed = $state(false);
	let updateOffline = $state(false);
	onMount(() => startUpdateChecks({ check: updated.check, win: window, doc: document }));

	onMount(() => {
		storage.arrive();
		void shelf.refresh();

		function measureWindow() {
			deskControls.viewWidth = window.innerWidth;
			phoneLayout = !isDeskLayout(window.innerWidth);
			sections.exclusive = phoneLayout;
			isPhone = phoneLayout && Math.min(window.innerWidth, window.innerHeight) < 768; // a short laptop window is not a phone
			phonePortrait = window.innerHeight >= window.innerWidth;
		}
		measureWindow(); // before the open bands come back: the phone's layout keeps one of them
		try {
			language = firstLanguage(localStorage.getItem(LANGUAGE_KEY), navigator.languages);
			firstSuccess = pastFirstSuccess(localStorage.getItem(FIRST_SUCCESS_KEY), opened?.pointer.songCount ?? 0);
			readingView.restore(localStorage);
			deskControls.restore(localStorage);
			restoreIpaPrefs();
			({ destination, studioDocument } = restoreSurface(localStorage.getItem(ACTIVE_TAB_KEY)));
			sections.restore(localStorage.getItem(OPEN_STATIONS_KEY), phoneLayout);
			if (repertoireOpensOnArrival(phoneLayout, opened?.pointer.songCount ?? 0)) sections.open([BAND_IDS.repertoire]);
		} catch {
			// this browser keeps no storage: the defaults stand
		}
		shelf.revealUnread();
		first.offer();
		transcriber.join('boot');
		void loadDictionary({ onStateChange: (state) => (loaderState = state) });

		window.addEventListener('resize', measureWindow);
		const detachHistory = attachAppHistory({
			destination: () => (headedFor ? surfaceFor(headedFor).destination : destination),
			drawerRaised: () => drawerRaised,
			lowerDrawer: () => {
				drawerEntry = false;
				drawerRaised = false;
			},
			showTab: (tab, moved) => (moved ? showTab(tab) : goToTab(tab, undefined, true)),
		});
		handleHashNavigation();
		return () => {
			window.removeEventListener('resize', measureWindow);
			detachHistory();
			transcriber.cancelPause();
		};
	});
</script>

<svelte:window
	on:keydown={handleCorrectionKey}
	on:click={handlePageTap}
	on:pointerdown={(e) => swipe.down(e)}
	on:pointerup={(e) => swipe.up(e)}
	on:pointercancel={(e) => swipe.cancel(e)}
/>

<div class="screen-only">
	<HeaderBar {language} {activeTab} onlanguagechange={handleLanguageChange} onhome={first.show} onvoice={first.voice} voiceQuiet={isPersonal(voice.formants)} covered={phoneLayout && drawerRaised} controlsShown={phoneLayout ? undefined : !controlsHidden} ontogglecontrols={() => deskControls.toggle(localStorage)} />
	<WelcomeSheet {language} onlanguagechange={handleLanguageChange} onbegun={first.offer} />
	{#if first.open}<FirstSheet {language} onclose={first.close} ongo={first.go} />{/if}
	<!-- A phone gets no filter: iOS does not know `.ilya` and would grey out every file of the singer's. -->
	<input
		type="file"
		accept={isPhone ? undefined : '.ilya'}
		bind:this={importInputEl}
		class="binder-input"
		tabindex="-1"
		aria-hidden="true"
		onchange={(e) => {
			const input = e.currentTarget;
			const file = input.files?.[0];
			input.value = '';
			if (file) void exchange.import(file);
		}}
	/>
	<QuestionDialog {questions} />
	<InstallPrompt {language} ready={firstSuccess} phone={isPhone && phonePortrait} busy={phoneLayout && drawerRaised} />
</div>
{#snippet scanBanner(key: ScanNoticeKey, arg: string)}
	{#if !scanBanners.isDismissed(key, arg)}
		<ScanBanner
			noticeKey={key}
			{arg}
			{language}
			onbar={(bar) => loupePrint.goto(bar)}
			ondismiss={() => scanBanners.dismiss(key, arg)}
		/>
	{/if}
{/snippet}

<!-- The desk is painted once, under the drawer and the paper. -->
<div class="app-content tab-{activeTab} {viewBreathClass}" class:controls-hidden={controlsHidden}>
	<Drawer
		width={drawerWidth}
		hidden={controlsHidden}
		raised={drawerRaised}
		{phoneLayout}
		{language}
		{destination}
		{activeTab}
		{activeHeadingId}
		takeoverActive={doors.calibrating}
		onexittakeover={doors.exit}
		{sections}
		repertoireState={repertoireStateText}
		pieceState={pieceStateText}
		pieceFromScore={doc.fromScoreFields.has('title')}
		inputState={inputStateText}
		analysisState={analysisStateText}
		analysisOpenState={verifyCountLine(countVerifyWords(effectiveLines), language)}
		scoreState={scoreStateText}
		ontogglepull={() => (drawerRaised = !drawerRaised)}
		revealRequest={doors.scrollRequest}
		revealTarget={doors.scrollTarget}
		gesturesBlocked={loupeOpen}
		ontabchange={goToTab}
		onheadingnavigate={handleHeadingNavigate}
	>
		{#snippet metadataBody()}
			<MetadataFields
				metadata={doc.metadata}
				{language}
				onchange={handleMetadataChange}
				fromScore={doc.fromScoreFields}
				onrevert={ingestedScore?.result.score.workMetadata ? handleRevertToScoreHeader : undefined}
			/>
			{#if arrangerProvenance}
				<p class="markup-provenance" title={arrangerProvenance}>{arrangerProvenance}</p>
			{/if}
		{/snippet}
		{#snippet voiceTakeover()}
			{#if INCLUDE_MARKUP_INSIGHTS}
				<div class="takeover-panel">
					{#key voiceEpoch}
						<CalibrationWizard
							{language}
							takeoverVisible={doors.calibrating}
							openRequest={doors.request}
							onComplete={doors.exit}
							onSeamChange={(s) => (doors.seam = s)}
							onLeave={doors.left}
							onVoiceChange={(v) => (voice = v)}
							onOpenLearnNote={() =>
								blend(() => {
									doors.exit(); // first, since LEARN has another drawer
									goToTab('learn');
									handleHeadingNavigate('learn-u3-note-o');
								})}
						/>
					{/key}
				</div>
			{/if}
		{/snippet}
		{#snippet repertoireGroup()}
			<RepertoirePanel
				{language}
				onexport={() => void exchange.export([doc.id])}
				onimport={() => importInputEl?.click()}
				onexportall={() => void exchange.export(songRows.map((row) => row.id), true)}
				notices={exchange.notices}
				holdsMore={voice.name !== undefined || glossary.size > 0}
				songLibrary={shelf.list}
				{sections}
			/>
		{/snippet}
		{#snippet inputGroup()}
			<IntakePanel
				inputText={shown.lyrics}
				songId={doc.id}
				poemText={doc.publishedPoem}
				onpoemedit={entry.typePoem}
				onclearpoem={entry.clearPoem}
				poemDerived={shown.lent !== ''}
				{loaderState} carriesWork={doc.lyricsCarryWork}
				transcribeError={transcriber.error}
				{language}
				oninput={entry.typeLyrics}
				onflush={() => transcriber.flush()}
				onclear={handleClear}
				{wordCount}
				lineCount={poemLineCount}
				{hasResults}
				score={ingestedScore ? { fileName: ingestedScore.fileName } : null}
				poemFromScore={shown.lent !== '' || seats.holdsScoreWords}
				onfile={(file) => void uploaderEl?.take(file)}
				onclearscore={handleClearScore}
				keyRuler={INCLUDE_MARKUP_INSIGHTS ? keyRuler : undefined}
			>
				{#snippet sourceScore()}
					{#if INCLUDE_MARKUP_INSIGHTS}
						{#key doc.id}
							<ScoreUploader
								bind:this={uploaderEl}
								{language}
								restore={restoreSource}
								oningested={(ingested, file, origin, scan) => {
									void arrival.receive(ingested, file, origin, scan);
									if (origin === 'upload') {
										succeeded();
										stepAside();
									}
								}}
								onreading={(reading) =>
									restoreSource && doc.keepReading(storedWithReading(doc.id, restoreSource, doc.source, reading), reading)}
								onpoem={(text) => entry.poemPage(text)}
								{loaderState}
								{loupeOpen}
								songId={doc.id}
							/>
						{/key}
						{@const origin = ingestedScore?.result.score.source.origin}
						{#if readerNoticeKey(origin)}{@render scanBanner('upload.banner.reader', '')}{/if}
						{#if otherLinesKey(ingestedScore?.result.warnings)}{@render scanBanner('upload.banner.otherLines', '')}{/if}
						{#if arrival.notice}{@render scanBanner(arrival.notice.key, arrival.notice.arg)}{/if}
						{#if ingestedScore?.chorus}<ChorusNote {language} bar={ingestedScore.chorus.from} kept={doc.keepChorus} onchoose={(keep) => void arrival.chooseChorus(keep)} />{/if}
					{/if}
				{/snippet}
			</IntakePanel>
		{/snippet}
		{#snippet analysisGroup()}
			<AnalysisStation {loaderState} {language} showInspector={chosen.word !== null}>
				{#snippet consoleContent()}
					{#if chosen.word}
						{@const wordKey = chosen.key!}
						<InspectorPanel
							word={chosen.word}
							{language}
							{notationPrefs}
							openSyllabification={doc.openSyllabification}
							{showStressDiacritics}
							syllableOverride={shown.marks.syllables.get(wordKey) ?? null}
							spotReconstituted={spotInverts.has(wordKey)}
							rhymeSetAside={shown.marks.rhyme.has(wordKey)}
							onrhymetoggle={edits.toggleRhyme}
							promotedFromClitic={shown.marks.stress.get(wordKey)?.promotedFromClitic ?? false}
							yoCharToggles={shown.marks.yoOf(wordKey)}
							onspotrecontoggle={edits.toggleSpot}
							onstressassign={edits.assignStress}
							onstressrevert={() => edits.assignStress(null)}
							onyochartoggle={edits.toggleYo}
							onsyllableoverride={(override) => edits.setSyllables(chosen.word!.lineIndex, chosen.word!.wordIndex, override)}
							onsyllableoverrideclear={() => edits.setSyllables(chosen.word!.lineIndex, chosen.word!.wordIndex, null)}
							onreset={edits.reset}
							onreading={edits.chooseReading}
							glossEdit={shown.glosses.get(wordKey)}
							gloss={shownGlosses.get(wordKey)}
							{glossary}
							offerScope={`${doc.id}|${wordKey}`}
							song={pieceStateText}
							onglossoverride={edits.setGloss}
						/>
					{/if}
				{/snippet}
			</AnalysisStation>
			<NotationFields
				{notationPrefs}
				{showStressDiacritics}
				showTranslations={fourthLine.shown}
				openSyllabification={doc.openSyllabification}
				{language}
				onnotationchange={handleNotationChange}
				onstressdiacriticschange={handleStressDiacriticsChange}
				onopensyllabificationchange={handleOpenSyllabificationChange}
				ontranslationschange={fourthLine.show}
				expanded={sections.has(STATION_IDS.notation)}
				onexpandedchange={() => sections.toggle(STATION_IDS.notation)}
				changed={notationStateText}
			/>
		{/snippet}
		{#snippet scoreGroup()}
			{#if INCLUDE_MARKUP_INSIGHTS}
				<div class="station">
					<div class="station-body">
						<VoicePane
							{language}
							seam={doors.seam}
							voiceType={voice.type}
							usable={usableReadingCount(voice.formants)}
							core={stableCore(voice.formants)}
							hasStoredReading={hasAnyReadings(voice.formants)}
							restWorkedOut={finishEarlyState(voice.formants, voice.type?.voiceType).kind === 'work-out'}
							synthetic={SYNTHETIC_VOWELS.filter((v) => !isSung(voice.formants[v]))}
							onopen={doors.voice}
							{sections}
							characteristics={voice.characteristics}
							intake={voice.intake}
						/>
					</div>
				</div>
				<div class="group-notices">
					{#if ingestedScore && orphanCount > 0}<p>{fillSlots(t('notation.orphans', language), [orphanCount])}</p>{/if}
					{#if storage.lostSyllables}<p><IlyaName text={storage.lostSyllables} /></p>{/if}
				</div>
			{/if}
		{/snippet}
	</Drawer>
	<main
		class="main-content tab-{activeTab}"
		class:reading-mode={destination !== 'studio'}
		class:loupe-up={loupeOpen}
		bind:this={mainContentEl}
		tabindex="0"
		inert={phoneLayout && drawerRaised}
	>
		<ReadingWait {activeTab} {language} />
		<DeskHead {activeTab} {language} ontabchange={goToTab} />
		{#if destination === 'studio' && studioDocument === 'text'}
			{#snippet transcriptionPaper()}
				{#if shown.differ}<TextSourceLine {language} witness={shown.which} />{/if}
				<Paper
					lines={printedLines}
					witness={shown.named}
					{notationPrefs}
					{language}
					metadata={doc.metadata}
					pageSize={paperSize.current}
					phoneLayout={fitPage}
					{showStressDiacritics}
					showTranslations={fourthLine.shown}
					spotReconstitution={spotInverts}
					glossOverrides={shownGlosses}
					mutedWords={shown.muted}
					onwordclick={handleWordClick}
					selectedKey={chosen.key}
					emptyNotice={emptyTextNotice(shown.text, loaderState)}
					onopeninput={doors.input}
				/>
			{/snippet}
			{#if phoneLayout}
				<!-- The view that is not shown leaves the stage and keeps its size: the header measures itself, and `display: none` measures 0. -->
				<div class="portrait-stage">
					<div class="stage-page" class:offstage={portraitView === 'aid'} inert={portraitView === 'aid'}>
						{#if effectiveLines.length > 0}
							<button class="portrait-action" type="button" onclick={() => chooseView('aid')}
								>{t('aid.label', language)}<span class="portrait-action-chevron" aria-hidden="true">&rsaquo;</span></button
							>
						{/if}
						{@render transcriptionPaper()}
					</div>
					{#if effectiveLines.length > 0}
						<div class="stage-aid" class:offstage={portraitView === 'page'} inert={portraitView === 'page'}>
							<ReadingAid
								lines={printedLines}
								{notationPrefs}
								{language}
								{showStressDiacritics}
								showTranslations={fourthLine.shown}
								spotReconstitution={spotInverts}
								glossOverrides={shownGlosses}
								onreturn={() => chooseView('page')}
								phone={isPhone && phonePortrait}
								onwordclick={handleWordClick}
								selectedKey={chosen.key}
							/>
						</div>
					{/if}
				</div>
			{:else}
				{@render transcriptionPaper()}
			{/if}
		{:else if destination === 'studio' && studioDocument === 'insights'}
			<InsightsPane
				phoneLayout={fitPage}
				pageSize={paperSize.current}
				formants={voice.formants}
				characteristics={voice.characteristics}
				intake={voice.intake}
				voiceName={voice.name}
				voiceUpdatedAt={voice.updatedAt}
				voiceType={voice.type}
				{language}
				ingested={correctedScore}
				scoreTitle={doc.metadata.title}
				composer={doc.metadata.composer}
				poet={doc.metadata.poet}
				transcribedLines={transcriber.lines}
				pairings={placements.shown}
				{drawnUnderlay}
				openSyllabification={doc.openSyllabification}
				onaddrange={() => doors.station('describe', 'range')}
				links={{
					shares: doors.hasVoice ? () => doors.station('insights') : undefined,
					record: () => doors.voice('record'),
					recordKey: recordDoorKey(usableReadingCount(voice.formants)),
					input: doors.input,
					voice: doors.voiceBand, passaggi: () => doors.station('describe', 'passaggi'), learn: (id) => { goToTab('learn'); handleHeadingNavigate(id); },
				}}
				{keyRuler}
				octaveReading={doc.octaveReading}
				ontoggleoctave={clefUi.toggle}
				tempoChoice={doc.tempo}
				ontempo={tempoUi.openControl}
			/>
		{:else if destination === 'studio'}
			<MelodyHints
				{language}
				{arrival}
				wordless={doc.inputText.trim() === '' && !shown.hasPoem}
				keepChorus={doc.keepChorus}
				onpoem={() => {
					inputViews.show('poem');
					doors.input();
				}}
			/>
			<MelodyPane
				phoneLayout={fitPage}
				pageSize={paperSize.current}
				transcribedLines={transcriber.lines}
				pairings={placements.shown}
				{drawnUnderlay}
				blankUnderlay={placements.blank}
				onnotepick={handleNotePick}
				selectedEventId={versePlace.pageId(selectedEventId)}
				formants={voice.formants}
				voiceName={voice.name}
				characteristics={voice.characteristics}
				{language}
				ingested={correctedScore}
				scoreTitle={doc.metadata.title}
				composer={doc.metadata.composer}
				poet={doc.metadata.poet}
				voiceType={voice.type?.voiceType}
				voiceTypeChoice={voice.type}
				{notationPrefs}
				openSyllabification={doc.openSyllabification}
				{showStressDiacritics}
				onpagesdrawn={handlePagesDrawn}
				{keyRuler}
				octaveReading={doc.octaveReading}
				ontoggleoctave={clefUi.toggle}
				tempoChoice={doc.tempo}
				links={{ input: doors.input, voice: doors.voiceBand }}
			/>
		{:else}
			<ReadingPaper {language}>
				{#snippet content()}
					<ReadingDocument which={destination === 'learn' ? 'learn' : 'guide'} {language} onready={handleReadingContentReady} />
				{/snippet}
			</ReadingPaper>
		{/if}
		<TempoControl {language} />
		{#if destination === 'studio'}
			<div class="sheet-print">
				<button class="sheet-print-btn" type="button" onclick={() => window.print()}>
					{t('input.print', language)}
				</button>
			</div>
		{/if}
	</main>
</div>
{#snippet loupeCorrections()}
	<CorrectionSurface
		open={loupeOpen}
		{language}
		readout={readoutLine}
		selectedBase={verbs.selectedBase}
		selectedDotted={verbs.selectedDotted}
		shiftDisabled={placements.cannotShift}
		ondismiss={dismissLoupe}
		onwalk={handleMove}
		onbase={handleDurationCell}
		ondot={handleDotCell}
		onstep={handleStep}
		onoctave={handleOctave}
		onsemitone={handleSemitone}
		onaccidental={handleAccidental}
		ondelete={handleDeleteNote}
		onshift={placements.shift}
		onmelisma={placements.sustain}
		selectedMelisma={placements.isMelisma}
		melismaDisabled={placements.cannotSustain}
		{inGap}
		armedBase={verbs.armedBase}
		armedDots={verbs.armedDots > 0}
		arrivalName={gapAnchorName}
		selectedIsRest={verbs.selectedIsRest}
		selectedTied={verbs.selectedTied}
		tieAvailable={verbs.tieAvailable}
		onrest={handleRest}
		ontie={handleTie}
		onrestore={handleRestoreNote}
		grace={verbs.graceCells}
		marks={verbs.markCells}
		parens={verbs.parensCell}
		restoreAvailable={verbs.restoreAvailable}
		placed={placements.placedCount}
		total={placements.slots.length}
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
		measureLabel={heldMeasureLabel}
		noteLine={loupeNoteLine}
		measureIndex={heldMeasureIndex}
		ownIds={held.ids}
		{selectedEventId}
		gapAfter={stationCursor.gapAfter}
		revision={pageRevision}
		bundle={bundleForVerse(loupeBundle, versePlace.place)}
		{language}
		fill={heldFill}
		meter={heldMeter}
		onpick={(id) => setCursor({ kind: 'entry', id })}
		positions={held.positions}
		onpickgap={handleLoupePickGap}
		dockInset={phoneLayout || controlsHidden ? 0 : drawerWidth}
		{isPhone}
		slots={placements.verseSlots}
		pairings={placements.versePairings}
		onplace={placements.put}
		placement={placements.controls}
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
<SaveNotice notices={storage.overPage} {language} onexport={storage.offersExport ? storage.export : undefined} onclose={storage.close} />
<!-- Not while a save is refused: Refresh loads the page again, and the work is stored nowhere. -->
{#if updated.current && !updateDismissed && !doors.calibrating && !storage.refused}
	<div class="update-toast screen-only" role="status">
		<span class="update-toast-text"><IlyaName text={t(updateOffline ? 'update.offline' : 'update.notice', language)} /></span>
		<!-- A plain reload can bring back the stored old version, so the store is emptied first, once the site answers. -->
		<button class="update-toast-action" onclick={async () => (updateOffline = (await refreshToNewVersion()) === 'offline')}>
			{t('update.action', language)}
		</button>
		<button class="update-toast-dismiss" aria-label={t('update.dismiss', language)} onclick={() => (updateDismissed = true)}>×</button>
	</div>
{/if}

<style>
	.group-notices {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
		margin: 0 var(--space-16);
	}

	.takeover-panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
	}

	.takeover-panel :global(:focus-visible) {
		outline-color: var(--rose-jewel);
	}

	/* One line whatever the header holds: some carry a site's whole credit (Dann 2026-07-13). */
	.markup-provenance {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-2);
		color: var(--ink-tertiary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Not `display: none`: some browsers refuse to open a file input that has it. */
	.binder-input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		pointer-events: none;
	}
	/* `--desk-fill` is the desk's colour, one hue for each working surface (Dann 2026-08-19). The drawer inherits it on a phone. */
	.app-content {
		display: flex;
		flex: 1;
		overflow: hidden;
		--desk-fill: var(--desk-surface);
		background-color: var(--desk-fill);
	}
	.main-content {
		scroll-padding-bottom: 64px; /* a control reached with Tab stops above the drawer's pull */
		flex: 1;
		overflow-y: auto;
		padding: var(--space-32);
		display: flex;
		flex-direction: column;
		align-items: center;
		background-color: transparent;
		transform: none;
		/* The desk head and Print take the sheet's width, so all three share one left edge. */
		--sheet-width: 816px;
		/* The desk head covers this much above itself when it sticks, so it follows the top padding everywhere. */
		--desk-pad-top: 2rem;
	}

	/* `DESK_PADDING_NARROW` in `layout.ts`. */
	@media (min-width: 1024px) and (max-width: 1399px) {
		.main-content {
			padding-inline: var(--space-24);
		}
	}

	/* Print stands on the desk under the sheet, flush with its left edge (Dann 2026-08-21), in the dress of the tabs over the sheet. */
	.sheet-print {
		align-self: center;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--sheet-width, 816px);
		display: flex;
		justify-content: flex-start;
		padding-top: var(--space-8);
	}

	.sheet-print-btn {
		border: 1px solid var(--ink-primary);
		border-radius: 999px;
		background: transparent;
		color: var(--ink-primary);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: var(--space-8) var(--space-8);
		cursor: pointer;
	}

	/* A tap on iOS leaves `:hover` on until the next tap elsewhere. */
	@media (hover: hover) {
		.sheet-print-btn:hover {
			background: rgba(var(--ink-primary-rgb), 0.06);
		}
	}

	.sheet-print-btn:focus-visible {
		outline: 2px solid var(--ink-primary);
		outline-offset: 2px;
	}

	@media print {
		.sheet-print {
			display: none;
		}
	}

	@media (max-width: 1023px) {
		.sheet-print {
			padding-top: var(--portrait-gutter);
		}
	}

	.app-content.tab-text {
		--desk-fill: var(--sage-desk);
	}

	.app-content.tab-learn {
		--desk-fill: var(--paper-cream);
	}

	.app-content.tab-guide {
		--desk-fill: var(--paper-cream);
	}

	.app-content.tab-insights {
		--desk-fill: var(--rose-desk);
	}

	.app-content.tab-markup {
		--desk-fill: var(--lavender-desk);
	}

	.main-content.reading-mode {
		transform: none;
		justify-content: flex-start;
	}

	/* While the Loupe is up the page fades a little and takes no taps. Nothing moves. */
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

	@media print {
		.main-content :global(.paper-fit),
		.main-content.loupe-up :global(.paper-fit) {
			opacity: 1 !important;
			transition: none !important; /* else it prints in mid-fade */
		}
	}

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
	@media (prefers-reduced-motion: reduce) {
		:global(.breath-out),
		:global(.breath-in) {
			animation: none !important;
		}
		.main-content {
			transition: none !important;
		}
	}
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

	/* No scroll reaches a negative place. */
	.offstage {
		position: absolute;
		top: 0;
		left: -100000px;
		width: 100%;
	}

	.portrait-action {
		flex: 0 0 auto;
		align-self: stretch;
		margin: 0 0 var(--space-16);
		border: none;
		border-radius: 0;
		background: var(--sage-jewel);
		color: var(--paper-cream);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		padding: var(--space-16) 0;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		touch-action: manipulation;
	}

	.portrait-action-chevron {
		margin-left: 0.4em;
	}

	.portrait-action:focus-visible {
		outline: 2px solid var(--paper-cream);
		outline-offset: -4px;
	}

	/* Whichever view is on the screen, the page is what prints. */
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
	/* The phone's layout: `layout.ts` owns the width, since CSS cannot name a breakpoint. */
	@media (max-width: 1023px) {
		.app-content {
			position: relative;
			height: 100vh;
			overflow: hidden;
		}

		.main-content {
			height: 100%;
			overflow: auto;
			padding: var(--space-16) var(--portrait-gutter);
			width: 100%;
			align-items: flex-start;
			-webkit-overflow-scrolling: touch;
			transform: none;
			--desk-pad-top: 1rem;

			padding-bottom: calc(var(--pull-height) + var(--space-8));
		}
	}

	/* A set width, so that the pill keeps its shape when the French line wraps. */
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
		gap: var(--space-12);
		padding: var(--space-8) var(--space-16) var(--space-8) var(--space-16);
		background: #faf7f2;
		border: 2px solid var(--stone-300);
		border-radius: 999px;
		box-shadow: 0 4px 16px rgba(40, 38, 35, 0.18);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}
	.update-toast-text {
		flex: 1 1 auto;
		min-width: 0;
	}

	.update-toast-action {
		flex: 0 0 auto;
		border: none;
		border-radius: 999px;
		padding: var(--space-4) var(--space-16);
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
		color: var(--ink-secondary);
		font-size: var(--text-4);
		line-height: 1;
		cursor: pointer;
		padding: var(--space-4);
	}

	/* Clear of the drawer's pull. */
	@media (max-width: 767px) {
		.update-toast {
			bottom: calc(var(--pull-height) + 0.75rem);
		}
	}

	@media print {
		.update-toast {
			display: none;
		}
	}
</style>
