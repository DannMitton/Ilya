/**
 * The closed list of tempo words a scan may hold, and the rule that finds them in what the reader returned (N.178).
 *
 * A scan reader returns something for every smudge, so nothing is taken because it was read. It is taken because it is a word of this list,
 * give or take a letter in a longer word, and because the words round it make it a tempo: « tempo » alone is no mark, « a tempo » and
 * « Tempo I » are. Metronome numbers are not read here: on scans they came back wrong too often (report r1, 2026-12-28), and a wrong number
 * looks as sure as a right one.
 *
 * What a word MEANS is not said here. `tempo-seam.ts`, `tempo-terms.ts`, and `tempo-lexicon.ts` (`packages/score-parser`) say that, from the
 * `<words>` this folder writes. This list says only what may be read, and how it is spelled when it is written. Pure.
 */

/**
 * `steady`: a tempo (« Andante »). `turn`: the pace changes over a stretch (« rit. »). `back`: a return (« a tempo »). `free`: the pace is the
 * singer's (« ad lib. », « recit. »).
 */
export type TempoKind = 'steady' | 'turn' | 'back' | 'free';

/** `with` is a word that belongs to a mark and never makes one; `mood` is one that says how, not how fast, and is dropped at a mark's ends. */
type WordKind = 'steady' | 'turn' | 'free' | 'with' | 'mood';

const LIST: [WordKind, string][] = [
	['free', 'recit. recitativo capriccio piacere libitum libertà rubato colla parte suivez lib.'],
	[
		'with',
		'poco più molto assai meno non troppo tropo tanto con moto brio un ma e ed quasi a al in i primo l 1 di del sempre cantabile mesto lamentoso senza espressione espressivo cresc. crescendo doppio come prima istesso listesso fuoco spirito grazioso anima passione dolore ad etwas sehr nicht zu und im très peu une la voix pas trop assez subito semplice giusto pesante dolce amoroso pastorale scherzando risoluto energico ritornando languido gracile sereno dolente lugubre affannato affanato disinvolto rustico modo entusiasmo capriccioso',
	],
	[
		'turn',
		'rit. riten. ritenuto ritard. ritardando rall. rallent. rallentando allarg. allargando accel. acceler. accelerando string. stringendo calando animando slargando slentando affrettando precipitando ritenu retenu cédez pressez замедляя ускоряя расширяя сдерживая',
	],
	[
		'steady',
		'grave largo lento adagio larghetto adagietto andante andantino maestoso moderato allegretto allegro allegrissimo vivace vivacissimo vivo presto prestissimo prestamente animato tranquillo agitato sostenuto largamente comodo commodo comodamente commodamente quieto quietissimo mosso tempo minuetto valse valzer marcia langsam massig mäßig schnell lebhaft bewegt ruhig gehend breit rasch zeitmaß geschwind frisch feierlich lent modéré vif vite animé allant lentement vivement медленно умеренно скоро быстро живо подвижно спокойно протяжно оживленно широко довольно неторопливо slow slowly moderate fast lively',
	],
	[
		'mood',
		'espress. espr. decresc. dim. diminuendo legato cantando ardente marcato leggiero mezza voce sotto tenuto simile smorzando morendo tristezza tenerezza forza canto piano deciso ritmico fermata',
	],
];

/** Words of the list that also stand between the staves of the piano, in the language nearly every score marks them in. */
const BETWEEN = new Set(
	'grave largo lento adagio larghetto adagietto andante andantino maestoso moderato allegretto allegro allegrissimo vivace vivacissimo vivo presto prestissimo animato tranquillo agitato sostenuto largamente comodo commodo mosso tempo rit riten ritenuto ritard ritardando rall rallent rallentando allarg allargando accel acceler accelerando string stringendo calando animando slargando slentando affrettando recit recitativo capriccio piacere libitum liberta rubato colla'.split(' '),
);

/** A word as it is compared: small letters, no accents, letters and figures only. */
export function bare(word: string): string {
	return word
		.toLowerCase()
		.replace(/ß/g, 'ss')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[^a-zа-я0-9]/g, '');
}

interface Entry {
	kind: WordKind;
	/** As it is written in the score: accents, and the full stop of a shortened word. */
	written: string;
}

