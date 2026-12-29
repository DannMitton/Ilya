/**
 * The words of the acoustic-event notes (brief r3, "The cue register"). Every English line of the register
 * is RULED by Dann (2026-12-08 15:23 to 15:40 Toronto) and lives in `i18n.ts` under `insights.event.*`, one key per
 * line, so a later revision touches strings and tests only. The French is the desk's DRAFT, NOT RULED.
 *
 * CONSOLIDATE LIKE PASSAGES (Dann, 2026-12-08 15:31): where several places would print the same fact and question,
 * INSIGHTS prints them once and names every place. "HERE" WHEN PLACES ARE GROUPED (Dann, 2026-12-08 21:48, "yes"):
 * where the ruled sentence opens with "Here", its string opens with `{where}`, filled with "In bars 15, 31, and 39,".
 * THE POINTER AND THE PENCIL print once per section (ruled 15:40).
 */
import { fill, joinList, vowelList } from '$lib/phrasing';
import type { IntakeAnswers } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { pitchName } from '$lib/voice/note-picker';
import type { BarName } from './bar-name';
import { leapLead, placeLead, type NotePlace, type PlaceOf } from './place-text';
import { shortCitations } from './comment-sources';
import { italicRuns, type Run } from '../italics';
import { EVENT_CITATIONS, type EventLine } from './acoustic-event-sources';
import { ACOUSTIC_CLOSE_VOWELS, EVENT_TOPIC, type AcousticEvents, type EventItem, type Place } from './acoustic-events';
import { MEZZO_ZONE_PITCHES } from './acoustic-events';
import { VOICE_LINE_TOPIC, type VoiceLine, type VoiceLineItem } from './voice-lines';
import { countWord, percentText } from './singer-page';
import type { Cluster } from './clusters';

/** One printed note: its item, where it sits in performance order, and its paragraphs. */
export interface EventNote {
	item: EventItem | VoiceLineItem;
	order: number;
	paragraphs: Run[][];
	/** QUEUE row 69: the note rests on a placeholder fR1 and says so in its own sentence. */
	placeholder?: string;
	/** QUEUE row 130: the placeholder vowels the note rests on, so the page can print each sentence once and keep every dashed rule. */
	placeholderVowels?: string[];
	/** The pointer and the pencil, once per section, on the last note: drawn after its placeholder sentence and outside its dashed rule, since they close the section, not the finding. */
	close?: Run[];
	/** The vowels the note is about, for its pointer to LEARN; a cluster note has none and sets `softCluster` where a soft consonant is in one. */
	vowels?: string[];
	softCluster?: true;
	/** Every row the note cites, for Further reading. */
	rows: string[];
	/** The bars it names, for its Further reading topic. */
	bars: NamedBars;
}

export interface EventPage {
	/** The notes for squircle 1, in performance order; the last carries the pointer and the pencil. */
	notes: EventNote[];
	/** Item 9 sentences that join the comment at their arrival note (DESK, answer 5), by event id. */
	joins: Map<string, Run[]>;
	/** Notes a Q6 topic hid. */
	hidden: number;
	/**
	 * The notes of items 5 to 9 that print on their own: each takes a slot of the comments' budget (DESK, answer 5b).
	 * The lines of `voice-lines.ts` take none (DESK): they add to the page, and no comment a singer reads today moves
	 * under "more" to make room for them.
	 */
	budgetSlots: number;
	/**
	 * The notes the whoop and colour notes name, when they print (both say the pitch meets the vowel's first resonance):
	 * the key section's fR1 count adds them, so the count agrees with
	 * the bars named below it (walk 5, 2026-12-09: « Trois notes » above a note naming ten bars). `one` names the
	 * vowel and bar when the note names a single note.
	 */
	ringed?: { ids: ReadonlySet<string>; one?: { vowel: string; bar: string } };
}

