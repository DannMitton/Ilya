/** The closed list: what is a tempo mark, what is not, and how it is spelled. The readings are ones the reader gave on real scans (2026-12-28). */
import { describe, expect, it } from 'vitest';
import { resolveTempo, type ParsedScore } from '@ilya/score-parser';
import { headWords, tempoIn, type ReadWord } from './tempo-list';

/** A line of print: words of ten pixels a letter, a word's space between them. */
function line(text: string, conf = 90): ReadWord[] {
	let x = 0;
	return text.split(' ').map((w) => {
		const word = { text: w, conf, x0: x, y0: 0, x1: x + 10 * w.length, y1: 20 };
		x = word.x1 + 10;
		return word;
	});
}
const read = (text: string, conf?: number) => tempoIn(line(text, conf)).map((m) => `${m.kind}: ${m.text}`);

describe('what is a tempo mark', () => {
	it('takes a steady tempo with the words that belong to it, the print’s capital and the list’s accents kept', () => {
		expect(read('Andante con moto')).toEqual(['steady: Andante con moto']);
		expect(read('Piu mosso')).toEqual(['steady: Più mosso']);
		expect(read('Медленно')).toEqual(['steady: Медленно']);
	});

	it('takes a turn of the pace, as shortened as it is printed', () => {
		expect(read('rit.')).toEqual(['turn: rit.']);
		expect(read('molto riten.')).toEqual(['turn: molto riten.']);
	});

	it('takes « tempo » only with the word that makes it a mark', () => {
		expect(read('a tempo')).toEqual(['back: a tempo']);
		expect(read('Tempo |.')).toEqual(['back: Tempo I']);
		expect(read('Tempo l')).toEqual(['back: Tempo I']);
		expect(read('Tempo di valse')).toEqual(['steady: Tempo di valse']);
		expect(read('tempo')).toEqual([]);
	});

	it('takes « mosso » only beside a word that says how much, or another tempo', () => {
		expect(read('mosso')).toEqual([]);
		expect(read('Andantino mosso')).toEqual(['steady: Andantino mosso']);
	});

	it('takes the marks that give the pace to the singer', () => {
		expect(read('ad lib.')).toEqual(['free: ad lib.']);
		expect(read('suivez la voix')).toEqual(['free: suivez la voix']);
	});

	it('leaves an expression word, and drops one at the end of a turn', () => {
		expect(read('dolce espressivo')).toEqual([]);
		expect(read('rit. dim.')).toEqual(['turn: rit.']);
	});

	it('takes no metronome number', () => {
		expect(read('= 72')).toEqual([]);
		expect(read('Andante = 72')).toEqual(['steady: Andante']);
	});
});

describe('what the reader got wrong', () => {
	it('mends a letter in a longer word', () => {
		expect(read('A meno mosso')).toEqual(['steady: meno mosso']);
		expect(read('a a tempo')).toEqual(['back: a tempo']);
		// « Ritornando » is two letters from « ritardando », and says the opposite.
		expect(read('Ritornando al tempo primo')).toEqual(['back: Ritornando al tempo primo']);
		expect(read('À im. e poco riten.')).toEqual(['turn: poco riten.']);
		expect(read('Tempo I. i')).toEqual(['back: Tempo I']);
		expect(read('Moderalo')).toEqual(['steady: Moderato']);
		expect(read('Meno messo e tranquillo')).toEqual(['steady: Meno mosso e tranquillo']);
	});

	it('does not make a tempo of a short sung word', () => {
		expect(read('parle')).toEqual([]);
		expect(read('bruit')).toEqual([]);
	});

	it('says where the reader was unsure of a lone word', () => {
		expect(tempoIn(line('lento', 12)).map((m) => m.unsure)).toEqual([true]);
		expect(tempoIn(line('lento', 60)).map((m) => m.unsure)).toEqual([false]);
	});

	it('parts a tempo from the metronome mark printed against it', () => {
		expect(read('Andante(M.M.')).toEqual(['steady: Andante']);
	});

	it('writes no joining word that lost the word it joined', () => {
		expect(read('Allegro a')).toEqual(['steady: Allegro']);
		expect(read('ed acceler.')).toEqual(['turn: acceler.']);
		expect(read('un poco rit.')).toEqual(['turn: un poco rit.']);
	});

	it('keeps a heading’s words that are not on the list, where the reader was sure of them', () => {
		expect(read('Allegro capriccioso')).toEqual(['steady: Allegro capriccioso']);
		// Two letters from « grazioso ».
		expect(read('Allegro graziosino')).toEqual(['steady: Allegro graziosino']);
		expect(read('Quasi all° moderato')).toEqual(['steady: Quasi all° moderato']);
		expect(read('Pochissimo più agitato')).toEqual(['steady: Pochissimo più agitato']);
		expect(read('Largamente, solenne. M.M.')).toEqual(['steady: Largamente, solenne']);
		expect(read('poco rit. bbb')).toEqual(['turn: poco rit.']);
	});

	it('counts no smudge as a word', () => {
		expect(tempoIn(line('Allegro a')).map((m) => [m.words, m.size])).toEqual([[['allegro'], 1]]);
	});

	it('says that a heading is not whole, where a word of it could not be read', () => {
		const [allegro, unread] = line('Allegretto burlescqmente');
		expect(tempoIn([allegro, { ...unread, conf: 28 }]).map((m) => [m.text, m.cut])).toEqual([['Allegretto …', true]]);
		const [andantino, noise] = line('Andantino. abcd');
		expect(tempoIn([andantino, { ...noise, conf: 28 }]).map((m) => m.text)).toEqual(['Andantino']);
		expect(read('molto sostenuto e con')).toEqual(['steady: molto sostenuto …']);
	});

	it('does not join words that stand far apart', () => {
		const [a, b] = line('Andante mosso');
		expect(tempoIn([a, { ...b, x0: 900, x1: 950 }]).map((m) => m.text)).toEqual(['Andante']);
	});
});

describe('the tempo station', () => {
	/** What the station makes of a score that prints this one word. */
	const station = (text: string) => resolveTempo({ measures: [], tempoWords: [{ measureIndex: 0, rhythmicPosition: { fraction: { numerator: 0, denominator: 1 } }, text }] } as unknown as ParsedScore);

	it('understands every turn of the pace that a scan can write', () => {
		const turns = headWords().filter((w) => tempoIn(line(w))[0]?.kind === 'turn');
		expect(turns.length).toBeGreaterThan(20);
		expect(turns.filter((w) => station(w).gradualCues.length === 0)).toEqual([]);
	});

	it('takes the same speed from a heading with a rare word in it, or with one missing', () => {
		for (const text of ['Allegro affanato', 'Allegro barbaro', 'Allegretto moderato …', '… agitato', 'Vivace, energico', 'Moderato, in modo rustico']) expect([text, station(text).provenance]).toEqual([text, 'inferred']);
	});
	/* These are written into the score as printed, and the station takes no speed from them. A word that leaves this list has gained one. */
	it('names the steady words it takes no speed from', () => {
		const silent = headWords().filter((w) => station(w).gradualCues.length === 0 && station(w).provenance !== 'inferred');
		expect(silent.join(' ')).toBe('vivo prestamente tranquillo sostenuto largamente comodo commodo comodamente commodamente quieto quietissimo mosso tempo minuetto valse valzer marcia ruhig rasch zeitmaß frisch feierlich довольно неторопливо');
	});
});
