/**
 * Verses written out as their own systems become one music with numbered verses (Dann, 2026-11-25 02:16: "This is common and Ilya
 * should be able to handle this"; `docs/memory/OPEN.md`, "VERSES WRITTEN OUT AS THEIR OWN SYSTEMS").
 *
 * Some prints set each verse of a strophic song out in full, one under another, with a label at the head of each («Купл. 1.»). Read as
 * it stands, that is one long song. Here it is folded into what it is: the first verse's music, a `<lyric>` for each verse under it, and
 * a repeat, which is the form the rest of Ilya already sings, labels, and tags verse by verse (`melody-pages.ts`).
 *
 * A BLOCK runs from one label to the next. Where every later block carries the first block's opening music, that music is the BODY.
 * What the first block has beyond it is the TAIL.
 *
 * THE TAIL IS A REFRAIN ONLY WHERE THE PRINT SAYS SO. The later blocks of such a print end with a short bracketed line that sends the
 * singer back (`isSetApart`, `verse-labels.ts`). With it, the repeat goes round the body and the tail, and every verse sings the tail
 * with the first verse's words, the only ones printed for it (`verseView` does that for a bar of one line). Without it, the tail is sung
 * once, after the last verse (Dann, 2026-11-15 02:44, option A), and the console says so. DESK DEFAULT: the mark counts where half
 * of the later blocks or more end with one, because the reader loses some.
 *
 * WHAT IS THE SAME MUSIC. Every bar of the body has as many sung notes in each block; nine notes in ten have the same step and octave; and
 * eight in ten the same length. The slack is the reader's: on page 4 of Jurgenson's 1901 «Соловей» the seven blocks agree on 43 pitches
 * of 43 and on 40 or 41 lengths. An accidental is not compared. A verse whose rhythm the composer varied fails, and the song stays as it
 * is printed, sung in the same order.
 *
 * WHAT FOLLOWS THE LAST VERSE is kept, once, after the rest. The last block has no label after it to end it, so where there are three
 * blocks or more its length is taken from the others, and its further bars are what follows.
 *
 * WHERE IT IS LEFT ALONE, always with the song as it was: no labels; labels whose numbers contradict their order; music that differs; a
 * repeat, an ending, or a jump printed inside a block; and a bar where the first verse has words
 * and no later verse has, because a later verse would be shown the first one's words there.
 *
 * Works on the joined MusicXML, whose bars are numbered from 1. Pure.
 */
import { CARRIED_FIELD, encodeCarried, encodeNoteless, NOTELESS_FIELD, readCarriedField, readNotelessField } from './carried-words';
import type { KeptSystem } from '$lib/library/kept-reading';
import { setMiscField } from './misc-field';
import { NBSP } from './underlay-clitics';
import { encodeBars, readUnreadBars, UNREAD_FIELD } from './unread-bars';
import type { BarRange } from '$lib/score/bar-ranges';

const SAME_PITCH = 0.9;
const SAME_LENGTH = 0.8;

/** One sung note of a bar: what is compared, its first-line words, and where its element stands in the bar's text. */
interface SungNote {
	pitch: string;
	length: string;
	lyrics: string;
	/** Where the note's own text ends, before `</note>` and its indent. */
	end: number;
}

const MEASURE = /<measure(?=[\s>])[\s\S]*?<\/measure>/g;
const NOTE = /<note(?=[\s>])[\s\S]*?<\/note>/g;
const LYRIC = /[ \t]*<lyric\b[\s\S]*?<\/lyric>(?:\r?\n)?/g;

/** The notes of a bar that a syllable can stand under: no rest, no grace note, no chord tone. */
function sungNotes(bar: string): SungNote[] {
	const out: SungNote[] = [];
	for (const m of bar.matchAll(NOTE)) {
		const text = m[0];
		if (/<(?:rest|grace|chord)[\s/>]/.test(text)) continue;
		const one = (tag: string): string => new RegExp(`<${tag}>\\s*([^<]*?)\\s*</${tag}>`).exec(text)?.[1] ?? '';
		const tail = /[ \t]*<\/note>$/.exec(text)!;
		out.push({ pitch: one('step') + one('octave'), length: one('duration'), lyrics: (text.match(LYRIC) ?? []).join(''), end: m.index + tail.index });
	}
	return out;
}

