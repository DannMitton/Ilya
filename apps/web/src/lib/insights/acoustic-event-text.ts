/**
 * The words of the acoustic-event notes (lane 120; brief r3, "The cue register"). Every English line of the register
 * is RULED by Dann (2026-12-08 15:23 to 15:40 Toronto) and lives in `i18n.ts` under `insights.event.*`, one key per
 * line, so a later revision touches strings and tests only. The French is the desk's DRAFT, NOT RULED.
 *
 * CONSOLIDATE LIKE PASSAGES (Dann, 2026-12-08 15:31): where several places would print the same fact and question,
 * INSIGHTS prints them once and names every place. "HERE" WHEN PLACES ARE GROUPED (Dann, 2026-12-08 21:48, "yes"):
 * the ruled sentence's opening "Here" becomes "In bars 15, 31, 39," naming the places, and the rest stays as ruled.
 * THE POINTER AND THE PENCIL print once per section (ruled 15:40).
 */
import type { IntakeAnswers } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { pitchName } from '$lib/voice/note-picker';
import { vowelList } from '$lib/analysis/placeholder-line';
import { shortCitations, type Run } from './comment-sources';
import { EVENT_CITATIONS, type EventLine } from './acoustic-event-sources';
import { ACOUSTIC_CLOSE_VOWELS, EVENT_TOPIC, type AcousticEvents, type EventItem, type Place } from './acoustic-events';
import { MEZZO_ZONE_PITCHES } from './acoustic-events';
import type { Cluster } from './clusters';

/** One printed note: its item, where it sits in performance order, and its paragraphs. */
export interface EventNote {
	item: EventItem;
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
	bars: string[];
}

export interface EventPage {
	/** The notes for squircle 1, in performance order; the last carries the pointer and the pencil. */
	notes: EventNote[];
	/** Item 9 sentences that join the comment at their arrival note (DESK, answer 5), by event id. */
	joins: Map<string, Run[]>;
	/** Notes a Q6 topic hid. */
	hidden: number;
	/** The notes of items 5 to 9 that print on their own: each takes a slot of the comments' budget (DESK, answer 5b). */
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
	language: Language;
	intake?: IntakeAnswers;
	/** The printed bar of a measure index, as the comments name it (verse tags included). */
	barOf: (measureIndex: number) => string;
	/** The notes that carry a note comment, before the budget: item 9 joins them. */
	commentIds: ReadonlySet<string>;
	/** Vowels whose fR1 is a placeholder on this page. */
	placeholders?: ReadonlySet<string>;
	generic?: boolean;
	/** The song's long consonant clusters (`clusters.ts`), which print as one note. */
	clusters?: readonly Cluster[];
}

const fill = (s: string, vars: Record<string, string | number>) => Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, String(v)), s);

/** "11, 18, and 64"; « 11, 18 et 64 ». */
function joinList(items: readonly string[], language: Language): string {
	if (items.length <= 1) return items.join('');
	if (items.length === 2) return items.join(language === 'fr' ? ' et ' : ' and ');
	return `${items.slice(0, -1).join(', ')}${language === 'fr' ? ' et ' : ', and '}${items[items.length - 1]}`;
}

/** The places' bars, each once, in performance order: "15", or "14 to 16" for a place that spans bars. */
function barsOf(places: readonly Place[], i: EventPageInputs): string[] {
	const out: string[] = [];
	for (const p of places) {
		const a = i.barOf(p.heads[0].f.note.measureIndex);
		const b = i.barOf(p.heads[p.heads.length - 1].f.note.measureIndex);
		const label = a === b ? a : fill(t('insights.event.barRange', i.language), { a, b });
		if (!out.includes(label)) out.push(label);
	}
	return out;
}

/**
 * Whether one place label spans bars ("14 to 16", « 14 à 16 »). A verse tag ("12 · verse 2") is one bar, so a space
 * alone does not make it plural (Fable's as-built review, 2026-12-09).
 */
