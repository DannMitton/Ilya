/**
 * The word line: every written-out verse of a strophic song as ONE line of notes,
 * so each verse's words are seated, corrected, and drawn as verse 1's are
 * (strophic lane B, 2026-12-24).
 *
 * RULED BY DANN 2026-10-20 (`OPEN.md`, item 11): "We have built Ilya to decompress
 * strophes/verses into a single linear string. Ilya knows to render the vocal line
 * this way, so we will assign syllables this way too."
 *
 * The line is the score MELODY prints (`renderScoreOf`), in the order it prints it.
 * A later verse's note is there under its derived id (`<id>~v<k>`), so the one
 * placement map (`SongRecord.pairings`) holds every verse and the record gains no
 * field: an older Ilya keeps an entry whose note it does not know.
 *
 * WHAT IS LEFT OUT: a later pass's copy of a bar that prints one line of words (a
 * refrain). Its words are printed once and held once, on verse 1's note, and the
 * page draws every copy from there (`mirroredIds`), so one correction mends them all.
 *
 * WHICH LINE A SONG USES is `wordScoreFor`'s. A song whose LYRICS holds verse 1
 * alone (every song saved before this) keeps verse 1's line, so nothing in it moves.
 *
 * Agrees with: `render-score.ts` (the derived id form and the printed order),
 * `melody/melody-pages.ts` and `analysis/sung-reading.ts` (the same mirrored ids).
 */
import { renderScoreOf, sungVerseNumbers, sungVersesByBar, type AnalyzedScore, type ParsedScore, type ParseWarning, type RenderScore } from '@ilya/score-parser';
import { type PairingMap, type Slot } from './pairings';
import { collectScoreWords, scoreWordsText, type CarriedWord, type ScoreWithUnseatedWords, type ScoreWord } from './vowel-resolver';

const LATER = /~v(\d+)/;

/** The verse place an event id names: k for `<id>~v<k>`, else 1. */
export function placeOf(id: string): number {
	const k = LATER.exec(id)?.[1];
	return k ? Number(k) : 1;
}

/** The notated note an event id names. */
export const bareId = (id: string): string => id.replace(LATER, '');

/** The derived ids of a render score whose words are verse 1's, printed once: a refrain's copies, and a second ending of one line. */
export function mirroredIds(parsed: ParsedScore, render: RenderScore): ReadonlySet<string> {
	if (render.path === 'notated') return new Set();
	const once = barsOfOneLine(parsed);
	const out = new Set<string>(render.liveVerse1Ids);
	for (const ev of render.score.vocalLine) {
		if (LATER.test(ev.id) && once.has(render.bars[ev.measureIndex].source)) out.add(ev.id);
	}
	return out;
}

/** The notated bars whose words are the first verse's alone. A bar with no words is not one: a verse may hold its own vowel over it. */
function barsOfOneLine(parsed: ParsedScore): Set<number> {
	const sung = sungVerseNumbers(parsed);
	return new Set([...sungVersesByBar(parsed, new Set(sung))].filter(([, verses]) => [...verses].every((v) => v === sung[0])).map(([bar]) => bar));
}

const lines = new WeakMap<ParsedScore, ParsedScore>();

/** The score as one line of words. The input itself where it prints one verse, or where its verses are not written out. */
export function wordLine(parsed: ParsedScore): ParsedScore {
	const known = lines.get(parsed);
	if (known) return known;
	const line = build(parsed);
	lines.set(parsed, line);
	return line;
}

function build(parsed: ParsedScore): ParsedScore {
	const render = renderScoreOf(parsed);
	if (render.path === 'notated') return parsed;
	const mirrored = mirroredIds(parsed, render);
	const printed = new Set(render.score.vocalLine.map((ev) => ev.id));
	const vocalLine = render.score.vocalLine.flatMap((ev) => {
		if (!mirrored.has(ev.id)) return [ev];
		// A second ending of one line is printed as a later pass only, so its first copy stands here under the notated id.
		return render.liveVerse1Ids.has(ev.id) && !printed.has(bareId(ev.id)) ? [{ ...ev, id: bareId(ev.id) }] : [];
	});
	const line: ScoreWithUnseatedWords = { ...render.score, vocalLine };
	if (line.unseatedWords) line.unseatedWords = movedPast(line.unseatedWords, line);
	return line;
}

/** `CarriedWord.at` counts verse 1's words; in the word line a word printed after the verses has theirs before it too. */
function movedPast(carried: readonly CarriedWord[], line: ParsedScore): CarriedWord[] {
	const { unseatedWords: _none, ...bare } = line as ScoreWithUnseatedWords;
	void _none;
	const weigh = (w: ScoreWord) => w.raw.split('\u00a0').length;
	// before[n]: the words of the line that stand before the n-th of verse 1's.
	const before: number[] = [];
	let all = 0;
	let end = 0;
	for (const w of collectScoreWords(bare as ParsedScore, 1)) {
		const own = placeOf(w.cells[0]?.eventId ?? '') === 1;
		for (let i = 0; i < weigh(w); i++) {
			if (own) before.push(all);
			all++;
			if (own) end = all;
		}
	}
	return carried.map((c) => ({ ...c, at: c.at === 0 ? 0 : c.at > before.length ? end : before[c.at - 1] + 1 }));
}

/** The verse place of each word, by its first note; a word on no note goes with the word before it. */
export function wordPlaces(words: readonly ScoreWord[]): number[] {
	let place = 1;
	return words.map((w) => (place = w.cells.length > 0 ? placeOf(w.cells[0].eventId) : place));
}