/** Each part's bars, with the text around them. */
function partsOf(xml: string): { start: number; end: number; bars: string[] }[] {
	return [...xml.matchAll(/<part(?=[\s>])[^>]*>[\s\S]*?<\/part>/g)].map((p) => {
		const bars = [...p[0].matchAll(MEASURE)];
		const last = bars[bars.length - 1];
		return bars.length === 0
			? { start: p.index, end: p.index, bars: [] }
			: { start: p.index + bars[0].index, end: p.index + last.index + last[0].length, bars: bars.map((b) => b[0]) };
	});
}

/** True where the bars from `a` and from `b` (0-based) are the same music for `length` bars. */
function sameMusic(bars: readonly SungNote[][], a: number, b: number, length: number): boolean {
	let notes = 0;
	let pitches = 0;
	let lengths = 0;
	for (let i = 0; i < length; i++) {
		const [x, y] = [bars[a + i], bars[b + i]];
		if (!x || !y || x.length !== y.length) return false;
		notes += x.length;
		pitches += x.filter((n, k) => n.pitch === y[k].pitch).length;
		lengths += x.filter((n, k) => n.length === y[k].length).length;
	}
	return notes > 0 && pitches >= SAME_PITCH * notes && lengths >= SAME_LENGTH * notes;
}

/**
 * The systems whose music comes again at the start of another: the only ones where a verse can begin, and so the only margins worth
 * reading. Two bars are compared, or the system where it is shorter; nothing where only one system answers.
 */
export function recurringStarts(xml: string, systems: readonly KeptSystem[]): number[] {
	const bars = (partsOf(xml)[0]?.bars ?? []).map(sungNotes);
	const look = (s: KeptSystem): number => Math.min(2, s.bars[1] - s.bars[0] + 1);
	return systems.flatMap((s, i) => (systems.some((t, j) => i !== j && sameMusic(bars, s.bars[0] - 1, t.bars[0] - 1, Math.min(look(s), look(t)))) ? [i] : []));
}

/** What the labels and the marks say: the song's bar each labelled verse begins at, its printed number where it was read, and whether it ends with a mark. */
export interface VerseBlock {
	bar: number;
	verse: number | null;
	mark: boolean;
}

/** The labelled blocks, in order. A mark belongs to the block its system stands in. */
export function verseBlocks(systems: readonly KeptSystem[], labels: ReadonlyMap<number, { verse: number | null }>, marked: ReadonlySet<number>): VerseBlock[] {
	const out: VerseBlock[] = [];
	systems.forEach((s, i) => {
		const label = labels.get(i);
		if (label) out.push({ bar: s.bars[0], verse: label.verse, mark: false });
		if (marked.has(s.bars[0]) && out.length > 0) out[out.length - 1].mark = true;
	});
	return out;
}

export interface Folded {
	xml: string;
	systems: KeptSystem[];
	/** One line for the console; null where the song has no labelled verses. */
	line: string | null;
}

/** The place in a word count (`carried-words.ts`) of each bar: the words that begin before it, a fused pair counted as two. */
function wordsBefore(bars: readonly SungNote[][]): number[] {
	const out = [0];
	for (const bar of bars) {
		let n = 0;
		for (const { lyrics } of bar) {
			if (/<syllabic>\s*(?:single|begin)\s*<\/syllabic>/.test(lyrics)) n++;
			n += (/<text>([^<]*)<\/text>/.exec(lyrics)?.[1] ?? '').split(NBSP).length - 1;
		}
		out.push(out[out.length - 1] + n);
	}
	return out;
}

/** For each note with words, in the file's order, its count among the folded song's notes with words on any line; null for a later verse's. Bars are 0-based. */
function wordedNotes(bars: readonly SungNote[][], first: number, second: number, rest: number, body: number): (number | null)[] {
	const out: (number | null)[] = [];
	let n = 0;
	bars.forEach((bar, i) => {
		const later = i >= second && i < rest;
		const inBody = i >= first && i < first + body;
		bar.forEach((note, j) => {
			let at: number | null = null;
			if (!later && (note.lyrics || (inBody && bars.some((b, k) => k >= second && k < rest && (k - second) % body === i - first && b[j]?.lyrics)))) at = n++;
			if (note.lyrics) out.push(at);
		});
	});
	return out;
}

