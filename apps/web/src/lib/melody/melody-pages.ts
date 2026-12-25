/**
 * MELODY's pagination (strophic lane A, brief r5, D5 and the extraction under
 * "Ratchets").
 *
 * `MarkupPane.svelte` hands this module the notated score, verse 1's analysis,
 * and verse 1's five channels, and gets pages back. For a song with one verse, or
 * where no later pass is kept, it is `paginateScore` on the notated score with
 * the same options, and the output is byte-identical to the call it replaced
 * (D8, `strophic-byte-baseline.test.ts`). For a strophic song it paginates the
 * render score (`renderScoreOf`, `@ilya/score-parser`) in place of the notated
 * one, with each later verse built the way verse 1 is: its own view
 * (`verseView`), its own underlay resolvers, its own analysis, keyed by derived
 * ids. A later verse's note that the singer's map holds (`score/word-line.ts`)
 * draws from it, as verse 1's does (lane B, 2026-12-24).
 *
 * Agrees with: `MarkupPane.svelte` (verse 1's live channels), `render-score.ts`
 * (the derived id form `<id>~v<k>`), and `render-seam.ts` (what the page does to
 * a later pass's markup).
 */
import {
	analyzeScore,
	derivedId,
	paginateScore,
	renderScoreOf,
	scoreInPerformanceOrder,
	systemSeam,
	type AnalyzedScore,
	type PaginatedScore,
	type ParsedScore,
	type RenderScore,
	type StaffRenderOptions,
	type VoiceProfileSnapshot,
} from '@ilya/score-parser';
import { applyNotationPreferences, type NotationPreferences } from '@ilya/phonology';
import { verseResolvers } from '$lib/analysis/verse-resolvers';
import { resolveAdvice } from '$lib/analysis/advice-resolver';
import { mirroredIds } from '$lib/score/word-line';
import { withPairedVowel, type DrawnUnderlay, type PairingMap } from '$lib/score/pairings';
import type { EngravingValues } from '$lib/score/engraving';
import { t, type Language } from '$lib/i18n';

/** Verse 1's five channels to the renderer, as `MarkupPane.svelte` derives them. */
export interface MelodyChannels {
	ipaPreview?: Record<string, string>;
	withheldIpa?: ReadonlySet<string>;
	cyrPreview?: Record<string, string>;
	sylTypePreview?: Record<string, 'whole' | 'start' | 'middle' | 'end'>;
	melismaPreview?: ReadonlySet<string>;
}

/** What a later verse is built from. */
export interface VerseBuild {
	profile: VoiceProfileSnapshot;
	notationPrefs: NotationPreferences;
	openSyllabification: boolean;
	/** The placements, every verse's, with what each draws and the notes that draw nothing: MELODY's own, for verse 1 and here alike. */
	pairings?: PairingMap;
	drawnUnderlay?: DrawnUnderlay;
	blankUnderlay?: ReadonlySet<string>;
}

export interface MelodyPagesInput {
	/** The notated score the page reads (octave and key applied). */
	score: ParsedScore;
	/** Verse 1's analysis. */
	analyzed: AnalyzedScore;
	clef?: StaffRenderOptions['clef'] | null;
	pageWidth: number;
	pageHeight: number;
	laterPageHeight: number;
	engraving: EngravingValues;
	channels: MelodyChannels;
	font?: { prepared: StaffRenderOptions['font']; family: string };
	/** Present when the page can build later verses; absent, a later pass would carry no vowel. */
	verses?: VerseBuild;
	/** The language of the verse label and tag (ratified strings, `markup.verseLabel` and `markup.verseTag`). */
	language?: Language;
}

export interface MelodyPages extends PaginatedScore {
	/** The render score that was paginated, or the notated score's identity report when none was kept. */
	render: RenderScore;
	/** The analysis the pages were drawn from: verse 1's, plus each later verse's under derived ids. The legend reads every verse. */
	analyzed: AnalyzedScore;
	/** The withheld set the pages were drawn from, later verses included; undefined when nothing is withheld. */
	withheld: ReadonlySet<string> | undefined;
	/** The five channels the pages were drawn from, later verses included under derived ids: the Loupe reads one verse's (`channelsOfPlace`). */
	channels: MelodyChannels;
}

/** One later verse's analysis and five channels, keyed by derived ids (D5). */
function laterVerse(score: ParsedScore, lyricNumber: number, place: number, build: VerseBuild) {
	const { view, resolvers } = verseResolvers(score, lyricNumber, build.openSyllabification);
	const analysisScore = scoreInPerformanceOrder(view).score;
	const vowel = withPairedVowel((ev: { id: string; own: Parameters<typeof resolvers.vowel>[0] }) => resolvers.vowel(ev.own), build.pairings, build.drawnUnderlay);
	const analysed = resolveAdvice(analyzeScore(analysisScore, build.profile, (ev) => vowel({ id: derivedId(ev.id, place), own: ev })));
	const events: AnalyzedScore['events'] = {};
	for (const [id, ev] of Object.entries(analysed.events)) events[derivedId(id, place)] = { ...ev, eventId: derivedId(id, place) };
	const ipa: Record<string, string> = {};
	const cyr: Record<string, string> = {};
	const withheld = new Set<string>();
	for (const ev of view.vocalLine) {
		const id = derivedId(ev.id, place);
		// The singer's syllable outranks the reading, its withholding included (R7); its Cyrillic is already in MELODY's own channel.
		const placed = build.pairings?.[id];
		if (placed?.kind === 'syllable') {
			ipa[id] = applyNotationPreferences(build.drawnUnderlay?.[id]?.ipa ?? placed.ipa, build.notationPrefs, true);
			continue;
		}
		if (build.blankUnderlay?.has(id)) continue; // it draws nothing: the empty strings are in MELODY's own channels
		const sound = resolvers.ipa(ev);
		if (sound) ipa[id] = applyNotationPreferences(sound, build.notationPrefs, true);
		const modern = resolvers.cyrillic?.(ev);
		if (modern !== undefined) cyr[id] = modern;
		if (resolvers.withheld(ev)) withheld.add(id);
	}
	return { events, ipa, cyr, withheld };
}

