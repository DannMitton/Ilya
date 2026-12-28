/** The chorus's first bar, carried in the file, and the file with the chorus left out. */
import { describe, expect, it } from 'vitest';
import { markChorusFrom, readChorusFrom, withoutChorus } from './chorus-field';
import { setMiscField } from './misc-field';
import { markUnreadBars, readUnreadBars } from './unread-bars';
import { CARRIED_FIELD, encodeCarried, encodeNoteless, NOTELESS_FIELD, readCarriedField, readNotelessField } from './words/carried-words';

const bar = (n: number, word: string) =>
	`<measure number="${n}"><note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><lyric><syllabic>single</syllabic><text>${word}</text></lyric></note></measure>`;
const song = `<score-partwise><part-list><score-part id="P1"/></part-list><part id="P1">${['раз', 'два', 'три', 'хор', 'поёт'].map((w, i) => bar(i + 1, w)).join('')}</part></score-partwise>`;

describe('the chorus’s first bar in the file', () => {
	it('comes back as it was written', () => {
		expect(readChorusFrom(markChorusFrom(song, 4))).toBe(4);
		expect(readChorusFrom(song)).toBeNull();
		expect(markChorusFrom(song, null)).toBe(song);
	});
	it('is never the song’s first bar: that would leave no song', () => {
		expect(readChorusFrom(markChorusFrom(song, 1))).toBeNull();
	});
});

describe('withoutChorus', () => {
	it('keeps the bars before it, each as it was', () => {
		const out = withoutChorus(song, 4);
		expect(out.match(/<measure number="\d+"/g)).toEqual(['<measure number="1"', '<measure number="2"', '<measure number="3"']);
		expect(out).toContain(bar(3, 'три'));
		expect(out).not.toContain('хор');
		expect(out.endsWith('</part></score-partwise>')).toBe(true);
	});
	it('keeps of the file’s notes about its words only what belongs to the soloist’s bars', () => {
		let xml = markUnreadBars(song, [[2, 2], [3, 5]]);
		xml = setMiscField(xml, CARRIED_FIELD, encodeCarried([{ at: 1, text: 'ой', far: false }, { at: 4, text: 'ах', far: false }]));
		xml = setMiscField(xml, NOTELESS_FIELD, encodeNoteless([{ at: 2, before: false, text: 'ли' }, { at: 3, before: true, text: 'же' }]));
		const out = withoutChorus(xml, 4);
		expect(readUnreadBars(out)).toEqual([[2, 3]]);
		expect(readCarriedField(out).map((c) => c.text)).toEqual(['ой']);
		expect(readNotelessField(out).map((s) => s.text)).toEqual(['ли']);
	});
	it('says nothing of unread bars where they were all the chorus’s', () => {
		expect(readUnreadBars(withoutChorus(markUnreadBars(song, [[4, 5]]), 4))).toEqual([]);
	});
});