/** A repeat sign on one side of a bar, in place of the bar line printed there. */
function withRepeat(bar: string, direction: 'forward' | 'backward', times = 2): string {
	const side = direction === 'forward' ? 'left' : 'right';
	const clean = bar.replace(new RegExp(`[ \\t]*<barline[^>]*location="${side}"[\\s\\S]*?</barline>(?:\\r?\\n)?`), '');
	const sign = `<barline location="${side}"><bar-style>${direction === 'forward' ? 'heavy-light' : 'light-heavy'}</bar-style><repeat direction="${direction}"${direction === 'backward' ? ` times="${times}"` : ''}/></barline>`;
	return direction === 'forward' ? clean.replace(/^<measure[^>]*>/, (open) => open + sign) : clean.replace(/<\/measure>$/, () => `${sign}</measure>`);
}

/** What the bars leave in force: the last divisions, key, time, and clef each states. */
function inForce(bars: readonly string[]): Map<string, string> {
	const out = new Map<string, string>();
	for (const bar of bars) for (const m of bar.matchAll(/<(divisions|key|time|clef)\b[\s\S]*?<\/\1>/g)) out.set(m[1], m[0]);
	return out;
}

/** A bar that states what was in force before it in the print and is not where it stands now. */
function stating(bar: string, was: ReadonlyMap<string, string>, now: ReadonlyMap<string, string>): string {
	const lost = [...was].filter(([tag, text]) => now.get(tag) !== text && !new RegExp(`<${tag}\\b`).test(bar));
	if (lost.length === 0) return bar;
	const order = ['divisions', 'key', 'time', 'clef'];
	const said = lost.sort(([a], [b]) => order.indexOf(a) - order.indexOf(b)).map(([, text]) => text).join('');
	return bar.replace(/^<measure[^>]*>/, (open) => `${open}<attributes>${said}</attributes>`);
}

