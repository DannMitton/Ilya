<script lang="ts">
	/**
	 * The MELODY page: a fixed letter-size sheet with the same `TitleHeader` and `PageFooter` as TEXT, holding the singer's
	 * score with its acoustic marks. The drawer holds the controls; this page displays and prints.
	 *
	 * With no score it draws the blank state (Dann 2026-11-19, `docs/sessions/ratified-blank-state-blurbs_2026-11-19.md`):
	 * `BlankState` says what MELODY is for and what it still needs, and `melody/blank-notes.ts` holds what each voice state asks.
	 *
	 * The title line belongs to the song. The line beneath it names the voice (`subtitle.ts`).
	 *
	 * The wizard in the drawer owns the profile store and publishes the active voice's name and readings through the page
	 * shell; this pane only reads. Stored readings are what the singer sang, never an estimate, so the counts here are counts
	 * of what was sung.
	 */
	import { onMount, untrack } from 'svelte';
	import TitleHeader from '$lib/components/Paper/TitleHeader.svelte';
	import PageFooter from '$lib/components/Paper/PageFooter.svelte';
	import RunningHeader from '$lib/components/Paper/RunningHeader.svelte';
	import { PAGE_SIZES, MARGINS, FOOTER_FALLBACK, HEADER_HEIGHTS_AT_LETTER, blankFrame, pageFrame, formatRunningHeader } from '$lib/page-config';
	import PageFit from '$lib/components/Paper/PageFit.svelte';
	import type { LineData, PageSize } from '$lib/types';
	import { withSingerTempo } from '$lib/tempo/singer-tempo';
	import type { OctaveReading, TempoChoice } from '$lib/library/types';
	import { singersReading } from '$lib/score/clef-choice';
	import { t, tv, type Language } from '$lib/i18n';
	import { isPersonal, isSung, stableCore } from '$lib/voice/engine/sung';
	import { TOUR_ORDER } from '$lib/voice/tour';
	import type { Vowel, CalibratedFormant, VoiceCharacteristics } from '$lib/voice/engine/types';
	import { buildMelodyLegend } from '$lib/melody/legend';
	import {
		analyzeScore,
		renderScoreOf, sourceIdOf,
		scoreInPerformanceOrder,
		chooseClef,
		type UnderlayChannels,
	} from '@ilya/score-parser';
	import { keptPages } from './melody-keep';
	import TranspositionRuler from './TranspositionRuler.svelte';
	import { rulerOpening } from './transposition-ruler';
	import type { TranspositionRulerState } from './transposition-ruler-state.svelte';
	import BlankState from '$lib/components/Paper/BlankState.svelte';
	import { askKey } from '$lib/blank-state';
	import { melodyAsk, melodyNotes } from './blank-notes';
	import type { LoupeRenderBundle } from '$lib/score/loupe-render-bundle';
	import type { IngestedScore } from '$lib/score/ingestion/ingest';
	import { buildUnderlayResolvers } from '$lib/score/vowel-resolver';
	import { withPairedVowel, type PairingMap, type DrawnUnderlay } from '$lib/score/pairings';
	import type { NotationPreferences } from '@ilya/phonology';
	import { resolveAdvice } from '$lib/analysis/advice-resolver';
	import { buildVoiceProfileSnapshot, isBroadAnalysis } from '$lib/analysis/analyze-score-adapter';
	import { composeBroadNote } from '$lib/analysis/broad-note';
	import { placeholderLine, placeholderVowels } from '$lib/analysis/placeholder-line';
	import { profileSubtitle } from './subtitle';
	import { loadNotationFont, type LoadedNotationFont } from '$lib/score/notation-fonts';
	import { drawCrossingRings, selectionAnchor } from '$lib/score/crossing-ring';
	import { entryGroup, RING_RADIUS, ringBox } from '$lib/score/selection-ring';
	import { ENGRAVING_DEFAULTS, type EngravingValues } from '$lib/score/engraving';
	import { verseOneChannels } from './verse-words';
	import { melodyWatch, sungSearchScore } from '$lib/analysis/sung-reading';
	import { createNoteKeys, noteNames, seatNotes } from './note-keys';
	import { gateBand, gatedLines } from '$lib/analysis/gates';
	import NotesColumn from './NotesColumn.svelte';
	import ScoreControls from '$lib/score/ScoreControls.svelte'; import KeySignatureTap from './KeySignatureTap.svelte';
	import { planNotes, type NotesMeasure } from './notes-pages';

	interface Props {
		/** The active voice's stored readings (direct samples only). */
		formants: Partial<Record<Vowel, CalibratedFormant>>;
		/**
		 * The active voice's typed range, tessitura, and passaggio. Undefined when the singer skipped them: the adapter then
		 * fills each missing dimension with a permissive default, and the broad-analysis note appears.
		 */
		characteristics?: VoiceCharacteristics;
		/** The active voice's name; undefined before first-launch naming. */
		voiceName?: string;
		language: Language;
		/** The page size, as in `Paper.svelte`. */
		pageSize?: PageSize;
		/**
		 * The accepted score, or null for the blank state. The page draws its systems and underlay with the marks
		 * `analyzeScore` resolves against the active voice. With no resolvable vowel, or no fR1, the engine omits every event
		 * and the plain vocal line renders.
		 */
		ingested?: IngestedScore | null;
		/** The song's title, for page 1's header. */
		scoreTitle?: string;
		/** The piece's composer and poet, for the running head. */
		composer?: string;
		poet?: string;
		/** The declared voice type, which picks the stand-in vowels' starting staff. */
		voiceType?: string; voiceTypeChoice?: import('$lib/voice/profileStore').VoiceTypeChoice;
		/** The engraving preferences. The defaults are the engraver's own values, so the page draws correctly without a panel. */
		engraving?: EngravingValues;
		/**
		 * Fires once for each score that has produced rendered pages, never on a failure. Re-paginating the same score does
		 * not fire it again; a remount does, so the page shell removes the repeat by score identity.
		 */
		onrendered?: () => void;
		/**
		 * The page's SVG has been rebuilt, and `{@html page}` has replaced it in the DOM. Unlike `onrendered`, this fires on
		 * every new pagination. The Loupe reads it: it clones the system it magnifies from this pane's SVG, so a clone taken
		 * before a rebuild shows a page that is gone. A callback covers every cause of a rebuild (a note, a pairing, a
		 * preference), where a list of values to watch would have to be extended for each one.
		 */
		onpagesdrawn?: (bundle: LoupeRenderBundle | null) => void;
		/**
		 * The singer's notation preferences, the set TEXT spells its IPA to, so that a word prints the same on both pages.
		 * Required, not defaulted: a silent default would print a preference set the singer did not choose.
		 */
		notationPrefs: NotationPreferences;
		/**
		 * The singer's open-syllable preference. On this page it divides the IPA line only: the Cyrillic keeps the engraver's
		 * hyphenation, as printed in the score the singer performs from (Dann 2026-08-06). TEXT divides both lines.
		 */
		openSyllabification?: boolean;
		/** The Cyrillic acute on the stressed vowel, the toggle TEXT obeys. It governs the Cyrillic underlay only; `notationPrefs` spells the IPA. */
		showStressDiacritics?: boolean;
		/** The note the Corrections panel has selected, or null. For display only. */
		selectedEventId?: string | null;
		/**
		 * The singer's own transcription, stress choices included (Dann 2026-08-07). Where a score word pairs with a
		 * transcribed word, the singer's result prints; where it does not, this page's own run stands for that word alone.
		 * Undefined or empty: every word is this page's own run.
		 */
		transcribedLines?: readonly LineData[];
		/** The singer's pairing map, keyed by event id. Absent: no pairing exists. */
		pairings?: PairingMap;
		/**
		 * What each seated note draws, worked out from the live poem under the singer's switches (`drawPairings`). Its IPA,
		 * vowel, and acute outrank the stored pairing's. Absent: every note draws its pairing.
		 */
		drawnUnderlay?: DrawnUnderlay;
		/**
		 * Notes inside a seated clitic run that carry no pairing and must draw nothing. On a score that carries words, a note
		 * with no pairing falls back to the file's own cell, and inside a run the seat has moved that text to an earlier note
		 * (Dann 2026-09-04). A set, not a pairing: Ilya may claim neither an `empty` note nor a melisma, so the note stays
		 * undecided, and this says only that the file has nothing true to say about it.
		 */
		blankUnderlay?: ReadonlySet<string>;
		/** A click that lands on a note, by event id. */
		onnotepick?: (eventId: string, open?: boolean) => void;
		/** The phone's layout: a width test, as in `Paper.svelte`. It hands `PageFit` the word to scale this document's pages. */
		phoneLayout?: boolean;
		/** The song's key, and the Transposition ruler that floats over this page. */
		keyRuler?: TranspositionRulerState;
		/** The singer's octave and clef choice for this song (`SongRecord.octaveReading`). */
		octaveReading?: OctaveReading | null;
		/** The singer's tempo for this song (`SongRecord.tempo`). */
		tempoChoice?: TempoChoice | null;
		/** The blank state's links to INPUT and VOICE, which open those bands in the drawer. */
		links?: Partial<Record<'input' | 'voice', () => void>>;
		/** The octave line's tap, which flips that choice. */
		ontoggleoctave?: () => void;
	}

	let {
		formants,
		characteristics = undefined,
		voiceName = undefined,
		language,
		pageSize = 'letter',
		ingested = null,
		scoreTitle = undefined,
		composer = '',
		poet = '',
		voiceType = undefined, voiceTypeChoice = undefined,
		engraving = ENGRAVING_DEFAULTS,
		onrendered = undefined,
		onpagesdrawn = undefined,
		notationPrefs,
		openSyllabification = false,
		showStressDiacritics = false,
		transcribedLines = undefined,
		pairings = undefined,
		drawnUnderlay = undefined,
		blankUnderlay = undefined,
		onnotepick = undefined,
		selectedEventId = null,
		phoneLayout = false,
		keyRuler = undefined,
		octaveReading = null,
		tempoChoice = null,
		links = {},
		ontoggleoctave = undefined,
	}: Props = $props();

	// The score is injected as an SVG string, so there is no element here to hang a Svelte handler on, and a handler on the
	// wrapper div would need a role and a tabindex it should not have. A delegated listener costs neither.
	$effect(() => {
		const pick = onnotepick;
		if (!pick) return;
		const handler = (e: MouseEvent) => {
			const el = (e.target as Element | null)?.closest?.('[data-hit], [data-verse-hit]');
			const id = el?.getAttribute('data-hit') ?? el?.getAttribute('data-verse-hit'); // a later verse's copy names its verse (`score/verse-place.svelte.ts`)
			if (id) pick(id);
		};
		document.addEventListener('click', handler);
		return () => document.removeEventListener('click', handler);
	});
	// The notes from the keyboard, focus into the Loupe and back to the note (`note-keys.ts`).
	let scoreEl: HTMLElement | null = $state(null), noteKeys: ReturnType<typeof createNoteKeys> | null = null;
	$effect(() => { const pick = onnotepick; if (!scoreEl || !pick) return; const keys = (noteKeys = createNoteKeys(scoreEl, { pick })); return () => keys.destroy(); });
	$effect(() => { const id = selectedEventId; if (id) noteKeys?.follow(id); else noteKeys?.back(); });

	// The selection's box, applied to the injected SVG from here and not by the renderer: a selection is what the singer is
	// doing now, not a property of the score, and it must never print. It finds the note through the `data-hit` rectangle
	// that corrections use, so one way names a note on this page.
	$effect(() => {
		const id = selectedEventId;
		// Read again on every render: `{@html page}` replaces the whole SVG, which would drop the box and leave the drawer
		// naming a selection the page does not show.
		void scorePages;
		const root = document;
		/* The sweep covers this page, not the document. The Loupe holds its own copy of a system in a `{@html}` range, which
		   Svelte removes by walking from the range's first node: a node taken out from here could leave the old copy in place. */
		for (const page of root.querySelectorAll('.markup-paper-container')) {
			for (const el of page.querySelectorAll('[data-note-selected]')) {
				el.removeAttribute('data-note-selected');
			}
			for (const el of page.querySelectorAll('[data-selection-ring]')) el.remove();
		}
		if (!id) return;
		const on = (hitId: string) => root.querySelector(`.markup-paper-container :is([data-hit="${CSS.escape(hitId)}"], [data-verse-hit="${CSS.escape(hitId)}"])`), hit = on(id) ?? on(sourceIdOf(id));
		if (!hit) return;
		const group = entryGroup(hit); // a note's, or a rest's
		if (!group) return;
		group.setAttribute('data-note-selected', '');

		const sysEl = group.closest('[data-system], [data-verse-system]');
		const box = ringBox(hit, group, hit.getAttribute('data-hit') ?? id);
		if (!sysEl || !box) return;

		const ring = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
		ring.setAttribute('data-selection-ring', '');
		ring.setAttribute('data-note-selected', '');
		ring.setAttribute('x', String(box.x));
		ring.setAttribute('y', String(box.y));
		ring.setAttribute('width', String(box.width));
		ring.setAttribute('height', String(box.height));
		ring.setAttribute('rx', String(RING_RADIUS));
		/* The box draws beneath the notation (Dann 2026-08-28). SVG paints in document order, so the ring leaves the note's
		   group for the front of the system, where every glyph is painted after it. `selectionAnchor` keeps it in front of
		   any ground the system opens with, or it would draw nothing. The ring's coordinates are the system's, and the group
		   carries no transform, so the move changes no number. */
		sysEl.insertBefore(ring, selectionAnchor(sysEl)); // over any crossing ring it shares a box with
	});

	// Each crossing's red box takes the selection ring's box (`crossing-ring.ts`). It is redrawn with the page, and once the
	// fonts are in, since the box is measured from the glyphs' ink.
	$effect(() => {
		void scorePages;
		const crossings = Object.values(analyzed?.events ?? {}).filter((e) => e.crossing).map((e) => ({ id: e.eventId, placeholder: !!e.placeholder }));
		const draw = () => { for (const page of document.querySelectorAll('.markup-paper-container')) drawCrossingRings(page, crossings); };
		draw();
		let live = true;
		void document.fonts?.ready.then(() => live && draw());
		return () => { live = false; };
	});

	// Dictionary lookup.
	const T = (key: string) => t(key, language);

	const dims = $derived(PAGE_SIZES[pageSize]);

	// One dictionary key for each shape of the line, so that each language owns its word order. The guillemets in the French
	// avoid elision: a bare "de {voice}" breaks on a name that opens with a vowel (Dann 2026-08-11).

	// Every roster below is in the tour's order (`TOUR_ORDER`), the one the singer meets.

	// The provisional roster reads capture status: it names the vowels the singer may want to re-take. The status line counts
	// what the singer sampled (`sampledVowels`), which is a different question.
	let provisionalVowels = $derived(
		TOUR_ORDER.filter((g) => isSung(formants[g]) && formants[g]?.reading === 'provisional')
	);



	// ── Page geometry ── The header and footer are measured; the content layer lives between them, in the one frame (`pageFrame`, `page-config.ts`) that TEXT and
	// INSIGHTS use: the gap under every rule and above every footer is `HEADER_GAP`. The blank state takes the same frame (`blankFrame`).
	let headerHeight = $state(0);

	/**
	 * The footer is measured, as the header is: its height changes with the broad-analysis sentence and the language. The
	 * fallback stands until it reports. Only page 1's footer reports: it is the tallest, and one window serves every page.
	 */
	let footerHeight = $state(0);
	const footerReserve = $derived(footerHeight || FOOTER_FALLBACK);
	const firstFrame = $derived(pageFrame(headerHeight, footerReserve));
	const contentTop = $derived(firstFrame.top);
	const contentBottom = $derived(firstFrame.bottom);

	function handleHeaderHeight(height: number) {
		headerHeight = height;
	}

	function handleFooterHeight(height: number) {
		footerHeight = height;
	}

	// ── The score's pages ──
	// Page 1 fills its own window, because the measured `TitleHeader` is the taller head; every later page fills the later
	// window (`laterPageHeight`), so each page's systems fit the page that draws them. The singer's tempo rides on the score
	// (`ParsedScore.singerTempo`), so every reading below follows it.
	const parsed = $derived(withSingerTempo(ingested?.result.score ?? null, tempoChoice));
	const contentWidth = $derived(dims.width - firstFrame.left - firstFrame.right);
	// Later pages follow the header they draw. A one-page score draws no running header, and it paginates before page 2 exists, so the measured height is
	// `HEADER_HEIGHTS_AT_LETTER.subsequent` until one reports.
	let runningHeight = $state(0);
	const laterFrame = $derived(pageFrame(runningHeight || HEADER_HEIGHTS_AT_LETTER.subsequent, footerReserve));
	const subsequentTop = $derived(laterFrame.top);


	// Finale Maestro is the default for every rendering (Dann 2026-07-13). Until it arrives, or if it fails, the page draws the
	// package's primitive shapes, so a score never waits on a font.
	let notationFont = $state<LoadedNotationFont | null>(null);
	onMount(() => {
		let alive = true;
		loadNotationFont()
			.then((f) => {
				if (alive) notationFont = f;
			})
			.catch(() => {
				/* primitive-mode fallback; the pane stays fully functional */
			});
		return () => {
			alive = false;
		};
	});

	// ── The acoustic marks ──
	// The adapter builds the engine's snapshot from the voice's measured formants and typed characteristics, and fills any
	// missing dimension with a permissive default (`analyze-score-adapter.ts`). The resolver supplies each note's sung vowel;
	// a score that is not Russian resolves nothing and draws its notation alone.
	const adapted = $derived(buildVoiceProfileSnapshot(formants, characteristics, voiceName, undefined, voiceType));
	const subtitle = $derived(profileSubtitle({ generic: adapted.generic, voiceName, voiceType: voiceTypeChoice, language, noValues: !adapted.completeness.formants }));

	/**
	 * The vowels the singer sampled, by the one test of "sung" (`isSung`), as `usableReadingCount` counts them. Provisional
	 * and unstable takes count; capture quality is the drawer's to say (Dann 2026-07-15). The snapshot is not read here: it
	 * holds stand-in values for every vowel not sampled, and counting it would report values the singer never gave.
	 */
	const sampledVowels = $derived(TOUR_ORDER.filter((g) => isSung(formants[g])));

	// ── The octave and the clef ──
	// A lower voice's line written in the octave treble clef arrives an octave high, because the Finale converter (denigma)
	// flattens that clef. The song's stored choice and the singer's range decide the octave and the clef, in
	// `clef-choice.ts`, so the analysis and the page read the same place. The score itself is not changed.
	const reading = $derived(singersReading(parsed, adapted.snapshot.range, octaveReading, voiceType));
	const { printedReading, octaveLine } = $derived(reading);
	// The key, laid over the octave (`transposition-ruler-state.svelte.ts`).
	const readingScore = $derived(printedReading && (keyRuler?.draw(printedReading) ?? printedReading));

	// ── The sung order ──
	// The analysis and the watch list read the score as it is sung: repeats taken, D.C. and D.S. followed, and nothing after
	// a Fine, so a note earns a forecast only where the singer reaches it. The page prints the repeats as written, except
	// that a strophic song prints its verses in sung order. A structure that cannot be unfolded falls back to as written and
	// carries the unfolder's flags.
	const performanceOrder = $derived(readingScore ? scoreInPerformanceOrder(readingScore) : null);
	const analysisScore = $derived(performanceOrder ? performanceOrder.score : null);
	// The unfolder's flags for a structure it could not follow. The page draws nothing for them: the wording is not ruled.
	const analysisNotices = $derived(performanceOrder ? performanceOrder.flags : []);

	// The resolvers are keyed by event id and built from the written line, so every sung occurrence of a note resolves alike.
	// One pass gives both, the vowel and the IPA.
	const underlayResolvers = $derived(
		readingScore
			? buildUnderlayResolvers(readingScore, 1, {
					openSyllabification,
					...(transcribedLines ? { transcribedLines } : {}),
				})
			: null,
	);
	// A pairing made by hand outranks the resolver, its withheld words included, and carries the vowel the forecast needs.
	const vowelResolver = $derived(
		underlayResolvers ? withPairedVowel(underlayResolvers.vowel, pairings, drawnUnderlay) : null,
	);

	/** The five channels of the words under the notes, as the page and the Loupe both take them (`verse-words.ts`). */
	const placedWords = $derived({ notationPrefs, pairings, drawnUnderlay, blankUnderlay });
	const channels = $derived<UnderlayChannels>(
		readingScore && underlayResolvers ? verseOneChannels(readingScore, underlayResolvers, { ...placedWords, showStressDiacritics, transcribedLines }) : {},
	);

	// Where the ruler opens, against the printed key's sung order. It searches every verse, as INSIGHTS does.
	$effect(() => keyRuler?.prepare((p, want) => printedReading && rulerOpening(printedReading, p, adapted.snapshot, watch?.sung.vowelResolver ?? vowelResolver, want, sungSearchScore(printedReading))));

	// The advice resolver only adds sourced advice (the [i] to [ɪ] crossing) to what the engine measured. It runs here so that
	// `analyzed` carries `vowelModification` before `melodyWatch` reads it, and the engine holds no advice of its own.
	const analyzed = $derived(
		analysisScore && vowelResolver
			? resolveAdvice(analyzeScore(analysisScore, adapted.snapshot, vowelResolver))
			: null,
	);
	// ── The "For your consideration" list ──
	// The song as sung, every verse: INSIGHTS' own list (`analysis/sung-reading.ts`, `melodyWatch`). A later pass names its
	// bar by its verse. It is silent where nothing is demanding, and it stands after the score (Dann 2026-07-18). The
	// transposition reads the same sung order, so its forecast matches the marks on the page.
	const watch = $derived(readingScore && analyzed ? melodyWatch(readingScore, analyzed, { openSyllabification, pairings, drawnUnderlay, ...(transcribedLines ? { transcribedLines } : {}) }, adapted.snapshot, language) : null);
	const noteNameMap = $derived(noteNames(watch?.sung.score ?? (readingScore ? renderScoreOf(readingScore).score : null), language)); // the notes' names
	// The vowels this page rests on that the singer never sampled, named under the title. MELODY's line ends "drawn hollow or
	// dashed" (Dann 2026-10-11).
	const placeholderNote = $derived(placeholderLine(placeholderVowels(watch?.analyzed ?? analyzed), language, 'markup', { formants, analysed: !!analyzed }));

	// Page 1's window: the measured header sets the top, and the score fills what is under it.
	const page1WindowHeight = $derived(dims.height - contentTop - contentBottom);

	// The broad-analysis note qualifies marks, so it shows only where the page carries at least one mark and the singer left
	// a characteristic blank.
	const hasAcousticMarks = $derived(!!analyzed && Object.keys(analyzed.events).length > 0);
	// The legend, once in the document, on page 1. It needs `channels.withheldIpa` for the withheld syllables' sign and the
	// analysis for the stems' key, so it stands after both: a `$derived` that reads a `const` declared later fails at run
	// time, and svelte-check does not see it.
	const showBroadNote = $derived(hasAcousticMarks && isBroadAnalysis(adapted.completeness));

	// ── The withheld statement ──
	// With no measured resonance the engine omits every event (Dann 2026-07-15), and a silent page looks like a page whose
	// analysis came back clean, so this page says which it is. It asks the profile (`completeness.formants`), not the
	// events: a measured singer whose score holds no crossing and no turn also has no marks, and "nothing was checked"
	// would be false there. The app's verb is "measure" in both languages (Dann 2026-08-05).
	const showWithheld = $derived(!adapted.completeness.formants);
	const withheld = $derived({
		heading: T('profile.withheld.heading'),
		lede: T('profile.withheld.lede')
	});

	// The broad-analysis text, composed by the adapter in both languages and printed in the footer. Empty when nothing is broad.
	const broadNoteText = $derived(composeBroadNote(adapted.completeness, language, adapted.generic));

	const paginated = $derived(
		readingScore && analyzed
			? keptPages({
					score: readingScore,
					analyzed,
					clef: reading.clef,
					pageWidth: contentWidth,
					pageHeight: page1WindowHeight,
					laterPageHeight: dims.height - subsequentTop - contentBottom, // later pages pack against their own, taller window
					engraving,
					channels,
					font: notationFont ? { prepared: notationFont.prepared, family: notationFont.family } : undefined,
					verses: { profile: adapted.snapshot, openSyllabification, ...placedWords }, language,
				})
			: null,
	);
	// The turning-head entries; the hollow one only when a placeholder head is drawn.
	const hollowHeads = $derived(!!analyzed && Object.values((paginated?.analyzed ?? analyzed).events).some((e) => e.placeholder));
	let melodyLegend = $derived(buildMelodyLegend(language, { withheldSyllables: !!(paginated ? paginated.withheld : channels.withheldIpa), stems: hasAcousticMarks, turningHeads: hasAcousticMarks, hollowHeads, filledHeads: !adapted.generic }));
	const scorePages = $derived(paginated?.pages ?? null);

	// The commentary (octave notice, watch list, withheld statement) follows the score (Dann 2026-07-18) and starts below the
	// last system when it fits (`notes-pages.ts`). The box says only what passes the gates (`gates.ts`).
	const watchBox = $derived(watch ? gateBand({ watchList: watch.watchList, analysisScore: watch.sung.analysisScore, readingScore: watch.sung.score, analyzed: watch.analyzed, profile: adapted.snapshot, vowelForEvent: watch.sung.vowelResolver }) : null);
	const bandLines = $derived(watchBox ? gatedLines(watchBox.shown, language, (id) => !!watch?.analyzed.events[id]?.placeholder, adapted.generic) : []);
	const hasCommentaryPage = $derived(octaveLine !== null || bandLines.length > 0 || showWithheld);
	let notesMeasure: NotesMeasure | null = $state(null);
	const lastWindowTop = $derived(paginated?.lastPage?.index === 0 ? contentTop : subsequentTop);
	const lastNotesTop = $derived(paginated?.lastPage ? lastWindowTop + paginated.lastPage.endY + paginated.lastPage.gap : null);
	const provisional = $derived({ withheld: true, octave: true, lines: bandLines.length ? ([0, bandLines.length] as [number, number]) : null });
	const notesPlan = $derived(hasCommentaryPage ? planNotes(notesMeasure, dims.height - subsequentTop - contentBottom, lastNotesTop === null ? null : dims.height - contentBottom - lastNotesTop, provisional) : { onLast: null, sheets: [] });
	const notesSheets = $derived(notesPlan.sheets);
	const totalPages = $derived(scorePages ? scorePages.length + notesSheets.length : 0);

	// The render report (`onrendered`): once per score, and only when it has a page. A plain variable: it is compared, never rendered.
	let reportedRenderFor: IngestedScore | null = null;
	$effect(() => {
		if (ingested && scorePages && scorePages.length > 0 && reportedRenderFor !== ingested) {
			reportedRenderFor = ingested;
			onrendered?.();
		}
	});

	/* The page-rebuilt report (`onpagesdrawn`). `scorePages` is a `$derived`, so this effect runs exactly when `{@html page}`
	   replaces the SVG, and after the DOM update, so a reader can measure the new SVG.

	   The callback is called untracked, or the effect loops until Svelte stops it (`effect_update_depth_exceeded`): reading
	   the prop would make it a dependency, the page shell re-renders when its counter changes, and a new function identity
	   would run this again. Only `scorePages` may be a dependency here. */
	$effect(() => {
		void scorePages;
		untrack(() =>
			onpagesdrawn?.(
				readingScore && analyzed
					? {
							readingScore,
							analyzed,
							clef: reading.clef ?? chooseClef(readingScore),
							spacing: {
								lineGap: engraving.lineGap,
								pxPerWhole: engraving.pxPerWhole,
								minGap: engraving.minGap,
								leftMargin: engraving.leftMargin,
							},
							font: notationFont?.prepared,
							fontFamily: notationFont?.family,
							channels,
							pages: paginated ?? undefined,
						}
					: null,
			),
		);
	});

	// The running head for pages 2 and on, "Composer | Poet — Title", as on TEXT and INSIGHTS (Dann 2026-10-11). With no
	// title it falls back to the voice's line.
	const runningHeader = $derived(formatRunningHeader(composer, scoreTitle ?? '', poet, language) || subtitle);
	const tabName = $derived(T('tab.markedScore'));
