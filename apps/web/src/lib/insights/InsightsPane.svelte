<script lang="ts">
	/**
	 * INSIGHTS, Studio's third document (N.127), as Design round 2 draws it
	 * (QUEUE row 66; accepted by Dann 2026-10-11 03:50; brief
	 * `docs/sessions/brief-code-insights-for-the-singer_r1_2026-10-11.md`).
	 *
	 * The purpose, ratified 2026-10-10 23:17: a singer learns how this piece
	 * meets their voice in this key, to decide whether to sing it as written,
	 * work on it, try another key, or move on. The structure, ratified
	 * 2026-10-11 03:53 (`PRODUCT.md`, "How an Insights page is organized"): the
	 * opening frame (teacher line B); the conclusion, unboxed and first; then
	 * three squircles, the moments, the totals, and the sources as endnotes.
	 *
	 * THE PAGE FLOWS. `singer-blocks.ts` decides every sentence as a list of
	 * blocks; this pane draws each block once off screen at its printed width,
	 * measures it, and `paginate.ts` breaks the blocks into letter pages, a
	 * squircle continuing across a page break open at the break. Nothing is
	 * placed past a page's room: "collisions and overlaps are forbidden" (Dann,
	 * 03:42). Under 1400 px the page is drawn once and `PageFit` scales it to the screen.
	 *
	 * READ-ONLY, as N.127 ruled, with the controls it already had: the range
	 * offer (N.164), "Try this key" (N.94 slice 2), and the comments behind
	 * "more observations" (N.168). None of them prints.
	 *
	 * THE ANALYSIS CHAIN IS `MarkupPane`'S, repeated rather than shared, so the
	 * moments here are the marks the score page draws.
	 */
	import { flushSync, tick, untrack } from 'svelte';
	import TitleHeader from '$lib/components/Paper/TitleHeader.svelte';
	import RunningHeader from '$lib/components/Paper/RunningHeader.svelte';
	import PageFooter from '$lib/components/Paper/PageFooter.svelte';
	import CompassStave from '$lib/insights/CompassStave.svelte';
	import SingerBlock from '$lib/insights/SingerBlock.svelte';
	import PageFit from '$lib/components/Paper/PageFit.svelte';
	import BlankState from '$lib/components/Paper/BlankState.svelte';
	import { askKey } from '$lib/components/Paper/blank-state';
	import { PAGE_SIZES, FOOTER_FALLBACK, HEADER_HEIGHTS_AT_LETTER, blankFrame, pageFrame, formatRunningHeader } from '$lib/page-config';
	import type { LineData, PageSize } from '$lib/types';
	import { t, type Language } from '$lib/i18n';
	import { COMPOSERS, formatNameForPaper } from '$lib/composers-poets';
	import { type Vowel, type CalibratedFormant, type VoiceCharacteristics } from '$lib/voice/engine/types';
	import type { IngestedScore } from '$lib/score/ingestion/ingest';
	import {
		analyzeScore,
		noteConditions,
		keyAfterTransposition,
		pitchToMidi,
		shiftVocalOctave,
		type IntakeAnswers,
		type KeyChoice,
		type Pitch,
	} from '@ilya/score-parser';
	import { noteFacts, registerFor } from '$lib/insights/comments';
	import { commentsWithEvents } from '$lib/insights/acoustic-event-page';
	import { songSeed, speaks, type RenderedComment } from '$lib/insights/comment-text';
	import { renderExplained, type ExplainedComments } from '$lib/insights/explain-once';
	import type { PairingMap, DrawnUnderlay } from '$lib/score/pairings';
	import { resolveAdvice } from '$lib/analysis/advice-resolver';
	import { buildVoiceProfileSnapshot } from '$lib/analysis/analyze-score-adapter';
	import { sungReading, sungWatchList, verseBars } from '$lib/analysis/sung-reading';
	import { placeholderLine, placeholderVowels } from '$lib/analysis/placeholder-line';
	import { pitchName } from '$lib/voice/note-picker';
	import {
		buildInsights,
		formatSeconds,
		formatSecondsFine,
		formatTempo,
		secondsPerQuaver,
		verdictLine,
		printsNoFindingsLine,
		type PhonationSection,
		type SungKey,
	} from '$lib/insights/insights';
	import { cycleDoseSplit } from '$lib/insights/singing-measures';
	import { firstOutsideRange, longestAboveSecondo, vowelTurns } from '$lib/insights/singer-page';
	import { suggestKeys } from '$lib/insights/key-suggest'; import { primoLoad } from './primo-load';
	import { keyWords, type KeyWords } from '$lib/insights/key-lines';
	import { phonationHeadline } from '$lib/insights/phonation-headline';
	import { withSingerTempo } from '$lib/tempo/singer-tempo';
	import type { OctaveReading, TempoChoice } from '$lib/library/types';
	import { readingClef } from '$lib/score/clef-choice';
	import { noScoreBlocks, notesBlock, singerBlocks, type PlacedBlock } from '$lib/insights/singer-blocks';
	import type { InsightsLinks } from '$lib/insights/links'; import { partFocus } from './part-focus'; import { sungSyllables } from '$lib/analysis/sung-syllables'; // a cut block's clipped copies take no Tab stop (lane 148)
	import { breakOffsets, lineBoxes } from '$lib/insights/line-breaks';
	import { chargeRiders, ridingSegment } from '$lib/insights/insights-geometry';
	import { paginate, type Segment } from '$lib/insights/paginate';
	import { browserStore, rangeOfferDeclined, recordRangeOfferDecline } from '$lib/insights/range-offer-decline';
	import { composeIdentityLine, genericLede, isGenericMethodKey, methodLineKey, placeholderLabel, restsOnSamples } from '$lib/insights/identity';
	import { isSung } from '$lib/voice/engine/sung';
	import type { VoiceTypeChoice } from '$lib/voice/profileStore';

	interface Props {
		formants: Partial<Record<Vowel, CalibratedFormant>>;
		characteristics?: VoiceCharacteristics;
		/** N.172: the voice's intake answers, which move the note comments. */
		intake?: IntakeAnswers;
		voiceName?: string;
		/** When the readings were written (`calibratedAt`, else `updatedAt`). Printed as the calibration date (N.19). */
		voiceUpdatedAt?: string;
		/** Voice type slice A: the singer's declared type, printed after the name. */
		voiceType?: VoiceTypeChoice;
		language: Language;
		/** The corrected score, the same value the marked score reads. */
		ingested?: IngestedScore | null;
		scoreTitle?: string;
		composer?: string;
		/** The piece's poet, for the running head (QUEUE row 64). */
		poet?: string;
		transcribedLines?: readonly LineData[];
		pairings?: PairingMap;
		/** N.159: the drawn vowel outranks the stored one, so Insights names
		 *  the marks Score markup draws. */
		drawnUnderlay?: DrawnUnderlay;
		openSyllabification?: boolean;
		isMobile?: boolean;
		/** The sheet, as `Paper` and `MarkupPane` take it; the page shell passes letter today (lane 80). */
		pageSize?: PageSize;
		/** N.164, lane 61: "Add your range" opens "Describe your voice" at the Range. */
		onaddrange?: () => void;
		/** N.203 lane 61: the notes block's links to the VOICE pane (`links.ts`). */
		links?: InsightsLinks;
		/** N.94 slice 2: the chosen key, which Insights reads (curation rule 3), and "Try this key". */
		keyRuler?: SungKey;
		/** Rows 47, 127, 144: the singer's octave and clef choice (`SongRecord.octaveReading`). Insights reads its octave from `readingClef`, as Markup does. */
		octaveReading?: OctaveReading | null;
		/** Row 48: the singer's tempo for this song (`SongRecord.tempo`); the score reads it as the override that tops every other tempo. */
		tempoChoice?: TempoChoice | null;
		/** Row 48: the sentence's "Change the tempo" tap, which opens the tempo control. */
		ontempo?: () => void;
		/** Row 47: the octave line's tap, which flips that choice. */
		ontoggleoctave?: () => void;
	}

	let {
		formants,
		characteristics = undefined,
		intake = undefined,
		voiceName = undefined,
		voiceUpdatedAt = undefined,
		voiceType = undefined,
		language,
		ingested = null,
		scoreTitle = undefined,
		composer = '',
		poet = '',
		transcribedLines = undefined,
		pairings = undefined,
		drawnUnderlay = undefined,
		openSyllabification = false,
		isMobile = false,
		onaddrange = undefined,
		links = undefined,
		keyRuler = undefined,
		octaveReading = null,
		tempoChoice = null,
		ontempo = undefined,
		ontoggleoctave = undefined,
		pageSize = 'letter',
	}: Props = $props();

	const T = (key: string) => t(key, language);
	const fill = (s: string, vars: Record<string, string | number>) =>
		Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, String(v)), s);

	const dims = $derived(PAGE_SIZES[pageSize]);

	// ── The chain, as `MarkupPane` runs it ───────────────────────
	const adapted = $derived(buildVoiceProfileSnapshot(formants, characteristics, voiceName, intake, voiceType?.voiceType));
	// Row 48: the singer's tempo rides on the score, so every readout below that prices time follows it.
	const parsed = $derived(withSingerTempo(ingested?.result.score ?? null, tempoChoice));
	/* ROW 47. What the typed range asks for, and what is applied: the singer's
	   "as written" turns the shift off for this song, and every readout below
	   follows `octaveShift` with no second switch. */
	const reading = $derived(readingClef(parsed, adapted.snapshot.range, octaveReading, voiceType?.voiceType));
	const { suggestedShift, shift: octaveShift } = $derived(reading);
	const printedReading = $derived(parsed && octaveShift !== 0 ? shiftVocalOctave(parsed, octaveShift) : parsed);
	const readingScore = $derived(printedReading && (keyRuler?.draw(printedReading) ?? printedReading));
	/* A9 (Dann 2026-12-07 22:05): the song as MELODY prints it, every pass with its own verse's words, in one analysis (`sung-reading.ts`).
	   `sung.score` stands where the chain read the notated score; a one-verse song's is `readingScore` itself. */
	const sung = $derived(readingScore ? sungReading(readingScore, { openSyllabification, pairings, drawnUnderlay, ...(transcribedLines ? { transcribedLines } : {}) }) : null);
	const analysisScore = $derived(sung?.analysisScore ?? null);
	const vowelResolver = $derived(sung?.vowelResolver ?? null);
	const verses = $derived(verseBars(sung?.render, language)); // a later pass's bar names its verse, « %m · couplet %v »
	const analyzed = $derived(sung ? resolveAdvice(analyzeScore(sung.analysisScore, adapted.snapshot, sung.vowelResolver)) : null);
	// QUEUE row 69: the vowels the page rests on that the singer never sampled.
	const placeholders = $derived(placeholderVowels(analyzed));
	const watchList = $derived(sung && analyzed ? sungWatchList(sung, analyzed, adapted.snapshot) : null);

	/* THE CONDITION IS THE MEASURED VOICE, as it is for the score page's
	   withheld statement (`MarkupPane.svelte`, `showWithheld`). With no
	   measured resonance nothing about this voice can be forecast, so the page
	   prints no number at all (brief §7), even where a typed range exists, unless a declared type gives it placeholders (ROW 166, `generic`). */
	const measured = $derived(adapted.completeness.formants);
	const model = $derived(
		measured && analysisScore
			? buildInsights({
					analysisScore,
					profile: adapted.snapshot,
					watchList,
					barTag: verses.tag,
					...(vowelResolver ? { vowelForEvent: vowelResolver, analyzed, ...(sung ? { readingScore: sung.score } : {}) } : {}),
				})
			: null,
	);

	// ── The note comments (N.168, first slice) ────────────────────────
	/* The same six derivations feed them: the conditions read the
	   performance-order score, as the frequency run does, so the comments the
	   page prints are the ones the oracle counted. Treble comments are computed
	   and not shown: their wording is not ruled (brief r2, DESK DEFAULT). */
	const commentNotes = $derived(
		measured && analysisScore && analyzed && vowelResolver
			? noteConditions(analysisScore, adapted.snapshot, analyzed.events, {
					vowelForEvent: vowelResolver,
					...(sung ? { barsFrom: sung.score } : {}),
				}).notes
			: null,
	);
	/* Lane 120: the comments and the acoustic-event notes are chosen together (`acoustic-event-page.ts`): one cue per place, and the event notes share the budget. */
	const commentRun = $derived(
		commentNotes && analysisScore
			? commentsWithEvents({ notes: commentNotes, profile: adapted.snapshot, intake, voiceType: voiceType?.voiceType, score: analysisScore, language, barOf: (k) => verses.tag(analysisScore.measures[k]?.number || String(k + 1), k), placeholders, generic: adapted.generic, syllables: sung ? sungSyllables(sung, pairings, drawnUnderlay) : [], keep: (c) => !c.treble && speaks(c) })
			: null,
	);
	const commentSelection = $derived(commentRun?.selection ?? null);
	/* Vowels the singer sang, by the adapter's own test of "sung" (`isSung`); a derived
	   fR1 is not a measured value for rule 1 of r2 §0. */
	const measuredVowels = $derived(
		new Set(
			Object.entries(formants) // lane 68: every sampled vowel, at any count
				.filter(([, f]) => isSung(f))
				.map(([v]) => v),
		),
	);
	// QUEUE row 130: each demand explained once, in full; its later notes point back to it by bar (`explain-once.ts`).
	const renderedComments = $derived.by((): ExplainedComments => {
		if (!commentSelection || !commentNotes || !analysisScore) return { shown: [], more: [], folded: [] };
		const pitchById = new Map(analysisScore.vocalLine.filter((e) => e.pitch).map((e) => [e.id, e.pitch!]));
		const render = { language, register: registerFor(intake), measuredVowels, imagery: intake?.imagery !== false, all: intake?.suggestions === 'all', pitchOf: (id: string) => pitchById.get(id) };
		const keep = new Set(commentRun?.events.joins.keys() ?? []);
		return renderExplained(commentSelection.shown, commentSelection.more, songSeed(commentNotes.map((n) => `${n.eventId}:${n.midi}`)), render, { language, barOf: commentBar, pitchOf: commentPitch, keep });
	});

	function commentTag(r: RenderedComment): string {
		return [T('loupe.measureTagShort').replace('%m', commentBar(r)), commentPitch(r)].filter(Boolean).join(' · ');
	}

	const commentPitch = (r: RenderedComment): string => { const p = analysisScore?.vocalLine.find((e) => e.id === r.comment.eventId)?.pitch; return p ? P(p) : ''; };

	/** The printed bar a comment sits in. */
	function commentBar(r: RenderedComment): string {
		return verses.tag(analysisScore?.measures[r.comment.measureIndex]?.number || String(r.comment.measureIndex + 1), r.comment.measureIndex);
	}

	// ── The identity head (composed in `identity.ts`, voice type slice A) ──
	const calibratedOn = $derived(/^\d{4}-\d{2}-\d{2}/.exec(voiceUpdatedAt ?? '')?.[0] ?? null);
	const identityLine = $derived(composeIdentityLine({ voiceName, voiceUpdatedAt, measured: restsOnSamples(adapted), voiceType, language }));
	const composerDisplay = $derived(formatNameForPaper(composer, COMPOSERS, language));

	let headerHeight = $state(0);
	let runningHeight = $state(0);
	/* The footer the page reserves: the drawn footer of page 1, as MELODY measures it (lane 80). The clear space above it is the frame's `HEADER_GAP`, the same as
	   TEXT's and MELODY's; the closed disclosures that used to ride in INSIGHTS' own 40 px are charged to their pages (`insights-geometry.ts`). */
	let footHeight = $state(0);
	const footer = $derived(footHeight || FOOTER_FALLBACK);
	const firstFrame = $derived(pageFrame(headerHeight, footer));
	const laterFrame = $derived(pageFrame(runningHeight || HEADER_HEIGHTS_AT_LETTER.subsequent, footer));
	const contentTop = $derived(firstFrame.top);
	const subsequentTop = $derived(laterFrame.top);

	const hasTypedCharacteristics = $derived(
		adapted.completeness.range || adapted.completeness.tessitura || adapted.completeness.passaggio,
	);
	/* A French page names its octave index once, here: « (A4 = 440 Hz) » (QUEUE row 68; DESK DEFAULT). */
	const methodKey = $derived(methodLineKey({ generic: adapted.generic, typed: hasTypedCharacteristics, noScore: !analysisScore, samples: restsOnSamples(adapted) }));
	const methodLine = $derived(methodKey === null ? '' : (!model && analysisScore ? T('insights.method.silent') : fill(T(methodKey), { date: calibratedOn ?? '' })) + (model && language === 'fr' ? ` ${T('insights.r2.pitchKey')}` : '')); // '' only for the blank page with no voice: no NOTES (lane 78)
	const methodGeneric = $derived((!!model || !analysisScore) && isGenericMethodKey(methodKey)); // L4 follows the three generic Method lines

	// ── Words for the model ────────────────────────────────────────────
	const P = (p: Pitch) => pitchName(p, language);

	/* The phonation sentence, by where the tempo came from (`phonation-headline.ts`, row 48). */
	const headlineOf = (ph: PhonationSection): string => phonationHeadline(ph, { language, T, fill, formatSeconds, formatTempo });

	// ── The range offer (N.164) ────────────────────────────────────────
	/* Read once per mount; the decline holds for every song and every reload. */
	let offerDeclined = $state(rangeOfferDeclined(browserStore()));
	function declineOffer() {
		recordRangeOfferDecline(browserStore());
		offerDeclined = true;
	}
	const verdict = $derived(model ? verdictLine(model, offerDeclined) : null);
	const noneFlagged = $derived(!!model && model.findings.length === 0 && printsNoFindingsLine(model.verdict));

	// ── The blocks ─────────────────────────────────────────────────────
	const facts = $derived(commentNotes ? noteFacts(commentNotes, adapted.snapshot) : null);
	/* N.182: the one search for a key. It starts from `analysisScore`, the key the singer chose on MELODY (or the printed key) after the
	   octave reading, so every move is from the key INSIGHTS reads; the lines name the key it lands in by the ruler's own naming. */
	const keys = $derived.by((): KeyWords | null => {
		if (!model || !analysisScore) return null;
		const found = suggestKeys({ score: analysisScore, profile: adapted.snapshot, voiceType: voiceType?.voiceType, facts, vowelForEvent: vowelResolver ?? undefined, intake, verses });
		const source = analysisScore.keySignatures[0]?.signature;
		return found && keyWords(found, (semitones) => {
			// A source with no mode moves by interval (walk 5): the signature moves alike in either mode, so read it as major for the fifths alone.
			const key = source ? keyAfterTransposition(source.mode ? source : { ...source, mode: 'major' }, semitones) : null;
			const stop = key ? (keyRuler?.stopFor({ semitones: [semitones], keys: [key] }) ?? null) : null;
			return stop ? { stop, keyName: keyRuler?.keyNameFor(stop, language) } : {};
		}, language, intake);
	});
	const blocks = $derived.by((): PlacedBlock[] => {
		if (!analysisScore) return noScoreBlocks(methodLine, language);
		if (!model) return [{ group: 'totals', block: { kind: 'silence', lines: [T('insights.silence.begins')], action: links?.voice ? { label: T('insights.silence.openVoice'), run: links.voice } : undefined } }, { group: 'free', block: notesBlock(methodLine, null, language) }];
		const pricing = secondsPerQuaver(analysisScore);
		const typed = adapted.snapshot.tessitura;
		const untrusted = model.phonation.untrustedMeasures;
		return singerBlocks(
			{
				language,
				model,
				profile: adapted.snapshot,
				verdict,
				noneFlagged,
				transposed: !!keyRuler?.header(language),
				held: longestAboveSecondo(facts, analysisScore, verses.tag),
				outside: firstOutsideRange(analysisScore, adapted.snapshot, (id) => vowelResolver?.({ id } as never), verses.tag), load: primoLoad(analysisScore, model, adapted.snapshot, voiceType?.voiceType, verses),
				keys,
				comments: renderedComments.shown,
				more: renderedComments.more, folded: renderedComments.folded,
				hiddenBySettings: commentSelection?.hiddenBySettings ?? 0,
				tagOf: commentTag,
				barOf: commentBar,
				pitchOf: commentPitch,
				phonationHeadline: model.phonation.nothingSung ? null : headlineOf(model.phonation),
				tempoLink: ontempo ? T('tempo.change') : null,
				octave: suggestedShift !== 0 ? { shift: suggestedShift < 0 ? -1 : 1, applied: octaveShift !== 0, basis: reading.basis } : null,
				untrustedLine: untrusted
					? fill(T(untrusted.length === 1 ? 'insights.phonation.untrustedOne' : 'insights.phonation.untrustedMany'), { measures: untrusted.join(', ') })
					: null,
				split:
					model.figure && typed
						? cycleDoseSplit(model.figure.rows, pricing ? pricing.price : null, { low: pitchToMidi(typed.low), high: pitchToMidi(typed.high) })
						: null,
				cycles: model.figure?.cycles ?? null,
				turns: vowelResolver ? vowelTurns(analysisScore, adapted.snapshot, vowelResolver) : null,
				placeholders, generic: adapted.generic, voiceTypeLabel: placeholderLabel(adapted.generic, voiceType, language), events: commentRun?.events ?? null,
				method: methodLine,
				footnote: model.tessitura.measured ? T('insights.footnote.tessitura') : null,
			},
			(s) => formatSecondsFine(s, language),
		);
	});

	// ── Measuring, then pages ──────────────────────────────────────────
	/* The text column is the page's width less its margins; a squircle's
	   blocks sit inside its 1 px border and 26 px padding. */
	const COLUMN = $derived(dims.width - firstFrame.left - firstFrame.right);
	const INSIDE = $derived(COLUMN - 2 * 27);
	const GEOMETRY = { gap: 16, inner: 12, pad: 17, openPad: 5 };
	const widthOf = (b: PlacedBlock) => (b.group === 'free' ? COLUMN : INSIDE);

	let measureEls = $state<Array<HTMLElement | null>>([]);
	let heights = $state<number[]>([]);
	/* A screen-only block's height when its disclosure is closed: its summary line. */
	let closedHeights = $state<number[]>([]);
	/* QUEUE row 79, rule 2: where each prose block may break between lines. Figures, the conclusion with its
	   controls, and the cycles bar never break. */
	const BREAKS = new Set(['comment', 'event', 'prose', 'endnote', 'note', 'notes', 'more', 'keyreveal']);
	let breakTops = $state<number[][]>([]);
	let fontsReady = $state(0);
	$effect(() => {
		document.fonts?.ready.then(() => (fontsReady += 1));
	});
	/* MEASURED AFTER `tick()`, as the old page-one fit did: a child's layout
	   lands after this component's effect, and a ResizeObserver does not run
	   in a hidden browser tab. */
	$effect(() => {
		void blocks;
		void fontsReady;
		void language;
		let current = true;
		tick().then(() => {
			if (!current) return;
			untrack(() => {
				heights = measureEls.slice(0, blocks.length).map((el) => el?.offsetHeight ?? 0);
				closedHeights = measureEls.slice(0, blocks.length).map((el) => el?.querySelector('summary')?.offsetHeight ?? 0);
				breakTops = measureEls.slice(0, blocks.length).map((el, k) => (el && BREAKS.has(blocks[k].block.kind) ? breakOffsets(lineBoxes(el)) : []));
			});
		});
		return () => {
			current = false;
		};
	});

	/* NOTHING RUNS INTO THE FOOTER (QUEUE row 96; Dann 2026-10-14 03:10). "N more observations", the one screen-only
	   block, was never counted, so opening it ran its observations over the footer. Closed, it rides with the block before it
	   and the page it lands on is charged its summary line and the gap before it (`insights-geometry.ts`); print hides it and keeps the same pages.
	   Opened, it is paged like any block, at its opened height (the measurer draws it open), and the pages after it
	   re-flow on screen. Print closes it first (`beforeprint`), so paper always holds the closed pages. */
	let moreOpen = $state(false);
	/* N.182: "Show keys that reach higher" is the second screen-only disclosure; it opens and closes on its own. */
	let revealOpen = $state(false);
	const openOf = (k: number) => (blocks[k]?.block.kind === 'keyreveal' ? revealOpen : moreOpen);
	$effect(() => {
		let reopen = false;
		let reopenReveal = false;
		const before = () => {
			if (!moreOpen && !revealOpen) return;
			reopen = moreOpen;
			reopenReveal = revealOpen;
			moreOpen = false;
			revealOpen = false;
			flushSync();
		};
		const after = () => {
			if (reopen) moreOpen = true;
			if (reopenReveal) revealOpen = true;
			reopen = false;
			reopenReveal = false;
		};
		window.addEventListener('beforeprint', before);
		window.addEventListener('afterprint', after);
		return () => {
			window.removeEventListener('beforeprint', before);
			window.removeEventListener('afterprint', after);
		};
	});
	const printed = $derived(blocks.map((b, k) => ({ b, k })).filter(({ b, k }) => !b.screenOnly || openOf(k)));
	const pages = $derived.by((): Segment[][] => {
		if (!analysisScore) return [[]]; // the blank page is one sheet, drawn by `BlankState` (lane 78), not paginated
		// Back from printed indices to block indices; a screen-only block rides with the block before it.
		const back = printed.map(({ k }) => k);
		const run = (reserve: (page: number) => number) =>
			paginate(
				printed.map(({ b }) => b.group),
				printed.map(({ k }) => heights[k] ?? 0),
				{ ...GEOMETRY, capacity: (n) => dims.height - firstFrame.bottom - (n === 0 ? contentTop : subsequentTop) - reserve(n) },
				// QUEUE row 79, rule 3: the two charges float; the cycles block carries its squircle's heading and stays.
				printed.map(({ b }) => b.block.kind === 'pitches' || b.block.kind === 'vowels'),
				printed.map(({ k }) => breakTops[k] ?? []),
			).map((page) =>
				page.map((s) => ({
					...s,
					blocks: s.blocks.map((j) => back[j]),
					...(s.cuts ? { cuts: Object.fromEntries(Object.entries(s.cuts).map(([j, c]) => [back[Number(j)], c])) } : {}),
				})),
			);
		// A closed disclosure rides with the part of the block before it that ends that block, and the page it lands on pays for it (`insights-geometry.ts`).
		const riders = blocks.flatMap((b, k) => (b.screenOnly && !openOf(k) ? [{ block: k, charge: (closedHeights[k] ?? 0) + (b.group === 'free' ? GEOMETRY.gap : GEOMETRY.inner) }] : []));
		const pagesOut = chargeRiders(run, riders, heights);
		for (const r of riders) ridingSegment(pagesOut, r.block, heights)?.segment.blocks.push(r.block);
		return pagesOut;
	});
	const totalPages = $derived(pages.length);

	const runningHeader = $derived(formatRunningHeader(composer, scoreTitle ?? '', poet, language));
	const tryKey = (stop: KeyChoice) => keyRuler?.tryKey(stop);