/** The song with its written-out verses folded into one, or as it was: see the header. */
export function foldVerses(xml: string, systems: readonly KeptSystem[], blocks: readonly VerseBlock[]): Folded {
	const asIs = (why: string | null): Folded => ({ xml, systems: [...systems], line: why && `${blocks.length} labelled verses, left as printed: ${why}` });
	if (blocks.length < 2) return asIs(null);
	// A number is one or two marks, and the reader misreads some: the labels are out of order only where more numbers say so than not.
	const numbered = blocks.flatMap((b, i) => (b.verse === null ? [] : [b.verse === i + 1]));
	if (numbered.filter((right) => !right).length * 2 > numbered.length) return asIs(`the labels read ${blocks.map((b) => b.verse ?? '?').join(', ')}`);
	const parts = partsOf(xml);
	const voice = parts[0]?.bars ?? [];
	if (parts.some((p) => p.bars.length !== voice.length)) return asIs('the parts differ in length');
	const notes = voice.map(sungNotes);
	const starts = blocks.map((b) => b.bar - 1);
	const [first, second] = starts;
	const ends = [...starts.slice(1), voice.length];
	const body = ends[1] - second;
	// The song goes on after the last verse where its block is longer than the others.
	const last = blocks.length - 1;
	ends[last] = Math.min(ends[last], starts[last] + body);
	const rest = ends[last];
	const later = blocks.map((_, k) => k).slice(1);
	if (second - first < body || body < 1 || later.some((k) => ends[k] - starts[k] !== body)) return asIs('the verses differ in length');
	if (!later.every((k) => sameMusic(notes, first, starts[k], body))) return asIs('the verses differ in their music');
	const jump = /<repeat\b|<ending\b|<sound\b[^>]*\b(?:dacapo|dalsegno|tocoda|fine|coda|segno)=/;
	if (parts.some((p) => p.bars.slice(first, rest).some((b) => jump.test(b)))) return asIs('a repeat or a jump is printed in them');
	for (let i = 0; i < body; i++) {
		if (notes[first + i].some((n) => n.lyrics) && !later.some((k) => notes[starts[k] + i].some((n) => n.lyrics))) return asIs(`no later verse has words in bar ${first + i + 1}`);
	}

	const tail = second - first - body;
	const refrain = tail > 0 && later.filter((k) => blocks[k].mark).length * 2 >= later.length;
	// Every note of the body takes each verse's words from the same note of that verse's block, numbered.
	const sung = voice.slice(first, first + body).map((bar, i) => {
		let out = '';
		let at = 0;
		notes[first + i].forEach((n, j) => {
			out += bar.slice(at, n.end) + later.map((k) => notes[starts[k] + i][j].lyrics.replace(/(<lyric\b[^>]*\bnumber=")1"/g, `$1${k + 1}"`)).join('');
			at = n.end;
		});
		return out + bar.slice(at);
	});
	const repeatEnd = first + body - 1 + (refrain ? tail : 0);
	let out = '';
	let copied = 0;
	parts.forEach((p, v) => {
		const kept = [...p.bars.slice(0, first), ...(v === 0 ? sung : p.bars.slice(first, first + body)), ...p.bars.slice(first + body, second)];
		kept[first] = withRepeat(kept[first], 'forward');
		kept[repeatEnd] = withRepeat(kept[repeatEnd], 'backward', blocks.length);
		const after = p.bars.slice(rest).map((bar, i) => bar.replace(/^(<measure\b[^>]*\bnumber=")\d+"/, (_, open: string) => `${open}${second + i + 1}"`));
		if (after.length > 0) after[0] = stating(after[0], inForce(p.bars.slice(0, rest)), inForce(kept));
		out += xml.slice(copied, p.start) + [...kept, ...after].join('\n');
		copied = p.end;
	});
	out += xml.slice(copied);

	// What the file says about its bars and its words moves with them. A bar of a later verse is the body's bar.
	const toBody = (bar: number): number => (bar <= second ? bar : bar > rest ? bar - rest + second : first + 1 + ((bar - 1 - second) % body));
	const unread = readUnreadBars(xml);
	if (unread.length > 0) out = setMiscField(out, UNREAD_FIELD, encodeBars(unread.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i): BarRange => [toBody(a + i), toBody(a + i)]))));
	// A word left out of a later verse has no place in the field, which counts the first verse's words alone.
	const before = wordsBefore(notes);
	const carried = readCarriedField(xml);
	const kept = carried.flatMap((c) => (c.at <= before[second] ? [c] : c.at > before[rest] ? [{ ...c, at: c.at - before[rest] + before[second] }] : []));
	if (carried.length > 0) out = setMiscField(out, CARRIED_FIELD, encodeCarried(kept));
	const lost = carried.length - kept.length;
	// A syllable no note took stands beside a note with words, counted over the file (`ingest.ts`, `withNoteless`), and Ilya gives it to verse 1 alone.
	const noteless = readNotelessField(xml);
	const places = noteless.length > 0 ? wordedNotes(notes, first, second, rest, body) : [];
	const stay = noteless.flatMap((s) => (places[s.at] === undefined || places[s.at] === null ? [] : [{ ...s, at: places[s.at]! }]));
	if (noteless.length > 0) out = setMiscField(out, NOTELESS_FIELD, encodeNoteless(stay));
	const gone = noteless.length - stay.length;
	const ending = tail === 0 ? '' : refrain ? `, bars ${first + body + 1} to ${second} sung after every verse` : `, bars ${first + body + 1} to ${second} sung once after the last, because no mark sends the singer back`;
	return {
		xml: out,
		systems: systems.flatMap((s) => {
			if (s.bars[1] <= second) return [s];
			if (s.bars[0] <= rest) return [];
			return [{ ...s, bars: [toBody(s.bars[0]), toBody(s.bars[1])] as const, ...(s.barXs ? { barXs: s.barXs.map((b) => ({ ...b, bar: toBody(b.bar) })) } : {}) }];
		}),
		line: `${blocks.length} written-out verses made one music of ${body} bars${ending}${lost ? `; ${lost} ${lost === 1 ? 'word' : 'words'} of later verses that no note took left out` : ''}${gone ? `; ${gone} ${gone === 1 ? 'syllable' : 'syllables'} of later verses with no note left out` : ''}`,
	};
}
