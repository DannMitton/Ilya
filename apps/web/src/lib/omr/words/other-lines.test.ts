/** QUEUE row 227: a score file whose first line of words is German. WHEN IT FAILS: Ilya transcribes the German, or the singer is not told a line was left out. */
import { describe, expect, it } from 'vitest';
import { cyrillicLinesOnly, hasOtherLines, markOtherLines } from './other-lines';

const lyric = (n: number, text: string) => `<lyric number="${n}"><syllabic>single</syllabic><text>${text}</text></lyric>`;
const song = (...notes: string[][]) => `<score-partwise><part-list/><part id="P1"><measure>${notes.map((l) => `<note>${l.join('')}</note>`).join('')}</measure></part></score-partwise>`;
const german = ['Schmetterling', 'singe'];
const russian = ['Дорога', 'моя'];

describe('cyrillicLinesOnly', () => {
	it('takes the German line out and makes the Russian one verse 1, whichever is printed first', () => {
		for (const xml of [song(...german.map((g, i) => [lyric(1, g), lyric(2, russian[i])])), song(...german.map((g, i) => [lyric(1, russian[i]), lyric(2, g)]))]) {
			const out = cyrillicLinesOnly(xml);
			expect(out).not.toContain('Schmetterling');
			expect(out).toContain(lyric(1, 'Дорога'));
			expect(hasOtherLines(out)).toBe(true);
		}
	});

	it('keeps every Russian verse, in order', () => {
		const out = cyrillicLinesOnly(song([lyric(1, 'Дорога'), lyric(2, 'Schmetterlinge'), lyric(3, 'Берёза')]));
		expect(out).toContain(`${lyric(1, 'Дорога')}${lyric(2, 'Берёза')}`);
	});

	it('says nothing of a second line in another Cyrillic language, for the notice says that what it left out is not in Cyrillic', () => {
		const ukrainian = song([lyric(1, 'Дорога'), lyric(2, 'Зачарована')], [lyric(1, 'моя'), lyric(2, 'дівчинонько')]);
		expect(cyrillicLinesOnly(ukrainian)).toBe(ukrainian);
		const withGerman = cyrillicLinesOnly(song([lyric(1, 'Дорога'), lyric(2, 'Зачарована'), lyric(3, 'Schmetterlinge')]));
		expect(withGerman).toContain(`${lyric(1, 'Дорога')}${lyric(2, 'Зачарована')}`);
		expect(hasOtherLines(withGerman)).toBe(true);
	});

	it('leaves a song in one script as it was: Russian verses, German alone, a transliteration alone, and a line of IPA', () => {
		for (const xml of [song([lyric(1, 'Дорога'), lyric(2, 'Берёза')]), song([lyric(1, 'Schmetterlinge'), lyric(2, 'Wanderschaft')]), song([lyric(1, 'Doroga moya, doroga')]), song([lyric(1, 'Дорога'), lyric(2, 'la la')]), song([lyric(1, 'Дорога'), lyric(2, 'dɐˈroɡə mɐˈja dɐ')])]) expect(cyrillicLinesOnly(xml)).toBe(xml);
	});
});

describe('markOtherLines', () => {
	it('marks a reading once, and only where a line was left out', () => {
		const xml = song([lyric(1, 'Дорога')]);
		expect(markOtherLines(xml, false)).toBe(xml);
		expect(hasOtherLines(markOtherLines(xml, true))).toBe(true);
	});
});