const WORDS = new Map<string, Entry>();
for (const [kind, words] of LIST) for (const written of words.split(' ')) WORDS.set(bare(written), { kind, written });

/** Every word that can make a mark by itself, for the test that holds this list to the tempo station's. */
export const headWords = (): string[] => [...WORDS.values()].filter((w) => w.kind === 'steady' || w.kind === 'turn').map((w) => w.written);

/** How many letters differ between two words, or 9 where it is more than `most`. */
function edits(a: string, b: string, most: number): number {
	if (Math.abs(a.length - b.length) > most) return 9;
	let row = Array.from({ length: b.length + 1 }, (_, j) => j);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
		row = next;
	}
	return row[b.length];
}

interface Known extends Entry {
	key: string;
	/** Letters the reader had wrong. */
	off: number;
}

/** The list's word for a token: itself, or with one letter wrong in five or six, and two in seven or more. « Messo » is as near « mesto » as « mosso », and the word that makes a tempo is taken. */
function known(token: string): Known | null {
	const key = bare(token);
	if (!key) return null;
	const exact = WORDS.get(key);
	if (exact) return { ...exact, key, off: 0 };
	let best: Known | null = null;
	for (const [word, entry] of WORDS) {
		const letters = Math.min(word.length, key.length);
		const allowed = letters < 5 ? 0 : letters < 7 ? 1 : 2;
		if (!allowed) continue;
		const off = edits(key, word, allowed);
		if (off <= allowed && (!best || off < best.off || (off === best.off && best.kind === 'with' && entry.kind !== 'with'))) best = { ...entry, key: word, off };
	}
	return best;
}

/** A joining word is not mended by two letters where the reader was sure of what it read: « capriccioso » is no « capriccio ». */
function knownIn(token: string, conf: number): Known | null {
	const found = known(token);
	return found && found.off > 1 && conf >= SURE_STRANGER && found.kind !== 'steady' && found.kind !== 'turn' ? null : found;
}