export interface EventPageInputs {
	events: AcousticEvents;
	/** The lines from what teachers and researchers observe (`voice-lines.ts`). Absent prints none. */
	lines?: readonly VoiceLine[];
	language: Language;
	intake?: IntakeAnswers;
	/** The printed bar of a measure index, as the comments name it (verse tags included). */
	barOf: BarName;
	/** Where in its bar a note sits, named where a finding is about that note alone. Absent names the bar only. */
	placeOf?: PlaceOf;
	/** The notes that carry a note comment, before the budget: item 9 joins them. */
	commentIds: ReadonlySet<string>;
	/** Vowels whose fR1 is a placeholder on this page. */
	placeholders?: ReadonlySet<string>;
	generic?: boolean;
	/** The song's long consonant clusters (`clusters.ts`), which print as one note. */
	clusters?: readonly Cluster[];
}

/** The bars a note names: their labels, and whether they are more than one bar (one label may span several, "14 to 16"). */
export interface NamedBars {
	labels: string[];
	many: boolean;
	/** Set where the places are one note whose beat or word is known. */
	at?: NotePlace;
}

/** The places' bars, each once, in performance order: "15", or "14 to 16" for a place that spans bars. */
function barsOf(places: readonly Place[], i: EventPageInputs): NamedBars {
	const labels: string[] = [];
	let spans = false;
	for (const p of places) {
		const a = i.barOf(p.heads[0].f.note.measureIndex);
		const b = i.barOf(p.heads[p.heads.length - 1].f.note.measureIndex);
		const label = a === b ? a : fill(t('insights.event.barRange', i.language), { a, b });
		if (!labels.includes(label)) labels.push(label);
		spans ||= a !== b;
	}
	const only = places.length === 1 && places[0].heads.length === 1 ? i.placeOf?.(places[0].eventId) : null;
	return { labels, many: spans || labels.length > 1, ...(only ? { at: only } : {}) };
}

/** "In bar 15," or, for one note whose place is known, "On beat 3 of bar 15,". */
function leadOf(bars: NamedBars, language: Language): string {
	const named = { bars: joinList(bars.labels, language) };
	if (bars.at) return placeLead(bars.at, named.bars, language);
	return fill(t(bars.many ? 'insights.event.lead.many' : 'insights.event.lead.one', language), named);
}

/** A ruled "Here …" sentence, opening with the places (Dann 21:48). */
export function placed(sentenceKey: string, bars: NamedBars, language: Language, vars: Record<string, string> = {}): string {
	return fill(t(sentenceKey, language), { ...vars, where: leadOf(bars, language) });
}

const cite = (line: EventLine, language: Language): Run[] => shortCitations(EVENT_CITATIONS[line], language);

/**
 * A sentence with its citation. A statement takes it before its full stop, as the note comments do ("… thin it
 * (Bozeman, …, p. 97)."); a question keeps its question mark and takes the citation after it (DESK DEFAULT).
 */
function withCite(text: string, line: EventLine | null, language: Language): Run[] {
	const c = line ? cite(line, language) : [];
	// `*…*` marks a term of art in italics (the French *legato*, *primo passaggio*); `prose` does not read the marks, so they become title runs.
	if (!c.length) return italicRuns(text);
	if (text.endsWith('.')) return [...italicRuns(`${text.slice(0, -1)} `), ...c, { text: '.' }];
	return [...italicRuns(`${text} `), ...c];
}

function space(runs: Run[][]): Run[] {
	return runs.flatMap((r, n) => (n === 0 ? r : [{ text: ' ' }, ...r]));
}

/**
 * A CITATION PRINTED TWICE IN A ROW PRINTS ONCE (QUEUE row 130, item D; Fable's review of the brief, 2026-12-14). A
 * question whose short citation is word for word the one just before it prints bare; its rows still reach Further
 * reading through the note's `rows`.
 */
