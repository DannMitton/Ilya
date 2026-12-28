/**
 * THE INSIGHTS PAGE AS BLOCKS (QUEUE row 66, Design round 2). Every sentence the
 * page prints is decided here, in order, as a list of blocks; the pane measures
 * the blocks and breaks them into pages (`paginate.ts`), and `SingerBlock.svelte`
 * draws one. Pure, so the rules a reader would argue with (which verdict, which
 * reasons, where the teacher line sits) have tests.
 *
 * The order is the ratified structure (`PRODUCT.md`, "How an Insights page is
 * organized", 2026-10-11 03:53): the opening frame; the conclusion, unboxed;
 * squircle 1, the moments; squircle 2, the totals; squircle 3, the sources.
 */
import { fill, joinList } from '$lib/phrasing';
import { pitchToMidi, type Pitch, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { pitchName } from '$lib/voice/note-picker';
import { fillVoiceType } from '$lib/voice/voiceTypes';
import { placeholderCommentSentence, placeholderTurnsSentence } from '$lib/analysis/placeholder-line';
import type { OctavePart } from '$lib/score/clef-choice';
import type { Run } from '../italics';
import type { RenderedComment } from './comment-text';
import { readingList } from './further-reading';
import { readingTopics, type EventPage } from './acoustic-event-text';
import { learnPointers } from './learn-pointers';
import type { InsightsModel } from './insights';
import { EVENT_CITATIONS } from './acoustic-event-sources';
import { highLineShare } from './voice-lines';
import type { TessituragramModel } from './tessituragram';
import type { VerdictLine } from './verdict';
import { PRIMO_LOAD_ROW, primoLoadText, type PrimoLoad } from './primo-load';
import { formatCycles, doseValue, type CycleDose, type CycleDoseSplit } from './singing-measures';
import type { KeyLine, KeyWords } from './key-lines';
import {
	articleFor,
	countWord,
	isUnlikely, onlyTooLow,
	percent,
	percentText,
	shareAboveSecondo,
	shareAtOrAbovePrimo,
	suggestsApproach,
	type NamedNote,
	type VowelTurns,
} from './singer-page';

/** Where a block sits: unboxed, or in one of the three squircles. */
export type Group = 'free' | 'moments' | 'totals' | 'sources';

export interface Reason {
	label: string;
	lines: string[];
}

export type Block =
	| { kind: 'frame'; text: string }
	| { kind: 'silence'; heading?: string; lines: string[]; withheld?: string[]; action?: { label: string; run: () => void } }
	| {
			kind: 'conclusion';
			heading: string;
			/** The verdict paragraph, or null when the range offer stands in its place. */
			paragraph: string | null;
			/** Time above the primo (`primo-load.ts`), its own paragraph where the verdict says something other than "this suits you". */
			load?: string;
			offer: boolean;
			/**
			 * The way forward (N.182, row 71): one to three key lines, each with its "Try this key" stop, or the one-line
			 * answer ("No alternate key suggested", "No workable key"), and the teacher line where no key is shown for a piece
			 * Ilya calls unlikely. The keys beyond the range sit in the `keyreveal` block that follows.
			 */
			forward: { lines: KeyLine[]; note?: string; teacher?: string } | null;
			reasons: Reason[];
	  }
	/** N.182: "Show keys that reach higher", screen only, directly after the conclusion; the pane holds whether it is open. */
	| { kind: 'keyreveal'; label: string; lines: KeyLine[] }
	/* `extra`: item 9's sentence, where its leap arrives on this comment's note. */
	/* `dashed` (QUEUE row 130): the finding rests on a placeholder fR1 and is ruled dashed (row 69); its `placeholder` sentence prints only where it names a vowel no earlier finding's sentence named. */
	| { kind: 'comment'; heading?: string; tag: string; comment: RenderedComment; teacher?: string; placeholder?: string; dashed?: true; extra?: Run[] }
	| { kind: 'more'; label: string; comments: Array<{ tag: string; comment: RenderedComment; teacher?: string; placeholder?: string; dashed?: true; extra?: Run[] }> }
	/** An acoustic-event note (`acoustic-event-text.ts`), its paragraphs in order. */
	| { kind: 'event'; heading?: string; paragraphs: Run[][]; placeholder?: string; dashed?: true; close?: Run[] }
	| { kind: 'note'; heading?: string; text: string }
	/** What the page still needs, and where to add it: VOICE in `text` is the link (`links.passaggi`). */
	| { kind: 'ask'; heading?: string; text: string }
	| { kind: 'cycles'; heading?: string; sentence: string; bar: { under: number; within: number; above: number } | null; legend: string[] }
	| { kind: 'pitches'; heading?: string; caption: string; figure: TessituragramModel; typedTessitura: { low: Pitch; high: Pitch } | null }
	| { kind: 'vowels'; heading?: string; caption: string; sub: string; turns: VowelTurns; ring: string | null; ringPlaceholder?: true; rows: Array<{ vowel: string; before: number; past: number; text: string; turn: string; placeholder?: true }>; placeholder?: string }
	/* `link` (row 48): the "Change the tempo" label that follows the phonation sentence, set as a tap that opens the tempo control. */
	| { kind: 'prose'; heading?: string; text: string; small?: boolean; link?: string }
	/** Row 47: the quiet octave line, directly under the phonation sentence. `shift` is the direction the range asks for; `applied` is whether it is. */
	| { kind: 'octave'; heading?: string; shift: -1 | 1; applied: boolean; basis?: 'range' | 'voiceType'; part?: OctavePart }
	/** One block per work cited (Further reading, 2026-11-03): its full reference once, then one line per topic it is cited for. */
	| { kind: 'endnote'; heading?: string; teacher?: string; /** The topic the whole list serves, printed once after the teacher line (`readingList`). */ sharedTopic?: string; reference: Run[]; topics: Run[][] }
	/** QUEUE row 79: the page's notes, once, at the end: the numbered footnote (HTML from i18n), then the method line. */
	| { kind: 'notes'; heading: string; footnote: string | null; method: string };

export interface PlacedBlock {
	group: Group;
	block: Block;
	/** Drawn on screen only; never printed (the range offer's decline, the comments behind "more"). */
	screenOnly?: boolean;
}

export interface BlockInputs {
	language: Language;
	model: InsightsModel;
	profile: VoiceProfileSnapshot;
	verdict: VerdictLine | null;
	/** "Nothing in this piece is flagged" joins the verdict. */
	noneFlagged: boolean;
	/** The singer has moved the song to another key on MELODY; the "unlikely" line then says "in this key", not "as written" (walk 5). */
	transposed?: boolean;
	held: (NamedNote & { seconds: number }) | null;
	outside: (NamedNote & { direction: 'above' | 'below' }) | null;
	/** N.182: the key lines, the one-line answer, and the reveal, or null with no typed range or no score. */
	keys?: KeyWords | null;
	comments: RenderedComment[];
	more: RenderedComment[];
	/** QUEUE row 130: later notes of a demand that print no entry of their own (`explainOnce`); named in their full entry's bars, and counted here. */
	folded?: RenderedComment[];
	hiddenBySettings: number;
	tagOf: (r: RenderedComment) => string;
	/** The printed bar a comment sits in. */
	barOf: (r: RenderedComment) => string;
	/** The pitch of a comment's sung note as the page names it, '' where it has none. Never parsed out of `tagOf`. */
	pitchOf: (r: RenderedComment) => string;
	phonationHeadline: string | null;
	/** Row 47: set only where the singer's range would shift the voice line, else absent or null. */
	octave?: { shift: -1 | 1; applied: boolean; basis?: 'range' | 'voiceType'; part?: OctavePart } | null;
	/** Row 48: the label of the tap that opens the tempo control, drawn after the phonation sentence. Absent draws none. */
	tempoLink?: string | null;
	untrustedLine: string | null;
	split: CycleDoseSplit | null;
	cycles: CycleDose | null;
	turns: VowelTurns | null;
	/** The vowels the page uses whose fR1 is a placeholder (QUEUE row 69). */
	placeholders?: readonly string[];
	/** Step 8: the voice has only placeholder values (`AdaptedProfile.generic`); a finding's placeholder sentence then leaves out its remedy. */
	generic?: boolean;
	/** The voice type's label for a placeholder page (`placeholderLabel`, `identity.ts`); undefined where there is none (any voice not on placeholders, and "Not sure" and no type, which take no placeholder profile), and the chart's caption then keeps `insights.r2.vowels.against`. */
	voiceTypeLabel?: string;
	/** QUEUE row 79: the method line, and the tessitura footnote where the page prints its marker. */
	method?: string;
	/** The acoustic-event notes, item 9's joins, and item 6's share line. Absent prints none. */
	events?: EventPage | null;
	/** More than half of the singing above the primo, for a voice whose primo *Ilya* measures. Absent prints none. */
	load?: PrimoLoad | null;
	footnote?: string | null;
}

function doseText(d: CycleDose, language: Language): string {
	return d.kind === 'point' || Math.round(d.low) === Math.round(d.high)
		? formatCycles(d.kind === 'point' ? d.cycles : d.low, language)
		: fill(t('insights.fit.span', language), { low: formatCycles(d.low, language), high: formatCycles(d.high, language) });
}

function secondsText(s: { kind: 'point'; seconds: number } | { kind: 'range'; low: number; high: number } | null, language: Language, fine: (n: number) => string): string {
	if (!s) return '';
	if (s.kind === 'point') return fine(s.seconds);
	const [low, high] = [fine(s.low), fine(s.high)];
	return low === high ? low : fill(t('insights.fit.span', language), { low, high }); // "3 s", never "3 s to 3 s" (beta check, 2026-12-17, item 5)
}

/** The blocks, in reading order, each with its squircle. */
export function singerBlocks(i: BlockInputs, formatFine: (seconds: number) => string): PlacedBlock[] {
	const { language, model, profile } = i;
	const placeholders = new Set(i.placeholders ?? []);
	const T = (key: string) => t(key, language);
	const N = (p: Pitch) => pitchName(p, language);
	const out: PlacedBlock[] = [];

	out.push({ group: 'free', block: { kind: 'frame', text: T('insights.r2.frame') } });

	// ── The conclusion ────────────────────────────────────────────────
	const share = shareAtOrAbovePrimo(model.phonation.zones);
	const above = shareAboveSecondo(model.phonation.zones);
	const primo = profile.passaggio?.primo;
	const secondo = profile.passaggio?.secondo;
	const unlikely = isUnlikely(model);
	// RULED 2026-12-26: where every note fits the range and the song lies high, this line stands in place of the verdict on
	// the working zone. `outside-tessitura` is given only where the range fits (`verdictOf`).
	const high = model.verdict === 'outside-tessitura' ? highLineShare(model.time, profile.tessitura) : null;
	let highPrinted = false;
	const verdictText = (key: string): string => {
		if (high === null) return T(key);
		highPrinted = true;
		return fill(T('insights.verdict.highLine'), { share: percentText(high, language) });
	};

	let paragraph: string | null = null;
	let load: string | null = null;
	let forward: Extract<Block, { kind: 'conclusion' }>['forward'] = null;
	const keys = i.keys ?? null;
	// Walk 5 (RULED by Dann 2026-12-09 09:26 Toronto): « Rien … n’est signalé » does not stand beside places named under
	// « Là où cette pièce rencontre votre voix »; with any comment or acoustic-event note shown, the sentence goes.
	const noneFlagged = i.noneFlagged && i.comments.length === 0 && i.more.length === 0 && (i.events?.notes.length ?? 0) === 0 && i.hiddenBySettings + (i.events?.hidden ?? 0) === 0;

	if (unlikely) {
		const shareOk = share !== null && share > 0 && !!primo && !onlyTooLow(model);
		const heldOk = !!i.held && !!secondo;
		const parts: string[] = [];
		const heldVars = i.held
			? { bar: i.held.measure, a: articleFor(i.held.pitch), pitch: N(i.held.pitch), vowel: `[${i.held.vowel}]`, s: Math.round(i.held.seconds), secondo: secondo ? N(secondo) : '' }
			: null;
		if (shareOk && heldOk) parts.push(fill(T('insights.r2.unlikely.shareHeld'), { n: percent(share!), primo: N(primo!), ...heldVars! }));
		else if (heldOk) parts.push(fill(T('insights.r2.unlikely.held'), heldVars!));
		else if (shareOk) parts.push(fill(T('insights.r2.unlikely.share'), { n: percent(share!), primo: N(primo!) }));
		if (i.outside && profile.range) {
			parts.push(
				fill(T('insights.r2.unlikely.range'), {
					bar: i.outside.measure,
					a: articleFor(i.outside.pitch),
					pitch: N(i.outside.pitch),
					low: N(profile.range.lowest),
					high: N(profile.range.highest),
				}),
			);
		}
		const reasons = (shareOk ? 1 : 0) + (heldOk ? 1 : 0) + (i.outside ? 1 : 0);
		const inKey = i.transposed ? '.inKey' : '';
		if (reasons >= 2) parts.push(T(`insights.r2.unlikely.together${inKey}`));
		else if (reasons === 1) parts.push(T(`insights.r2.unlikely.alone${inKey}`));
		else if (i.verdict?.kind === 'verdict') parts.push(verdictText(i.verdict.key));
		paragraph = parts.join(' ');
		if (i.load) load = primoLoadText(i.load, shareOk ? 'noShare' : 'alone', language);
	} else if (i.load) {
		// « Rien … n’est signalé » does not stand beside it, as it does not beside a named place (walk 5).
		if (model.verdict === 'fit' || model.verdict === 'range-only') paragraph = primoLoadText(i.load, 'suits', language);
		else {
			if (i.verdict?.kind === 'verdict') paragraph = verdictText(i.verdict.key);
			load = primoLoadText(i.load, 'alone', language);
		}
	} else if (i.verdict?.kind === 'verdict') {
		paragraph = verdictText(i.verdict.key) + (noneFlagged ? ` ${T('insights.findings.none')}` : '');
	} else if (noneFlagged && i.verdict?.kind !== 'offer') {
		paragraph = T('insights.findings.none');
	}
	// N.182: the way forward is the one search's words, whatever the verdict. Where Ilya calls the key unlikely and no key is shown, the teacher line stands under the answer.
	// Walk 5 (Dann, 2026-12-09 01:17 Toronto): when nothing is flagged, the "no better key" line goes. Under « Rien … n’est
	// signalé », its « ces difficultés » named difficulties the page had just said were not there.
	const note = keys?.kind === 'noneBetter' && noneFlagged ? undefined : keys?.note;
	if (keys && (keys.lines.length > 0 || note)) {
		const teacher = unlikely && keys.lines.length === 0 && (keys.kind === 'noWorkable' || keys.kind === 'noneBetter');
		forward = { lines: keys.lines, ...(note ? { note } : {}), ...(teacher ? { teacher: T('insights.r2.teacherA') } : {}) };
	}

	// ── The reasons ───────────────────────────────────────────────────
	const reasons: Reason[] = [];
	const r = model.range;
	if (r.measured && r.reference) {
		reasons.push({
			label: T('insights.r2.reason.range'),
			lines: [
				fill(T(r.flag === 'contained' ? 'insights.r2.range.inside' : 'insights.r2.range.outside'), {
					low: N(r.measured.low),
					high: N(r.measured.high),
					lo: N(r.reference.low),
					hi: N(r.reference.high),
				}),
			],
		});
	}
	const keyLines: string[] = [];
	if (share !== null && primo && secondo) {
		const m = above !== null ? percent(above) : 0;
		keyLines.push(
			m === 0
				? fill(T('insights.r2.primo.none'), { n: percent(share), p: N(primo), s: N(secondo) })
				: fill(T('insights.r2.primo.some'), { n: percent(share), m, p: N(primo), s: N(secondo) }),
		);
	}
	// The count takes in the whoop note's notes too, so it agrees with the bars named under the heading (walk 5).
	const ringed = i.events?.ringed;
	const meetings = [...i.comments, ...(i.folded ?? [])].filter((c) => !!c.comment.resonance && !ringed?.ids.has(c.comment.eventId));
	const met = meetings.length + (ringed?.ids.size ?? 0);
	if (met === 1) {
		const one = meetings.length === 1 ? { vowel: meetings[0].comment.vowel, bar: i.barOf(meetings[0]) } : ringed!.one!;
		keyLines.push(fill(T('insights.r2.fr1.one'), { vowel: `[${one.vowel}]`, bar: one.bar, heading: T('insights.r2.moments') }));
	} else if (met > 1) {
		keyLines.push(fill(T('insights.r2.fr1.many'), { count: capital(countWord(met, language)), heading: T('insights.r2.moments') }));
	}
	const bars = model.passaggioBars;
	if (bars.length === 1) keyLines.push(fill(T('insights.r2.nearPassaggioOne'), { bars: bars[0] }));
	else if (bars.length > 1) keyLines.push(fill(T('insights.r2.nearPassaggio'), { count: countWord(bars.length, language), bars: joinList(bars, language) }));
	if (keyLines.length > 0) reasons.push({ label: T('insights.r2.reason.key'), lines: keyLines });

	out.push({
		group: 'free',
		block: { kind: 'conclusion', heading: T('insights.verdict.heading'), paragraph, ...(load ? { load } : {}), offer: i.verdict?.kind === 'offer', forward, reasons },
	});
	if (keys?.reveal) out.push({ group: 'free', screenOnly: true, block: { kind: 'keyreveal', label: keys.reveal.label, lines: keys.reveal.lines } });

	// ── Squircle 1, the moments ───────────────────────────────────────
	// QUEUE row 69: a comment whose firing reads a placeholder fR1 says so in its own sentence.
	const onPlaceholder = (c: RenderedComment) =>
		placeholders.has(c.comment.vowel) && (!!c.comment.resonance || !!c.comment.turn || (c.comment.challenges ?? []).some((ch) => ch === 'resonance' || ch === 'turn' || ch === 'closedU'));
	// QUEUE row 130: the vowels each finding's placeholder sentence names, so the page prints each sentence once (below).
	const phVowels = new Map<object, readonly string[]>();
	/** What each observation is about, for its pointer to LEARN. */
	const pointsTo = new Map<object, { vowels?: readonly string[]; cluster?: boolean }>();
	const moment = (c: RenderedComment) => {
		const m = {
			tag: i.tagOf(c),
			comment: c,
			// Under a second paragraph of other approaches the line is plural (Dann 2026-11-04 09:34); the condition is the one that draws the paragraph.
			// A later entry (row 130) keeps only the suggestions its full entry did not print, with no second paragraph: plural by their count.
			...(suggestsApproach(c) ? { teacher: T((c.pointBack ? c.visible.length > 1 : c.hidden.length > 0) ? 'insights.r2.teacherA.many' : 'insights.r2.teacherA') } : {}),
			// In a voice-type view the lede says it once (C1), so a finding carries the dash and no sentence.
			...(onPlaceholder(c) ? (i.generic ? { dashed: true as const } : { placeholder: placeholderCommentSentence(c.comment.vowel, language), dashed: true as const }) : {}),
			...(i.events?.joins.has(c.comment.eventId) ? { extra: i.events.joins.get(c.comment.eventId)! } : {}),
		};
		if ('placeholder' in m && m.placeholder) phVowels.set(m, [c.comment.vowel]);
		pointsTo.set(m, { vowels: [c.comment.vowel] });
		return m;
	};
	// The acoustic-event notes sit among the comments in performance order, each at its first place.
	const ordered: Array<{ order: number; block: Block }> = [
		...i.comments.map((c) => {
			const m = moment(c);
			const block = { kind: 'comment', ...m } as Block;
			if (phVowels.has(m)) phVowels.set(block, phVowels.get(m)!);
			pointsTo.set(block, pointsTo.get(m)!);
			return { order: c.comment.order, block };
		}),
		...(i.events?.notes ?? []).map((n) => {
			const block = { kind: 'event', paragraphs: n.paragraphs, ...(n.placeholder ? { placeholder: n.placeholder, dashed: true } : {}), ...(n.close ? { close: n.close } : {}) } as Block;
			if (n.placeholder) phVowels.set(block, n.placeholderVowels ?? []);
			pointsTo.set(block, { vowels: n.vowels, cluster: n.softCluster });
			return { order: n.order, block };
		}),
	];
	const moments: Block[] = ordered.sort((a, b) => a.order - b.order).map((x) => x.block);
	const moreMoments = i.more.map(moment);
	// QUEUE row 130, A PLACEHOLDER SENTENCE ONCE: walking the page in order (the moments, then "more"), a finding's
	// sentence prints only where it names a vowel no earlier sentence named; every such finding keeps its dashed rule.
	// The page top's `placeholder.line.*` already explains the placeholders and the dashes.
	const named = new Set<string>();
	for (const b of [...moments, ...moreMoments] as object[]) {
		const vowels = phVowels.get(b);
		if (!vowels) continue;
		if (vowels.length > 0 && vowels.every((v) => named.has(v))) delete (b as { placeholder?: string }).placeholder;
		else vowels.forEach((v) => named.add(v));
	}
	// THE POINTERS TO LEARN, in the same walk: each passage once, on the first observation it serves (`learn-pointers.ts`).
	const pointers = learnPointers(language);
	for (const b of [...moments, ...moreMoments] as object[]) {
		const about = pointsTo.get(b);
		const pointer = about?.cluster ? pointers.forCluster() : pointers.forVowels(about?.vowels ?? []);
		if (!pointer) continue;
		if ('paragraphs' in b) {
			const paras = (b as { paragraphs: Run[][] }).paragraphs;
			(b as { paragraphs: Run[][] }).paragraphs = [...paras.slice(0, -1), [...paras[paras.length - 1], { text: ' ' }, ...pointer]];
		} else {
			const m = b as { extra?: Run[] };
			m.extra = m.extra ? [...m.extra, { text: ' ' }, ...pointer] : pointer;
		}
	}
	const hiddenNotes = i.hiddenBySettings + (i.events?.hidden ?? 0);
	if (hiddenNotes > 0) {
		moments.push({
			kind: 'note',
			text: hiddenNotes === 1 ? T('comment.hidden.one') : fill(T('comment.hidden.many'), { n: hiddenNotes }),
		});
	}
	if (moments.length > 0) {
		withHeading(moments[0], T('insights.r2.moments'));
		for (const b of moments) out.push({ group: 'moments', block: b });
	}
	if (i.more.length > 0) {
		out.push({
			group: 'moments',
			screenOnly: true,
			block: {
				kind: 'more',
				label: i.more.length === 1 ? T('comment.more.one') : fill(T('comment.more.many'), { n: i.more.length }),
				comments: moreMoments,
			},
		});
	}
	// With no passaggi typed, the notes near them can't be named: the section ends by asking for both, or holds the ask alone. It prints, as MELODY's own ask does (DESK DEFAULT).
	if (!profile.passaggio) out.push({ group: 'moments', block: { kind: 'ask', ...(moments.length === 0 ? { heading: T('insights.r2.moments') } : {}), text: T('insights.r2.needPassaggi') } });

	// ── Squircle 2, the totals ────────────────────────────────────────
	const totals: Block[] = [];
	if (model.phonation.nothingSung) {
		totals.push({ kind: 'prose', text: T('insights.fit.nothingSung') });
	} else {
		if (i.cycles) {
			const legend: string[] = [];
			let bar: { under: number; within: number; above: number } | null = null;
			if (i.split && profile.tessitura) {
				const u = doseValue(i.split.under);
				const w = doseValue(i.split.within);
				const a = doseValue(i.split.above);
				const sum = u + w + a;
				if (sum > 0) bar = { under: u / sum, within: w / sum, above: a / sum };
				legend.push(
					fill(T('insights.r2.cycles.under'), { n: doseText(i.split.under, language) }),
					fill(T('insights.r2.cycles.within'), { n: doseText(i.split.within, language), low: N(profile.tessitura.low), high: N(profile.tessitura.high) }),
					fill(T('insights.r2.cycles.above'), { n: doseText(i.split.above, language) }),
				);
			}
			totals.push({ kind: 'cycles', sentence: fill(T('insights.r2.cycles'), { n: doseText(i.cycles, language) }), bar, legend });
		}
		if (i.untrustedLine) totals.push({ kind: 'prose', text: i.untrustedLine });
		if (model.figure) {
			totals.push({
				kind: 'pitches',
				caption: T(model.figure.scale === 'seconds' ? 'insights.figure.caption' : 'insights.figure.captionQuavers'),
				figure: model.figure,
				typedTessitura: profile.tessitura ?? null,
			});
		}
		if (i.turns) {
			const rows = i.turns.rows.map((row) => {
				const amount = secondsText(row.seconds, language, formatFine);
				const p = secondsText(row.past, language, formatFine);
				const pct = (x: number) => fill(T('insights.phonation.share'), { n: percent(x) });
				const pastAmount = row.past ? p : pct(row.pastShare);
				// An unsung vowel prints a whole zero, as the vowel chart did; one with nothing past its turn prints its time alone.
				let text: string;
				if (!row.sung) text = '0\u00a0s';
				else if (!row.turn) text = fill(T('insights.r2.vowels.noTurn'), { s: amount });
				else if (row.pastShare <= 0) text = amount;
				else if (row.pastShare >= row.share - 1e-12) text = fill(T('insights.r2.vowels.allPast'), { s: amount });
				else text = fill(T('insights.r2.vowels.somePast'), { s: amount, p: pastAmount });
				return {
					vowel: row.vowel,
					before: (row.share - row.pastShare) / (i.turns!.maxShare || 1),
					past: row.pastShare / (i.turns!.maxShare || 1),
					text,
					turn: row.turn ? fill(T('insights.r2.vowels.turns'), { pitch: N(row.turn) }) : '',
					...(row.turn && placeholders.has(row.vowel) ? { placeholder: true as const } : {}),
				};
			});
			// In a voice-type view the lede says once that the page uses research-based values (C1), so the dashed bars carry no sentence; only a
			// personal profile's synthetic values are named here (C8).
			const dashed = i.generic ? null : placeholderTurnsSentence(rows.filter((r) => r.placeholder).map((r) => r.vowel), language);
			totals.push({
				kind: 'vowels',
				caption: T('insights.phonation.byVowel'),
				sub: i.generic && i.voiceTypeLabel ? fillVoiceType(T('insights.r2.vowels.against.generic'), i.voiceTypeLabel, language) : T('insights.r2.vowels.against'),
				turns: i.turns,
				ring: i.turns.pastShare !== null ? fill(T('insights.r2.vowels.ring'), { n: percent(i.turns.pastShare) }) : null,
				// Step 5: the ring's share sums every row, so it is dashed where any row with a turn rests on a placeholder.
				...(rows.some((r) => r.placeholder) ? { ringPlaceholder: true as const } : {}),
				rows,
				...(dashed ? { placeholder: dashed } : {}),
			});
		}
		if (i.phonationHeadline) totals.push({ kind: 'prose', text: i.phonationHeadline, ...(i.tempoLink ? { link: i.tempoLink } : {}) });
		/* ROW 47. THE QUIET OCTAVE LINE sits directly after the phonation
		   sentence, as Dann's drawing has it. Row 48 rewrites that sentence and
		   adds a link inside it; this block follows it whatever it says. */
		if (i.octave) totals.push({ kind: 'octave', shift: i.octave.shift, applied: i.octave.applied, ...(i.octave.basis === 'voiceType' ? { basis: 'voiceType' as const } : {}), ...(i.octave.part ? { part: i.octave.part } : {}) });
		totals.push({ kind: 'prose', text: T('insights.r2.sourcesLine'), small: true });
	}
	withHeading(totals[0], T('insights.r2.totals'));
	for (const b of totals) out.push({ group: 'totals', block: b });

	// ── Notes, unboxed, before the sources (QUEUE row 79, rule 7) ─────
	if (i.method) out.push({ group: 'free', block: notesBlock(i.method, i.footnote ?? null, language) });

	// ── Squircle 3, Further reading: one endnote per work, in `worksCited` order ──
	const list = readingList(i.comments, { language, pitchOf: i.pitchOf, barOf: i.barOf }, [
		...(highPrinted ? [{ key: 'highLine', label: T('insights.event.readingTopic.song'), rows: EVENT_CITATIONS.highLine }] : []),
		...(i.load ? [{ key: 'primo-load', label: T('insights.event.readingTopic.song'), rows: [PRIMO_LOAD_ROW] }] : []),
		...(i.events ? readingTopics(i.events, language) : []),
	]);
	const notes: Block[] = list.works.map((w) => ({ kind: 'endnote', ...w }));
	if (notes.length > 0) {
		const first = notes[0] as Extract<Block, { kind: 'endnote' }>;
		first.heading = T('comment.tap');
		first.teacher = T('insights.r2.teacherC');
		if (list.sharedTopic) first.sharedTopic = list.sharedTopic; // one topic for the whole list: once, after the teacher line (Dann 2026-11-09 12:10)
		for (const b of notes) out.push({ group: 'sources', block: b });
	}
	return out;
}

/**
 * THE NOTES ARE ENDNOTES (QUEUE row 79; Dann 2026-10-11 21:54, `PRODUCT.md` rule 7). Footnotes took varying room from
 * their own page, which fought the page-filling rules. Unboxed, in the small type of `insights.r2.sourcesLine` (DESK
 * DEFAULT); the markers in the text keep their numbers; the method line is the last item.
 */
export function notesBlock(method: string, footnote: string | null, language: Language): Extract<Block, { kind: 'notes' }> {
	return { kind: 'notes', heading: t('insights.r2.notes', language), footnote, method };
}

/**
 * The page with no score: its NOTES block, or nothing. The blank state's squircle (the page's blurb and its ask) is `BlankState`'s, drawn by
 * `InsightsPane` (`ratified-blank-state-blurbs_2026-11-19.md`), so this returns only what sits under it. An empty `method` is the voice
 * that has nothing at all: both asks, and NOTES none (the companion's table, section 2 and its correction 1).
 */
export function noScoreBlocks(method: string, language: Language): PlacedBlock[] {
	return method ? [{ group: 'free', block: notesBlock(method, null, language) }] : [];
}

/** A squircle's heading rides on its first block, so a page never ends on a heading alone. */
function withHeading(b: Block | undefined, heading: string): void {
	if (b) (b as { heading?: string }).heading = heading;
}

function capital(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}