</script>

<ScoreControls {language} pages={scorePages} />{#if keyRuler}<KeySignatureTap {keyRuler} {language} pages={scorePages} />{/if}
<PageFit fit={phoneLayout} pageWidth={dims.width}>
	{#snippet content()}
{#if scorePages && scorePages.length > 0}
	<!-- data-analysis-notices carries the unfolder's flag codes (machine tags, not copy); absent when the sung order was
	     computed cleanly. -->
	<div
		class="markup-paper-container" bind:this={scoreEl}
		role="region"
		aria-label={T('profile.scoreRegionAria')}
		data-analysis-notices={analysisNotices.length
			? analysisNotices.map((f) => f.code).join(' ')
			: undefined}
	>

		{#if keyRuler?.ruler}<TranspositionRuler {keyRuler} width={dims.width} {language} />{/if}
		{#each scorePages as page, i (i)}
			<article
				class="paper-page profile-page score-page"
				style="width: {dims.width}px; height: {dims.height}px;"
				aria-label={tv('profile.scorePageAria', language, { n: i + 1, total: scorePages.length })}
			>
				{#if i === 0}
					<RunningHeader headerText="" {tabName} accentInk="var(--lavender-ink)" tabOnly />
					<TitleHeader
						title={scoreTitle ?? ''}
						composer={subtitle}
						poet=""
						translator=""
						opus=""
						{language}
						note={[keyRuler?.header(language), placeholderNote]}
						legendItems={melodyLegend}
						{notationFont}
						onheightchange={handleHeaderHeight}
						markAccent="var(--lavender-ink)"
						ruleAccent="var(--lavender)"
						labelInk="var(--lavender-ink)"
					/>
					<div class="score-window" style="top: {contentTop}px; bottom: {contentBottom}px; left: {firstFrame.left}px; right: {firstFrame.right}px;">
						<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own renderer's SVG -->
						{@html seatNotes(page, noteNameMap, true)}
					</div>
				{:else}
					<RunningHeader headerText={runningHeader} {tabName} accent="var(--lavender)" onheightchange={(h) => (runningHeight = h)} />
					<div class="score-window" style="top: {subsequentTop}px; bottom: {contentBottom}px; left: {laterFrame.left}px; right: {laterFrame.right}px;">
						{@html seatNotes(page, noteNameMap, false)}
					</div>
				{/if}
				{#if i === scorePages.length - 1 && notesPlan.onLast && lastNotesTop !== null}
					<NotesColumn withheld={showWithheld ? withheld : null} octave={octaveLine} {language} {ontoggleoctave} bandHeader={T('watch.header')} lines={bandLines} sheet={notesPlan.onLast} top={lastNotesTop} bottom={contentBottom} />
				{/if}
				<PageFooter pageNumber={i + 1} totalPages={totalPages} {language} legendItems={[]} broadNote={showBroadNote ? broadNoteText : undefined} hairlineAccent="var(--lavender)" {notationFont} onheightchange={i === 0 ? handleFooterHeight : undefined} />
			</article>
		{/each}
		{#each notesSheets as sheet, j (j)}
			<!-- The notes that follow the score, on their own sheets after it (Dann 2026-07-18), so that they expand without
			     moving the score. -->
			<article
				class="paper-page profile-page commentary-page"
				style="width: {dims.width}px; height: {dims.height}px;"
				aria-label={T('profile.notesPageAria')}
			>
				<RunningHeader headerText={runningHeader} {tabName} accent="var(--lavender)" onheightchange={(h) => (runningHeight = h)} />
				<NotesColumn withheld={showWithheld ? withheld : null} octave={octaveLine} {language} {ontoggleoctave} bandHeader={T('watch.header')} lines={bandLines} {sheet} top={subsequentTop} bottom={contentBottom} />
				<PageFooter pageNumber={totalPages - notesSheets.length + j + 1} totalPages={totalPages} {language} legendItems={[]} hairlineAccent="var(--lavender)" />
			</article>
		{/each}
		{#if hasCommentaryPage}<div style="position: relative; width: {dims.width}px; height: 0;"><NotesColumn withheld={showWithheld ? withheld : null} octave={octaveLine} {language} {ontoggleoctave} bandHeader={T('watch.header')} lines={bandLines} onmeasure={(m) => (notesMeasure = m)} /></div>{/if}
	</div>
{:else}
<!-- `.markup-paper-container` centres the sheet here as it does the score's pages: `PageFit`'s `.paper-fit` fills the desk,
     so the container's own `align-items: center` does the centring. No `role="region"`: the article carries its own label. -->
<div class="markup-paper-container">
<article
	class="paper-page profile-page envelope-page"
	style="width: {dims.width}px; height: {dims.height}px;"
	aria-label={T('profile.emptyStateAria')}
>
	<!-- The song's title (a placeholder until there is one), with the voice's line in the composer's slot. -->
	<RunningHeader headerText="" {tabName} accentInk="var(--lavender-ink)" tabOnly />
	<TitleHeader
		title={scoreTitle ?? ''}
		composer={subtitle}
		poet=""
		translator=""
		opus=""
		{language}
		legendItems={melodyLegend}
		{notationFont}
		onheightchange={handleHeaderHeight}
		markAccent="var(--lavender-ink)"
		ruleAccent="var(--lavender)"
		labelInk="var(--lavender-ink)"
	/>

	<!-- The blank state, one squircle below the title rule in the one shared frame (`blankFrame`), drawn once the header and the footer are measured. Its words are in `docs/sessions/ratified-blank-state-blurbs_2026-11-19.md`. -->
	{#if headerHeight > 0 && footerHeight > 0}
	<BlankState
		{language}
		accent="var(--lavender)"
		ink="var(--lavender-ink)"
		frame={blankFrame(headerHeight, footerHeight)}
		paragraphs={[T('profile.blank'), T(askKey(melodyAsk(!adapted.completeness.formants)))]}
		{links}
		notes={melodyNotes({ generic: adapted.generic, sampledCount: sampledVowels.length, personal: isPersonal(formants), core: stableCore(formants), provisional: provisionalVowels, language })}
	/>
	{/if}

	<!-- The legend is drawn by the header, on the voice's line, so the footer's legend row stays empty. -->
	<PageFooter pageNumber={1} totalPages={1} {language} legendItems={[]} hairlineAccent="var(--lavender)" {notationFont} onheightchange={handleFooterHeight} />
</article>
</div>
{/if}
	{/snippet}
</PageFit>

<style>
	/* The selection's box, on the selected note only. Lavender codes music (Dann 2026-09-08). It adds no geometry the notation
	   could collide with, and print drops it: a selection is what the singer is doing now. The Loupe draws its own. */
	:global(rect[data-selection-ring]) {
		fill: none;
		stroke: var(--lavender);
		stroke-width: 2;
		pointer-events: none;
	}
	/* A box that lost its attribute draws nothing. */
	:global(rect[data-selection-ring]:not([data-note-selected])) {
		display: none;
	}
	@media print {
		:global(rect[data-selection-ring]) {
			display: none;
		}
	}

	/* `TitlePage`'s sheet. */
	.paper-page {
		position: relative;
		box-sizing: border-box;
		background: var(--paper-cream);
		box-shadow: var(--sheet-shadow);
		flex-shrink: 0;
	}

	/* ── The score's pages ── */

	/* `Paper.svelte`'s `.paper-container`, so the pages stack with the same rhythm. */
	.markup-paper-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-32);
		padding-bottom: var(--space-32);
	}


	/* The window a score page draws into: the blank state's text column, its top set inline for each page type. The SVG keeps
	   its 1:1 scale (the viewBox is as wide as the window) and sits at the top. */
	.score-window {
		position: absolute;
		overflow: hidden;
	}

	/* The page's SVG only, never the systems inside it. A bare descendant selector also matches each nested system `<svg>`, and
	   CSS `height: auto` outranks its `height` attribute: every system would grow to the page's height. */
	.score-window > :global(svg) {
		display: block;
		width: 100%;
		height: auto;
	}

	/* The notes' column and its styles are in `NotesColumn.svelte`. */

	/* This page keeps 816 by 1056 on every display, and `PageFit` scales it: a phone draws the whole page (Dann 2026-08-25). */


	/* ── Print rules (parity with TitlePage) ───────────────── */

	@media print {
		.paper-page {
			box-shadow: none;
			background: white;
		}
	}
	/* A note focused from the keyboard draws the app's ring as a stroke (Safari draws no outline on SVG). */
	.markup-paper-container :global([data-hit]:focus-visible) { stroke: var(--lavender-ink); stroke-width: 2px; outline: none; }
	/* A note's hit box can rise past its system's and its page's SVG frames, which clipped the ring's top edge (desk, 2026-12-14): the SVGs and the window holding the focused note stop clipping while it has focus. */
	.markup-paper-container :global(svg:focus-within), .score-window:focus-within { overflow: visible; }
</style>