function onceCited(sentences: ReadonlyArray<{ runs: Run[]; question?: boolean; bare?: Run[]; citeText?: string }>): Run[][] {
	return sentences.map((s, k) => {
		const prev = sentences[k - 1];
		return s.question && s.bare && s.citeText && prev?.citeText === s.citeText ? s.bare : s.runs;
	});
}

function topicOn(item: EventItem | VoiceLineItem, intake: IntakeAnswers | undefined): boolean {
	const topic = { ...EVENT_TOPIC, ...VOICE_LINE_TOPIC }[item];
	return topic === null || intake?.topics?.[topic] !== false;
}

function placeholderVowelsOf(places: readonly Place[], i: EventPageInputs): string[] {
	return [...new Set(places.flatMap((p) => p.vowels))].filter((v) => i.placeholders?.has(v));
}

function placeholderOf(places: readonly Place[], i: EventPageInputs): string | undefined {
	const vowels = placeholderVowelsOf(places, i);
	// A voice-type view says it once, in its lede (C1).
	if (vowels.length === 0 || i.generic) return undefined;
	if (vowels.length === 1) return fill(t('placeholder.comment', i.language), { vowel: `[${vowels[0]}]` });
	return fill(t('placeholder.event.many', i.language), { vowels: vowelList(vowels, i.language) });
}