/** The score's words as LYRICS is filled with them: one line, and a new one where another verse begins. */
export function wordLineText(line: ParsedScore): string {
	const words = collectScoreWords(line, 1);
	const places = wordPlaces(words);
	const out: string[] = [];
	for (let i = 0; i < words.length; ) {
		let j = i;
		while (j < words.length && places[j] === places[i]) j++;
		out.push(scoreWordsText(words.slice(i, j)));
		i = j;
	}
	return out.join('\n');
}

const count = (text: string): number => text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;

/**
 * The line this song's words are seated on: the word line, or the notated score
 * where LYRICS holds verse 1 alone.
 *
 * DESK DEFAULT, 2026-12-24: LYRICS holds the later verses where a placement stands
 * on one, where it is empty and nothing is placed (an arrival fills it with every
 * verse), or where it has at least verse 1's words and half of the rest. A count,
 * and not an equality, so a corrected word changes nothing.
 */
export function wordScoreFor(parsed: ParsedScore, lyrics: string, pairings: PairingMap): ParsedScore {
	const line = wordLine(parsed);
	if (line === parsed) return parsed;
	const placed = Object.keys(pairings);
	if (placed.some((id) => LATER.test(id))) return line;
	if (lyrics.trim() === '') return placed.length === 0 ? line : parsed;
	const first = count(scoreWordsText(collectScoreWords(parsed, 1)));
	const all = count(wordLineText(line));
	return 2 * count(lyrics) >= first + all ? line : parsed;
}

/** The parser's extender notes with each later verse's copy that begins no syllable: the print's line is one line for them all. */
export function withLaterExtenders(warnings: readonly ParseWarning[], line: ParsedScore): readonly ParseWarning[] {
	const at = warnings.findIndex((w) => w.code === 'extender-notes');
	const ids = new Set(at < 0 ? [] : warnings[at].eventIds);
	const more = line.vocalLine.filter((ev) => LATER.test(ev.id) && !ev.syllable && ids.has(bareId(ev.id))).map((ev) => ev.id);
	return more.length === 0 ? warnings : warnings.map((w, i) => (i === at ? { ...w, eventIds: [...ids, ...more] } : w));
}

/** The ids of one verse, in the order they are sung. */
export const idsOfPlace = (ids: readonly string[], place: number): string[] => ids.filter((id) => placeOf(id) === place);

/** Every verse place the line holds, ascending. */
export const placesOf = (ids: readonly string[]): number[] => [...new Set(ids.map(placeOf))].sort((a, b) => a - b);

/**
 * The syllables the Loupe offers for one verse: the ones on that verse's notes, and
 * the unplaced ones beside them. The whole queue where the song is one verse, or
 * where nothing of this verse is placed.
 */
export function slotsOfPlace(slots: readonly Slot[], pairings: PairingMap, place: number): readonly Slot[] {
	const key = (o: Slot['origin']) => `${o.lineIndex}-${o.wordIndex}-${o.slotIndex}`;
	const at = new Map<string, number>();
	for (const [id, p] of Object.entries(pairings)) if (p.kind === 'syllable') at.set(key(p.origin), placeOf(id));
	if (![...at.values()].some((k) => k > 1) || ![...at.values()].includes(place)) return slots;
	const own = slots.map((s) => at.get(key(s.origin)));
	const after = [...own];
	for (let i = after.length - 2; i >= 0; i--) after[i] ??= after[i + 1];
	let before: number | undefined;
	return slots.filter((_, i) => {
		before = own[i] ?? before;
		return own[i] !== undefined ? own[i] === place : before === place || after[i] === place;
	});
}

/** The channels a Loupe drawing reads by note id. */
export interface Channels {
	ipaPreview?: Record<string, string>;
	cyrPreview?: Record<string, string>;
	withheldIpa?: ReadonlySet<string>;
	sylTypePreview?: Record<string, 'whole' | 'start' | 'middle' | 'end'>;
	melismaPreview?: ReadonlySet<string>;
	events?: AnalyzedScore['events'];
}

/**
 * The pages' channels as one verse's notated bar carries them: the verse's own
 * entries under the notated ids. Handed to the Loupe, whose bar is the notated one.
 */
export function channelsOfPlace(c: Channels, place: number): Channels {
	const suffix = `~v${place}`;
	const record = <T,>(from: Record<string, T> | undefined): Record<string, T> | undefined =>
		from && Object.fromEntries(Object.entries(from).filter(([id]) => id.endsWith(suffix)).map(([id, v]) => [bareId(id), v]));
	const set = (from: ReadonlySet<string> | undefined) => from && new Set([...from].filter((id) => id.endsWith(suffix)).map(bareId));
	const events = record(c.events);
	for (const id in events) events[id] = { ...events[id], eventId: id };
	return { events, ipaPreview: record(c.ipaPreview), cyrPreview: record(c.cyrPreview), withheldIpa: set(c.withheldIpa), sylTypePreview: record(c.sylTypePreview), melismaPreview: set(c.melismaPreview) };
}

/**
 * The placement map as the Loupe reads it for one verse: that verse's entries under
 * the notated ids, and verse 1's, where they would collide, under `<id>~v1`, so
 * every placed syllable still counts as placed.
 */
export function pairingsOfPlace(map: PairingMap, place: number, ids: ReadonlySet<string>): PairingMap {
	if (place <= 1) return map;
	const out: PairingMap = {};
	for (const [id, p] of Object.entries(map)) {
		if (placeOf(id) === place) out[bareId(id)] = p;
		else out[!LATER.test(id) && ids.has(`${id}~v${place}`) ? `${id}~v1` : id] = p;
	}
	return out;
}