export function paginateMelody(i: MelodyPagesInput): MelodyPages {
	const render = renderScoreOf(i.score);
	const base = {
		...(i.clef ? { clef: i.clef } : {}),
		pageWidth: i.pageWidth,
		pageHeight: i.pageHeight,
		laterPageHeight: i.laterPageHeight,
		marginTop: 0,
		marginBottom: 0,
		marginLeft: 0,
		marginRight: 0,
		lineGap: i.engraving.lineGap,
		pxPerWhole: i.engraving.pxPerWhole,
		minGap: i.engraving.minGap,
		systemGap: i.engraving.systemGap,
		leftMargin: i.engraving.leftMargin,
		...(i.font ? { font: i.font.prepared, fontFamily: i.font.family } : {}),
	};
	const c = i.channels;
	const lang = i.language ?? 'en';
	if (render.path === 'notated' || !i.verses) {
		const out = paginateScore(i.score, i.analyzed, {
			...base,
			...(c.ipaPreview ? { ipaPreview: c.ipaPreview } : {}),
			...(c.withheldIpa ? { withheldIpa: c.withheldIpa } : {}),
			...(c.cyrPreview ? { cyrPreview: c.cyrPreview } : {}),
			...(c.sylTypePreview ? { sylTypePreview: c.sylTypePreview } : {}),
			...(c.melismaPreview ? { melismaPreview: c.melismaPreview } : {}),
		});
		return { ...out, render, analyzed: i.analyzed, withheld: c.withheldIpa, channels: c };
	}
	// A strophic song: verse 1's channels plus each later verse's, under derived ids.
	const events = { ...i.analyzed.events };
	const ipa = { ...(c.ipaPreview ?? {}) };
	const cyr = { ...(c.cyrPreview ?? {}) };
	const withheld = new Set(c.withheldIpa ?? []);
	for (let place = 2; place <= render.verses.length; place++) {
		const v = laterVerse(i.score, render.verses[place - 1], place, i.verses);
		Object.assign(events, v.events);
		Object.assign(ipa, v.ipa);
		Object.assign(cyr, v.cyr);
		for (const id of v.withheld) withheld.add(id);
	}
	// A later-pass copy of a bar of one line (a refrain, a second ending) draws verse 1's own words from verse 1's channels under the bare id,
	// so a correction made there (a placed syllable, a spelling, a melisma) reaches every copy. The later verse's own channels are dropped for it.
	const sylType = c.sylTypePreview ? { ...c.sylTypePreview } : undefined;
	const melisma = c.melismaPreview ? new Set(c.melismaPreview) : undefined;
	for (const id of mirroredIds(i.score, render)) {
		if (!c.ipaPreview && !render.liveVerse1Ids.has(id)) continue; // verse 1 transcribes nothing: a refrain's copy keeps its own reading
		const bare = id.replace(/~v\d+/, '');
		delete ipa[id];
		delete cyr[id];
		withheld.delete(id);
		if (c.ipaPreview && bare in c.ipaPreview) ipa[id] = c.ipaPreview[bare];
		if (c.cyrPreview && bare in c.cyrPreview) cyr[id] = c.cyrPreview[bare];
		if (c.withheldIpa?.has(bare)) withheld.add(id);
		if (sylType && c.sylTypePreview && bare in c.sylTypePreview) sylType[id] = c.sylTypePreview[bare];
		if (melisma && c.melismaPreview?.has(bare)) melisma.add(id);
		delete events[id];
		if (i.analyzed.events[bare]) events[id] = { ...i.analyzed.events[bare], eventId: id };
	}
	const channels: MelodyChannels = {
		ipaPreview: ipa,
		cyrPreview: cyr,
		...(withheld.size > 0 ? { withheldIpa: withheld } : {}),
		...(sylType ? { sylTypePreview: sylType } : {}),
		...(melisma ? { melismaPreview: melisma } : {}),
	};
	const out = paginateScore(render.score, { ...i.analyzed, events }, {
		...base,
		...channels,
		breakRunsAt: render.boundaries,
		seam: systemSeam(render.bars, {
			label: (place) => t('markup.verseLabel', lang).replace('%s', String(place)),
			tag: (bar, place) => t('markup.verseTag', lang).replace('%m', bar).replace('%v', String(place)),
		}, render.liveIds),
	});
	return { ...out, render, analyzed: { ...i.analyzed, events }, withheld: withheld.size > 0 ? withheld : undefined, channels };
}