/** Every acoustic-event note of the page, consolidated, with the pointer and the pencil on the last. */
export function eventPage(i: EventPageInputs): EventPage {
	const { events, language } = i;
	const T = (key: string) => t(key, language);
	const L = events.landmarks;
	const notes: EventNote[] = [];
	const joins = new Map<string, Run[]>();
	let hidden = 0;
	let questions = 0;
	let placesPrinted = 0;
	const ringedPlaces: Place[] = [];

	const byItem = (item: EventItem) => events.places.filter((p) => p.item === item);
	/* `bare` and `citeText` (QUEUE row 130, item D): a question whose citation repeats the one just before it prints it once (`onceCited`). */
	type Sentence = { runs: Run[]; question?: boolean; rows: readonly string[]; bare?: Run[]; citeText?: string };
	const note = (item: EventItem, places: Place[], sentences: Sentence[], bars = barsOf(places, i), lead: Sentence[] = []) => {
		if (places.length === 0) return;
		if (!topicOn(item, i.intake)) {
			hidden++;
			return;
		}
		questions += [...lead, ...sentences].filter((s) => s.question).length;
		placesPrinted += places.reduce((n, p) => n + p.heads.length, 0);
		const ph = placeholderOf(places, i);
		const paragraphs = [...(lead.length ? [space(onceCited(lead))] : []), space(onceCited(sentences))];
		notes.push({ item, order: places[0].order, paragraphs, vowels: [...new Set(places.flatMap((p) => p.vowels))], ...(ph ? { placeholder: ph, placeholderVowels: placeholderVowelsOf(places, i) } : {}), rows: [...lead, ...sentences].flatMap((s) => [...s.rows]), bars });
	};
	const line = (key: string, slot: EventLine | null, bars: NamedBars | null, vars: Record<string, string> = {}, question = false): Sentence => {
		const text = bars ? placed(key, bars, language, vars) : fill(T(key), vars);
		return { runs: withCite(text, slot, language), question, rows: slot ? EVENT_CITATIONS[slot] : [], bare: italicRuns(text), citeText: slot ? runsText(cite(slot, language)) : '' };
	};

	// Item 4, the whoop note: one note for every ringed place.
	const whoop = byItem('whoop');
	if (whoop.length) {
		const bars = barsOf(whoop, i);
		const men = L.cue === 'men';
		const s = [line(men ? 'insights.event.whoop.men.fact' : 'insights.event.whoop.treble.fact', men ? 'whoop.men.fact' : 'whoop.treble.fact', bars)];
		if (L.bassFact) s.push(line(whoop.length === 1 && whoop[0].heads.length === 1 ? 'insights.event.whoop.bass.fact' : 'insights.event.whoop.bass.fact.many', null, null));
		if (whoop.some((p) => p.vowels.some((v) => ACOUSTIC_CLOSE_VOWELS.has(v)))) s.push(line('insights.event.whoop.close', 'whoop.close', null));
		if (L.cue !== 'none') s.push(line(men ? 'insights.event.whoop.men.question' : 'insights.event.whoop.treble.question', men ? 'whoop.men.question' : 'whoop.treble.question', null, {}, true));
		const before = notes.length;
		note('whoop', whoop, s);
		if (notes.length > before) ringedPlaces.push(...whoop);
	}
	// Item 5, the hand-off.
	const handoff = byItem('handoff');
	note('handoff', handoff, [line('insights.event.handoff.fact', 'handoff.fact', barsOf(handoff, i)), line('insights.event.handoff.question', 'handoff.question', null, {}, true)]);
	// Item 6. THE SHARE LINE sits with the mezzo's places (DESK, answer 2 to Step 1): it leads the first place's note,
	// as its own paragraph, and carries the question, so no place repeats it (Dann 15:31, consolidate). With no place,
	// it prints alone, first in the section, since it speaks of the whole song.
	const m = events.mezzoShare;
	const share: Sentence[] = [];
	if (m) {
		const P = (p: Parameters<typeof pitchName>[0]) => pitchName(p, language);
		share.push(line('insights.event.mezzo.share', 'mezzo.fact', null, { share: percentText(m.share, language), low: P(m.zone.lowPitch), high: P(m.zone.highPitch) }));
		share.push(line('insights.event.mezzo.question', 'mezzo.question', null, {}, true));
		if (m.zone.moved) {
			const moved = fill(T('insights.event.mezzo.moved'), { low: P(MEZZO_ZONE_PITCHES.low), high: P(MEZZO_ZONE_PITCHES.high) });
			share.push({ runs: italicRuns(moved), rows: [] });
		}
	}
	const mezzoVowels = [...new Set(byItem('mezzoPlace').map((p) => p.vowels[0]))];
	mezzoVowels.forEach((v, k) => {
		const places = byItem('mezzoPlace').filter((p) => p.vowels[0] === v);
		const fact = line('insights.event.mezzo.place', 'mezzo.fact', barsOf(places, i), { vowel: `[${v}]` });
		note('mezzoPlace', places, share.length ? [fact] : [fact, line('insights.event.mezzo.question', 'mezzo.question', null, {}, true)], barsOf(places, i), k === 0 ? share : []);
	});
	if (share.length && mezzoVowels.length === 0) {
		if (!topicOn('mezzoPlace', i.intake)) hidden++;
		else {
			questions++;
			notes.push({ item: 'mezzoPlace', order: -1, paragraphs: [space(onceCited(share))], rows: share.flatMap((s) => [...s.rows]), bars: { labels: [], many: false } });
		}
	}
	// Item 7, the colour change.
	const colour = byItem('colour');
	const beforeColour = notes.length;
	note('colour', colour, [line('insights.event.colour.fact', 'colour.fact', barsOf(colour, i)), line('insights.event.colour.question', 'colour.question', null, {}, true)]);
	// Its fact says the pitch reaches the vowel's first resonance, so its notes count with the whoop note's.
	if (notes.length > beforeColour) ringedPlaces.push(...colour);
	// Item 8, the tenor's close vowel.
	const tenor = byItem('tenorClose');
	note('tenorClose', tenor, [line('insights.event.tenorClose.fact', 'tenorClose.fact', barsOf(tenor, i)), line('insights.event.tenorClose.question', 'tenorClose.question', null, {}, true)]);
	// Item 9: joins the comment at its arrival note, else one note for the rest.
	const leaps = byItem('leap');
	const alone: Place[] = [];
	for (const p of leaps) {
		if (i.commentIds.has(p.eventId) && topicOn('leap', i.intake)) {
			joins.set(p.eventId, space(onceCited([line('insights.event.leap.fact', 'leap.fact', null), line('insights.event.leap.question', 'leap.question', null, {}, true)])));
			questions++;
		} else alone.push(p);
	}
	if (alone.length) {
		const bars = barsOf(alone, i);
		// One leap over a barline is still one leap, so the labels are counted, not the bars.
		const leadText = bars.at
			? leapLead(bars.at, bars.labels[0], language)
			: fill(T(bars.labels.length > 1 ? 'insights.event.leap.lead.many' : 'insights.event.leap.lead.one'), { bars: joinList(bars.labels, language) });
		note('leap', alone, [
			{ runs: withCite(leadText, 'leap.fact', language), rows: EVENT_CITATIONS['leap.fact'], bare: italicRuns(leadText), citeText: runsText(cite('leap.fact', language)) },
			line('insights.event.leap.question', 'leap.question', null, {}, true),
		]);
	}

	// The lines from what teachers and researchers observe. Each is one ruled paragraph that ends on its question and
	// names its source in the sentence, so it takes no citation from here; its rows reach Further reading.
	for (const l of i.lines ?? []) {
		if (!topicOn(l.item, i.intake)) {
			hidden++;
			continue;
		}
		const n = voiceLineNote(l, i);
		notes.push(n.note);
		questions++;
		placesPrinted += n.places;
	}

	// THE CLUSTER NOTE: one for the song, at its first cluster, each distinct cluster named once with its bars. It asks no question and names no note to mark, so neither closing line counts it (DESK DEFAULT).
	if (i.clusters?.length) {
		const named = new Map<string, { c: Cluster; bars: string[] }>();
		for (const c of i.clusters) {
			const words = c.words.join(' ');
			const seen = named.get(`${c.ipa} ${words.toLowerCase()}`);
			const bar = i.barOf(c.measureIndex);
			if (!seen) named.set(`${c.ipa} ${words.toLowerCase()}`, { c, bars: [bar] });
			else if (!seen.bars.includes(bar)) seen.bars.push(bar);
		}
		const clusterBars = [...new Set([...named.values()].flatMap((n) => n.bars))];
		const places = [...named.values()].map(({ c, bars }) =>
			fill(T(bars.length > 1 ? 'insights.event.cluster.place.many' : 'insights.event.cluster.place.one'), { ipa: c.ipa, words: c.words.join(' '), bars: joinList(bars, language) }),
		);
		const sentences = [line('insights.event.cluster.lead', null, null, { places: joinList(places, language) }), line('insights.event.cluster.fact', 'cluster.fact', null)];
		notes.push({
			item: 'cluster',
			order: i.clusters[0].order,
			paragraphs: [space(sentences.map((s) => s.runs))],
			...(i.clusters.some((c) => c.soft) ? { softCluster: true as const } : {}),
			rows: sentences.flatMap((s) => [...s.rows]),
			bars: { labels: clusterBars, many: clusterBars.length > 1 },
		});
	}

	notes.sort((a, b) => a.order - b.order);
	if (notes.length > 0) {
		const close: Run[][] = [];
		if (questions > 0) close.push([{ text: T('insights.event.pointer') }]);
		// The pencil only when a note named a place: the share line alone names none (2026-12-09).
		if (placesPrinted > 0) close.push([{ text: T(placesPrinted === 1 ? 'insights.event.pencil.one' : 'insights.event.pencil.many') }]);
		if (close.length) notes[notes.length - 1].close = space(close);
	}

	let ringed: EventPage['ringed'];
	if (ringedPlaces.length) {
		const ids = new Set(ringedPlaces.flatMap((p) => p.heads.map((h) => h.f.note.eventId)));
		ringed = { ids, ...(ids.size === 1 ? { one: { vowel: ringedPlaces[0].vowels[0], bar: barsOf(ringedPlaces, i).labels[0] } } : {}) };
	}
	const budgetSlots = notes.filter((n) => n.item !== 'whoop' && n.item !== 'cluster' && !(n.item in VOICE_LINE_TOPIC)).length;
	return { notes, joins, hidden, budgetSlots, ...(ringed ? { ringed } : {}) };
}