</script>


{#snippet header()}
	<!-- Page 1 names its tab, above the compass, which keeps its place (QUEUE row 64). -->
	<RunningHeader headerText="" tabName={T('tab.insights')} accentInk="var(--rose-ink)" tabOnly />
	<TitleHeader
		title={scoreTitle ?? ''}
		composer={composerDisplay}
		poet={identityLine}
		translator=""
		opus=""
		{language}
		note={[keyRuler?.header(language), genericLede(adapted.generic && !!model, voiceType, language), placeholderLine(placeholders, language, 'insights', { formants, analysed: !!analyzed })]}
		onheightchange={(h) => (headerHeight = h)}
		markAccent="var(--rose-ink)"
		ruleAccent="var(--rose)"
		labelInk="var(--rose-ink)"
	>
		{#snippet aside()}
			{#if model?.figure}<CompassStave compass={model.figure.compass} clef={model.figure.clef} {language} />{/if}
		{/snippet}
	</TitleHeader>
{/snippet}

{#snippet blockAt(k: number, width: number, measuring = false)}
	<!-- Walk 5: the pages still name the old block indices for one update after the blocks change (a voice switch on this page); an index past the end draws nothing until the pages are fitted again, rather than throwing and stopping the page. -->
	{#if blocks[k]}
	<SingerBlock
		block={blocks[k].block}
		{language}
		{width}
		ontry={keyRuler ? tryKey : undefined}
		onaddrange={() => onaddrange?.()}
		{links}
		{methodGeneric}
		ondecline={declineOffer}
		onoctave={measuring ? undefined : () => ontoggleoctave?.()}
		ontempo={measuring ? undefined : () => ontempo?.()}
		open={measuring || openOf(k)}
		ontoggle={measuring ? undefined : (o) => (blocks[k].block.kind === 'keyreveal' ? (revealOpen = o) : (moreOpen = o))}
		song={[scoreTitle?.trim(), composer.trim()].filter(Boolean).join(' \u00b7 ')}
	/>
	{/if}
{/snippet}

{#snippet segment(s: Segment, column: number, inside: number)}
	{#if s.group === 'free'}
		{#each s.blocks as k (k)}{@render part(s, k, column)}{/each}
	{:else}
		<div class="squircle" class:open-top={s.openTop} class:open-bottom={s.openBottom}>
			{#each s.blocks as k (k)}{@render part(s, k, inside)}{/each}
		</div>
	{/if}
{/snippet}

<!-- QUEUE row 79, rule 2: a block broken between lines shows in a window of its part's height, shifted up by where
     the part begins, so the lines are the measured lines and nothing reflows. -->
{#snippet part(s: Segment, k: number, width: number)}
	{#if s.cuts?.[k]}
		<div class="part" class:screen-only={blocks[k].screenOnly} style="height: {s.cuts[k][1] - s.cuts[k][0]}px;" use:partFocus={s.cuts[k]}>
			<div style="margin-top: {-s.cuts[k][0]}px;">{@render blockAt(k, width)}</div>
		</div>
	{:else}
		<div class:screen-only={blocks[k].screenOnly}>{@render blockAt(k, width)}</div>
	{/if}
{/snippet}

<!-- The measurer: every block once, off screen, at its printed width. Inert, so its controls are never reached. -->
<div class="measurer" aria-hidden="true" inert>
	{#each blocks as b, k (k)}
		<div bind:this={measureEls[k]} style="width: {widthOf(b)}px;">{@render blockAt(k, widthOf(b), true)}</div>
	{/each}
</div>


<!-- INSIGHTS draws the page and `PageFit` scales it under 1400 px, as Text and the marked score do. Ruled by Dann, 2026-11-18 23:36. -->
<PageFit fit={isMobile} pageWidth={dims.width}>
	{#snippet content()}
		<div class="insights-container">
			{#each pages as page, n (n)}
				<article
					class="paper-page insights-page"
					style="width: {dims.width}px; height: {dims.height}px;"
					aria-label={fill(T('insights.pageAria'), { n: n + 1, total: totalPages })}
				>
					{#if n === 0}
						{@render header()}
					{:else}
						<RunningHeader headerText={runningHeader} tabName={T('tab.insights')} accent="var(--rose)" onheightchange={(h) => (runningHeight = h)} />
					{/if}
					{#if analysisScore}
						<div class="column" style="top: {n === 0 ? contentTop : subsequentTop}px; left: {firstFrame.left}px; right: {firstFrame.right}px;">
							{#each page as s, j (j)}{@render segment(s, COLUMN, INSIDE)}{/each}
						</div>
					{:else if headerHeight > 0 && footHeight > 0}
						<!-- Lane 78, 79: the blank state, one squircle anchored below the title rule in the one shared frame, drawn once both are measured. Its NOTES are this page's own notes block. -->
						<BlankState {language} accent="var(--rose)" ink="var(--rose-ink)" frame={blankFrame(headerHeight, footHeight)} paragraphs={[T('insights.blank'), T(askKey(adapted.completeness.formants ? 'score' : 'both'))]} links={{ input: links?.input, voice: links?.voice }} underneath={blocks.length > 0}>
							{#if blocks.length}{@render blockAt(0, COLUMN)}{/if}
						</BlankState>
					{/if}
					<!-- QUEUE row 79: the footnote and the method line are endnotes now, in Notes; every page's footer is the same. -->
					<PageFooter pageNumber={n + 1} {totalPages} {language} hairlineAccent="var(--rose)" onheightchange={n === 0 ? (h) => (footHeight = h) : undefined} />
				</article>
			{/each}
		</div>
	{/snippet}
</PageFit>

<style>
	/* The page stack: `MarkupPane`'s `.markup-paper-container`, whose
	   declarations are byte-identical to `Paper.svelte`'s `.paper-container`. */
	.insights-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2rem;
		padding-bottom: 2rem;
	}

	.paper-page {
		position: relative;
		box-sizing: border-box;
		background: var(--paper-cream);
		box-shadow: 0 3px 12px rgba(0, 0, 0, 0.35);
		flex-shrink: 0;
	}

	.column {
		position: absolute;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	/* ── The squircle ─────────────────────────────────────────
	   The watch band's outline: 12 px radius, 1 px dusty rose, cream inside.
	   Open at a page break, as the accepted drawing shows. */
	.squircle {
		box-sizing: border-box;
		border: 1px solid var(--rose);
		border-radius: 12px;
		padding: 16px 26px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.squircle.open-top {
		border-top: none;
		border-top-left-radius: 0;
		border-top-right-radius: 0;
		padding-top: 5px;
	}

	.squircle.open-bottom {
		border-bottom: none;
		border-bottom-left-radius: 0;
		border-bottom-right-radius: 0;
		padding-bottom: 5px;
	}

	.part {
		overflow: hidden;
	}

	.measurer {
		position: absolute;
		left: -20000px;
		top: 0;
		visibility: hidden;
		pointer-events: none;
	}

	.measurer > div {
		box-sizing: border-box;
	}

	@media print {
		.paper-page {
			box-shadow: none;
			background: white;
		}

		.screen-only {
			display: none;
		}
	}
</style>
