/** The words of one song, however they were read, and the words of two. The readings are `tools/poems/fixtures`; the poems are the shipped library. */
import { describe, expect, it } from 'vitest';
import { fixture, library } from './poem-fixtures.support';
import { matchPoem } from './poem-match';
import { compareSongs } from './same-song';

const NAMES = ['P', 'S', 'T', 'U1', 'U4', 'U5', 'U6', 'r114-song1', 'r114-song2', 'r114-song3', 'r114-song4', 'r114-song5'];
const readings = NAMES.map((name) => ({ name, text: fixture(name) }));

/** A rough scan: every seventh letter is misread, and words break in two. */
const rough = (text: string): string => [...text].map((ch, i) => (/[а-яё]/i.test(ch) && i % 7 === 0 ? 'ж' : i % 23 === 0 ? `${ch} ` : ch)).join('');

describe('the words of one song', () => {
	it.each(readings)('$name matches a rough scan of itself, either way round', ({ text }) => {
		expect(compareSongs(text, rough(text))).toBe('same');
		expect(compareSongs(rough(text), text)).toBe('same');
	});
	it.each(readings)('$name matches one page of itself', ({ text }) => {
		expect(compareSongs(text, rough(text.slice(0, Math.max(100, text.length / 3))))).toBe('same');
	});
	it.each(readings.flatMap(({ name, text }) => (matchPoem(text, library) ? [{ name, text, poem: matchPoem(text, library)!.entry.textModern }] : [])))('$name matches the poem it sets', ({ text, poem }) => {
		expect(compareSongs(text, poem)).toBe('same');
	});
	it('a short text that is the same, or that a longer one holds, matches', () => {
		expect(compareSongs('Мой голос', 'мой голос')).toBe('unsure');
		expect(compareSongs('Мой голос', 'Мой  голос')).toBe('same');
		expect(compareSongs('Комнатка тесная, тихая, милая', 'Ах! Комнатка тесная, тихая, милая; тень непроглядная')).toBe('same');
	});
});

describe('the words of two songs', () => {
	it('no reading matches another song’s', () => {
		for (const a of readings) for (const b of readings) if (a !== b) expect(compareSongs(a.text, b.text), `${a.name} and ${b.name}`).toBe('different');
	});
	it('no reading matches a poem that it does not set', () => {
		const wrong: string[] = [];
		for (const { name, text } of readings) {
			const own = matchPoem(text, library)?.work;
			for (const e of library.entries) if (e.work !== own && compareSongs(text, e.textModern) === 'same') wrong.push(`${name}: ${e.title}`);
		}
		expect(wrong).toEqual([]);
	}, 60_000);
});

it('nothing is said of a text too short to tell, or without Russian letters', () => {
	expect(compareSongs('Я вас любил', 'Средь шумного бала, случайно')).toBe('unsure');
	expect(compareSongs('', readings[0].text)).toBe('unsure');
	expect(compareSongs('Amid the din of the ball', readings[0].text)).toBe('unsure');
	expect(compareSongs('', '')).toBe('unsure');
});