/** A word the reader returned, in the pixels of the page it was asked about. */
export interface ReadWord {
	text: string;
	/** How sure the reader was, 0 to 100. */
	conf: number;
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

/** A tempo mark found in one line of reading. */
export interface Found {
	kind: TempoKind;
	/** The mark as it is written into the score. */
	text: string;
	/** Its words of the list, as they are compared: the joining words that `text` leaves out are among them. */
	words: string[];
	/** How many words `text` holds, the ones that are not on the list too. */
	size: number;
	/** A word of it could not be read, and « … » stands there. */
	cut: boolean;
	/** What the reader returned. */
	raw: string;
	/** Letters the reader had wrong, over the mark. */
	off: number;
	/** The least certain of its words, 0 to 100. */
	conf: number;
	/** A lone word the reader was unsure of: a mark only where the other look at the page gives the same word there (`tempo-marks.ts`). */
	unsure: boolean;
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

/** A mark's words are no further apart than this many heights of a word (and ten pixels, for a word of low letters). */
const WORD_GAP = 4;
/** A lone word read with less certainty than this is not taken by itself. */
const SURE = 20;
/** A word that is not on the list is kept in a tempo's heading, as it was read, where the reader was at least this sure of it. */
const SURE_STRANGER = 80;
/** The I of « Tempo I » as readers return it: a stroke, a bracket, a figure. */
const ROMAN_ONE = /^[|!\][TIJ1l]\.?.?$/;

/** What a run of the list's words is, or null where it is no tempo mark. */
function kindOf(run: readonly Known[], next: string): TempoKind | null {
	const words = run.map((w) => w.key);
	const tempo = words.indexOf('tempo');
	if (tempo >= 0) {
		const before = words[tempo - 1] ?? '';
		const after = words[tempo + 1] ?? '';
		if (['a', 'in', 'al'].includes(before) || ['i', 'l', '1', 'primo'].includes(after) || ROMAN_ONE.test(next)) return 'back';
		return ['di', 'giusto', 'del'].includes(after) ? 'steady' : null;
	}
	// « mosso » is a tempo beside a word that says how much, or beside another tempo (« Andantino mosso »).
	if (words.includes('mosso')) {
		const said = words.some((w) => ['piu', 'meno', 'poco', 'molto', 'un', 'non'].includes(w)) || run.some((w) => w.kind === 'steady' && w.key !== 'mosso');
		return said ? 'steady' : null;
	}
	for (const kind of ['steady', 'turn', 'free'] as const) if (run.some((w) => w.kind === kind)) return kind;
	return null;
}

interface Token {
	text: string;
	known: Known | null;
	word: ReadWord;
}

/** A token's letters where it is a word of a heading that the list does not hold: three Latin letters or more, and neither a figure nor « M.M. ». */
function stranger(token: Token): string | null {
	const letters = token.text.replace(/^[^\p{L}(]+|[^\p{L}°]+$/gu, '');
	return /^M{1,2}\b/.test(letters) || !/^\p{Script=Latin}[\p{Script=Latin}’'°-]{2,}$/u.test(letters) ? null : letters;
}

const together = (left: Token, right: Token): boolean => right.word.x0 - left.word.x1 < WORD_GAP * (right.word.y1 - right.word.y0 + 10);

/**
 * A tempo's heading beyond the words of the list (« Allegro capriccioso »): the words beside `[i, j)` that the reader was sure of, and whether
 * it stopped at one that it was not. A heading is shown whole, or it says that it is not.
 */
function heading(tokens: readonly Token[], i: number, j: number, floor: number): { from: number; to: number; cutBefore: boolean; cutAfter: boolean } {
	const reach = (at: number, step: 1 | -1): { at: number; cut: boolean } => {
		for (let k = at + step; k >= floor && k < tokens.length; k += step) {
			if (!(step > 0 ? together(tokens[k - 1], tokens[k]) : together(tokens[k], tokens[k + 1]))) break;
			if (tokens[k].known) {
				at = k;
				continue;
			}
			if (!stranger(tokens[k])) break;
			// After a full stop (« Andantino. ♩ = 84 ») an unread piece is no word of the heading.
			if (tokens[k].word.conf < SURE_STRANGER) return { at, cut: step < 0 || !tokens[at].text.endsWith('.') };
			at = k;
		}
		return { at, cut: false };
	};
	const before = reach(i, -1);
	const after = reach(j - 1, 1);
	return { from: before.at, to: after.at + 1, cutBefore: before.cut, cutAfter: after.cut };
}

/** Words that join two others: one left at a mark's end or beginning joined a word the reader lost (« Allegro a[gitato] », « [cresc.] ed acceler. »). */
const ENDS_NOTHING = new Set(['a', 'al', 'ad', 'e', 'ed', 'di', 'del', 'con', 'in', 'un', 'une', 'la', 'ma', 'non', 'come', 'quasi', 'senza', 'und', 'zu', 'i', 'l', '1']);
const OPENS_NOTHING = new Set(['e', 'ed', 'ma', 'und', 'di', 'del', 'i', 'l', '1']);

/** The mark as the score writes it: the list's spelling, the print's capital, and I for the figure after « Tempo ». */
function written(run: readonly Known[], tokens: readonly string[], kind: TempoKind, next: string, cutBefore = false, cutAfter = false): { text: string; cut: boolean; kept: readonly Known[] } {
	let from = 0;
	let to = run.length;
	const extra = (w: Known, joins: ReadonlySet<string>) => joins.has(w.key) || (kind !== 'steady' && (w.kind === 'mood' || w.key === 'im' || w.key === 'cresc' || w.key === 'crescendo'));
	while (from < to && extra(run[from], OPENS_NOTHING)) from++;
	// The I of « Tempo I » is a stroke like the l of « l’istesso », so a return keeps its end.
	while (to > from && kind !== 'back' && extra(run[to - 1], ENDS_NOTHING)) to--;
	// « molto sostenuto e con » joined a word that is not there; a lone letter at the end is as often a smudge.
	const lost = kind === 'steady' && run.slice(to).some((w) => w.key.length > 1);
	const out = run.slice(from, to).map((w, k) => w.written + (kind === 'steady' && from + k < to - 1 && tokens[from + k].endsWith(',') ? ',' : ''));
	const tempo = run.slice(from, to).findIndex((w) => w.key === 'tempo');
	if (kind === 'back' && tempo >= 0) {
		if (['i', 'l', '1'].includes(run[from + tempo + 1]?.key)) {
			out[tempo + 1] = 'I';
			// A stroke after « Tempo I » is a smudge: « Tempo I i ».
			while (['i', 'l', '1'].includes(run[from + out.length - 1]?.key) && out.length > tempo + 2) out.pop();
		} else if (out.length === tempo + 1 && !['a', 'in', 'al'].includes(run[from + tempo - 1]?.key) && ROMAN_ONE.test(next)) out.push('I');
	}
	const words = out.join(' ');
	const text = /^\P{L}*\p{Lu}/u.test(tokens[from]) ? words[0].toUpperCase() + words.slice(1) : words;
	return { text: `${cutBefore ? '… ' : ''}${text}${cutAfter || lost ? ' …' : ''}`, cut: cutBefore || cutAfter || lost, kept: run.slice(from, to) };
}

/** The tempo marks in one line of the reader's words. */
export function tempoIn(line: readonly ReadWord[]): Found[] {
	const tokens: Token[] = line.flatMap((word) =>
		word.text
			.split(/(?<=[a-zà-ü])\.(?=[a-z])|(?=\()|\s+/)
			.filter(Boolean)
			.map((text) => ({ text, known: knownIn(text, word.conf), word })),
	);
	const out: Found[] = [];
	let i = 0;
	let floor = 0;
	while (i < tokens.length) {
		if (!tokens[i].known) {
			i++;
			continue;
		}
		let j = i + 1;
		while (j < tokens.length && tokens[j].known && together(tokens[j - 1], tokens[j])) j++;
		let part = tokens.slice(i, j);
		let run = part.map((t) => t.known as Known);
		const next = tokens[j]?.text ?? '';
		const kind = kindOf(run, next);
		// A slur's end or a note's flag before the mark reads as « a », and moved « a tempo » to the bar before; « dim. » in a slur reads as « a im ».
		while (run.length > 1 && run[0].key === 'a' && (kind === 'steady' || ['a', 'im'].includes(run[1].key))) {
			part = part.slice(1);
			run = run.slice(1);
			floor = ++i;
		}
		const conf = Math.min(...part.map((t) => t.word.conf));
		// A lone short word is not mended (a sung « parle » became « parte ») unless a full stop follows it.
		const lone = run.length === 1;
		const guessed = lone && run[0].off > 0 && run[0].key.length < 7 && !part[0].text.trimEnd().endsWith('.');
		if (kind && !guessed) {
			const whole = kind === 'steady' ? heading(tokens, i, j, floor) : { from: i, to: j, cutBefore: false, cutAfter: false };
			if (kind === 'steady') part = tokens.slice(whole.from, whole.to);
			const all = part.map((t): Known => t.known ?? { kind: 'with', written: stranger(t) ?? t.text, key: bare(t.text), off: 0 });
			const boxes = part.map((t) => t.word);
			const { text, cut, kept } = written(all, part.map((t) => t.text), kind, next, whole.cutBefore, whole.cutAfter);
			out.push({
				kind,
				text,
				cut,
				// « Allegro a » is one word and a smudge: it may not outdo another look's « Allegro agitato ».
				words: part.flatMap((t, k) => (t.known && (kept.includes(all[k]) || kind !== 'steady' || t.known.key.length > 1) ? [t.known.key] : [])),
				size: kept.length,
				raw: part.map((t) => t.text).join(' '),
				off: all.reduce((n, w) => n + w.off, 0),
				conf,
				unsure: lone && conf < SURE,
				x0: Math.min(...boxes.map((b) => b.x0)),
				y0: Math.min(...boxes.map((b) => b.y0)),
				x1: Math.max(...boxes.map((b) => b.x1)),
				y1: Math.max(...boxes.map((b) => b.y1)),
			});
			floor = j = whole.to;
		}
		i = j;
	}
	return out;
}

/** True where a mark may stand between or under staves, where the words of the song stand too. */
export const mayStandBetween = (mark: Found): boolean => mark.words.some((w) => BETWEEN.has(w) && WORDS.get(w)?.kind !== 'with');