/** One of `voice-lines.ts`'s lines as a note: the ruled text with its blanks filled, and how many notes of the score it names. */
function voiceLineNote(l: VoiceLine, i: EventPageInputs): { note: EventNote; places: number } {
	const { language } = i;
	const bar = (h: { f: { note: { measureIndex: number } } }) => i.barOf(h.f.note.measureIndex);
	const P = (p: Parameters<typeof pitchName>[0]) => pitchName(p, language);
	const where = (h: { f: { note: { measureIndex: number; eventId: string } } }, beatOnly = false) => {
		const at = i.placeOf?.(h.f.note.eventId);
		return leadOf({ labels: [bar(h)], many: false, ...(at && !(beatOnly && 'word' in at) ? { at } : {}) }, language);
	};
	const make = (key: string, vars: Record<string, string>, rows: readonly string[], order = -1, bars: string[] = []) => ({
		note: { item: l.item, order, paragraphs: [italicRuns(fill(t(key, language), vars))], rows: [...rows], bars: { labels: bars, many: bars.length > 1 } },
		places: l.item === 'tenorE4' ? 2 : bars.length,
	});
	switch (l.item) {
		case 'sopranoMiddle':
		case 'contraltoChange':
			return make(`insights.event.${l.item}`, { share: percentText(l.share, language), low: P(l.low), high: P(l.high) }, EVENT_CITATIONS[l.item]);
		case 'belowSecondo':
			return make('insights.event.belowSecondo', { share: percentText(l.share, language) }, EVENT_CITATIONS.belowSecondo);
		case 'mezzoClimb': {
			const word = countWord(l.phrases, language);
			return make('insights.event.mezzoClimb', { count: word.charAt(0).toUpperCase() + word.slice(1) }, EVENT_CITATIONS.mezzoClimb);
		}
		case 'tenorE4': {
			const [up, down] = [bar(l.up), bar(l.down)];
			const same = up === down;
			return make(`insights.event.tenorE4${same ? '.sameBar' : ''}`, { up, down }, EVENT_CITATIONS.tenorE4, l.up.f.note.order, same ? [up] : [up, down]);
		}
		case 'voicedOnset':
			return make('insights.event.voicedOnset', { where: where(l.head), consonant: l.consonant }, EVENT_CITATIONS[`voicedOnset.${language}`], l.head.f.note.order, [bar(l.head)]);
		case 'pretonicYa':
			return make('insights.event.pretonicYa', { where: where(l.head, true), /* its sentence names the word already */ word: l.word, vowel: l.vowel }, EVENT_CITATIONS.pretonicYa, l.head.f.note.order, [bar(l.head)]);
	}
}

/** Each note as a Further reading topic, "Bars 15, 31, and 39:" (DESK DRAFT label). */
export function readingTopics(page: EventPage, language: Language): Array<{ key: string; label: string; rows: readonly string[] }> {
	return page.notes
		.filter((n) => n.rows.length > 0)
		.map((n, k) => ({
			key: `event:${n.item}:${k}`,
			label:
				n.bars.labels.length === 0
					? t('insights.event.readingTopic.song', language)
					: fill(t(n.bars.many ? 'insights.event.readingTopic.many' : 'insights.event.readingTopic.one', language), { bars: joinList(n.bars.labels, language) }),
			rows: n.rows,
		}));
}

/** Runs as page text: a title in `*…*`, as `richParts` sets it. */
export function runsText(runs: readonly Run[]): string {
	return runs.map((r) => (r.title ? `*${r.text}*` : r.text)).join('');
}

