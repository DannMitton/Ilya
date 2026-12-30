import { expect, type Locator } from '@playwright/test';

/** The opening of «Туча со громом сговаривалась»: «Лель» on its eighth line carries the VERIFY box. */
export const FRAMED = [
	'Туча со громом сговаривалась:',
	'Ты греми, гром, а я дождь разолью,',
	'Вспрыснем землю весенним дождём.',
	'То-то цветики возрадуются,',
	'Выйдут девицы за ягодами,',
	'Вслед им молодцы увяжутся.',
	'Лель мой, Лель мой,',
	'Лёли-лёли, Лель!',
].join('\n');
/** Three lines of «Мцыри», whose French translation starts with an accented capital, the tallest letter there is. */
export const ACCENTED = 'Трудами ночи изнурён,\nЯ лёг в тени. Отрадный сон\nСомкнул глаза невольно мне…';

/**
 * How far below the word its frame reaches (px), dashed box and green ring alike, and how far below the word the translation's ink starts.
 * The ink is read from the type's own metrics, which Chromium rounds to a whole pixel, so a frame may reach half a pixel past it.
 */
export async function frameClearsTranslation(word: Locator): Promise<void> {
	const m = await word.evaluate((el) => {
		const foot = el.getBoundingClientRect().bottom;
		const row = el.closest('.verse-line')!.nextElementSibling!;
		const mark = document.createElement('span');
		mark.style.cssText = 'display:inline-block;width:0;height:0';
		row.prepend(mark);
		const baseline = mark.getBoundingClientRect().bottom;
		mark.remove();
		const pen = document.createElement('canvas').getContext('2d')!;
		const type = getComputedStyle(row);
		pen.font = `${type.fontSize} ${type.fontFamily}`;
		const ring = getComputedStyle(el, '::after');
		const box = getComputedStyle(el, '::before');
		return {
			ring: ring.outlineStyle === 'solid' ? parseFloat(ring.outlineWidth) + parseFloat(ring.outlineOffset) - parseFloat(ring.bottom) : null,
			box: box.content === 'none' ? null : -parseFloat(box.bottom),
			ink: baseline - pen.measureText(row.textContent!).actualBoundingBoxAscent - foot,
		};
	});
	expect(m.ring, 'the tapped word has its ring').not.toBeNull();
	expect(m.ring!).toBeLessThanOrEqual(m.ink + 0.5);
	if (m.box !== null) expect(m.box).toBeLessThanOrEqual(m.ink);
}
