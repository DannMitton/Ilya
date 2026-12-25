/**
 * THE POEM PICTURE'S OWN READING: which model's words it keeps.
 *
 * Dann ruled 2026-11-22 20:03 that the photographed-poem path moves to the model the score's underlay is read with
 * (`docs/memory/OPEN.md`, after-release list item 20): the stock Russian model holds none of ѣ, ѳ, ѵ, so the letters that read
 * correctly under the notes failed in the poem.
 *
 * The ruling asked for a measure of whether that model reads a modern poem as well as the stock one. It does not
 * (2026-12-24, clean renderings in five typefaces): on 730 words of modern poems it got 27 wrong and the stock
 * model 1, mostly ё read as е and в read as б in italics; on 385 words in the old spelling it got 17 wrong and the stock model 70.
 * So every picture is read with the pre-1918 model, and a page that reading shows to be in the modern spelling is read once more with the
 * stock model (DESK DEFAULT). One reader is alive at a time: `recognize` ends each before the next starts.
 *
 * Pure, but for what it is handed.
 */
import { isOldSpelling, passesRussianGuard } from './ocr-guard';

/** The two models a poem picture may be read with. */
export type PoemModel = 'pre1918' | 'modern';

/**
 * The words of a poem picture. `knownWord` is asked for only once there are words to judge, because the dictionary may
 * still be loading. The modern reading replaces the first unless the first alone passes as Russian. A model that cannot be had
 * (offline, on a phone that has not used it) leaves the other's reading; it rejects where neither gives words that pass.
 */
export async function readPoemPicture(
	recognize: (model: PoemModel) => Promise<string>,
	knownWord: () => Promise<(token: string) => boolean>
): Promise<string> {
	const first = await recognize('pre1918').catch(() => '');
	if (first.trim() === '') return recognize('modern');
	const isKnown = await knownWord();
	if (isOldSpelling(first, isKnown)) return first;
	const second = await recognize('modern').catch((err: unknown) => {
		if (passesRussianGuard(first, isKnown)) return first;
		throw err;
	});
	return passesRussianGuard(first, isKnown) && !passesRussianGuard(second, isKnown) ? first : second;
}