const spansBars = (b: string): boolean => / (to|à) /.test(b);

/** A ruled "Here …" sentence, its opening replaced by the places (Dann 21:48). */
export function placed(sentenceKey: string, bars: readonly string[], language: Language, vars: Record<string, string> = {}): string {
	const ruled = fill(t(sentenceKey, language), vars);
	const rest = ruled.replace(/^(Here |Ici, )/, '');
	const many = bars.length > 1 || bars.some(spansBars);
	return `${fill(t(many ? 'insights.event.lead.many' : 'insights.event.lead.one', language), { bars: joinList(bars, language) })} ${rest}`;
}

const cite = (line: EventLine, language: Language): Run[] => shortCitations(EVENT_CITATIONS[line], language);

/**
 * A sentence with its citation. A statement takes it before its full stop, as the note comments do ("… thin it
 * (Bozeman, …, p. 97)."); a question keeps its question mark and takes the citation after it (DESK DEFAULT).
 */
function withCite(text: string, line: EventLine | null, language: Language): Run[] {
	const c = line ? cite(line, language) : [];
	if (!c.length) return [{ text }];
	if (text.endsWith('.')) return [{ text: `${text.slice(0, -1)} ` }, ...c, { text: '.' }];
	return [{ text: `${text} ` }, ...c];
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

function topicOn(item: EventItem, intake: IntakeAnswers | undefined): boolean {
	const topic = EVENT_TOPIC[item];
	return topic === null || intake?.topics?.[topic] !== false;
}

function placeholderVowelsOf(places: readonly Place[], i: EventPageInputs): string[] {
	return [...new Set(places.flatMap((p) => p.vowels))].filter((v) => i.placeholders?.has(v));
}

function placeholderOf(places: readonly Place[], i: EventPageInputs): string | undefined {
	const vowels = placeholderVowelsOf(places, i);
	// Lane 162 (C9 retired): a voice-type view says it once, in its lede (C1).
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
	const note = (item: EventItem, places: Place[], sentences: Sentence[], bars: string[] = barsOf(places, i), lead: Sentence[] = []) => {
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
	const line = (key: string, slot: EventLine | null, bars: string[] | null, vars: Record<string, string> = {}, question = false): Sentence => {
		const text = bars ? placed(key, bars, language, vars) : fill(T(key), vars);
		return { runs: withCite(text, slot, language), question, rows: slot ? EVENT_CITATIONS[slot] : [], bare: [{ text }], citeText: slot ? runsText(cite(slot, language)) : '' };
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
		const pct = language === 'fr' ? `${Math.round(m.share * 100)}\u00a0%` : `${Math.round(m.share * 100)}%`;
		share.push(line('insights.event.mezzo.share', 'mezzo.fact', null, { share: pct, low: P(m.zone.lowPitch), high: P(m.zone.highPitch) }));
		share.push(line('insights.event.mezzo.question', 'mezzo.question', null, {}, true));
		if (m.zone.moved) {
			// `*…*` marks a term of art in italics (the French *primo passaggio*); event runs carry it as a title run, which
			// sets in italics, since `prose` does not read the markers (Fable's as-built review of lane 120, 2026-12-09).
			const moved = fill(T('insights.event.mezzo.moved'), { low: P(MEZZO_ZONE_PITCHES.low), high: P(MEZZO_ZONE_PITCHES.high) });
			share.push({ runs: moved.split(/\*([^*]+)\*/).map((text, k) => (k % 2 ? { text, title: true } : { text })).filter((r) => r.text), rows: [] });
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
			notes.push({ item: 'mezzoPlace', order: -1, paragraphs: [space(onceCited(share))], rows: share.flatMap((s) => [...s.rows]), bars: [] });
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
		const many = bars.length > 1;
		const leadText = fill(T(many ? 'insights.event.leap.lead.many' : 'insights.event.leap.lead.one'), { bars: joinList(bars, language) });
		note('leap', alone, [
			{ runs: withCite(leadText, 'leap.fact', language), rows: EVENT_CITATIONS['leap.fact'], bare: [{ text: leadText }], citeText: runsText(cite('leap.fact', language)) },
			line('insights.event.leap.question', 'leap.question', null, {}, true),
		]);
	}

	// THE CLUSTER NOTE: one for the song, at its first cluster, each distinct cluster named once with its bars.
	if (i.clusters?.length) {
		const named = new Map<string, { c: Cluster; bars: string[] }>();
		for (const c of i.clusters) {
			const words = c.words.join(' ');
			const seen = named.get(`${c.ipa} ${words.toLowerCase()}`);
			const bar = i.barOf(c.measureIndex);
			if (!seen) named.set(`${c.ipa} ${words.toLowerCase()}`, { c, bars: [bar] });
			else if (!seen.bars.includes(bar)) seen.bars.push(bar);
		}
		const places = [...named.values()].map(({ c, bars }) =>
			fill(T(bars.length > 1 ? 'insights.event.cluster.place.many' : 'insights.event.cluster.place.one'), { ipa: c.ipa, words: c.words.join(' '), bars: joinList(bars, language) }),
		);
		const sentences = [line([...named.values()].reduce((n, p) => n + p.bars.length, 0) === 1 ? 'insights.event.cluster.lead.once' : 'insights.event.cluster.lead.many', null, null, { places: joinList(places, language) }), line('insights.event.cluster.fact', 'cluster.fact', null), line('insights.event.cluster.question', null, null, {}, true)];
		questions++;
		placesPrinted += i.clusters.length;
		notes.push({
			item: 'cluster',
			order: i.clusters[0].order,
			paragraphs: [space(sentences.map((s) => s.runs))],
			...(i.clusters.some((c) => c.soft) ? { softCluster: true as const } : {}),
			rows: sentences.flatMap((s) => [...s.rows]),
			bars: [...new Set([...named.values()].flatMap((n) => n.bars))],
		});
	}

	notes.sort((a, b) => a.order - b.order);
	if (notes.length > 0) {
		const close: Run[][] = [];
		if (questions > 0) close.push([{ text: T('insights.event.pointer') }]);
		// The pencil only when a note named a place: the share line alone names none (Fable's as-built review, 2026-12-09).
		if (placesPrinted > 0) close.push([{ text: T(placesPrinted === 1 ? 'insights.event.pencil.one' : 'insights.event.pencil.many') }]);
		if (close.length) notes[notes.length - 1].close = space(close);
	}

	let ringed: EventPage['ringed'];
	if (ringedPlaces.length) {
		const ids = new Set(ringedPlaces.flatMap((p) => p.heads.map((h) => h.f.note.eventId)));
		ringed = { ids, ...(ids.size === 1 ? { one: { vowel: ringedPlaces[0].vowels[0], bar: barsOf(ringedPlaces, i)[0] } } : {}) };
	}
	const budgetSlots = notes.filter((n) => n.item !== 'whoop' && n.item !== 'cluster').length;
	return { notes, joins, hidden, budgetSlots, ...(ringed ? { ringed } : {}) };
}

/** Each note as a Further reading topic, "Bars 15, 31, and 39:" (DESK DRAFT label). */
export function readingTopics(page: EventPage, language: Language): Array<{ key: string; label: string; rows: readonly string[] }> {
	return page.notes
		.filter((n) => n.rows.length > 0)
		.map((n, k) => ({
			key: `event:${n.item}:${k}`,
			label:
				n.bars.length === 0
					? t('insights.event.readingTopic.song', language)
					: fill(t(n.bars.length > 1 || n.bars.some(spansBars) ? 'insights.event.readingTopic.many' : 'insights.event.readingTopic.one', language), { bars: joinList(n.bars, language) }),
			rows: n.rows,
		}));
}

/** Runs as page text: a title in `*…*`, as `richParts` sets it. */
export function runsText(runs: readonly Run[]): string {
	return runs.map((r) => (r.title ? `*${r.text}*` : r.text)).join('');
}

