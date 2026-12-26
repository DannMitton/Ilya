/**
 * Ilya judges its own reading of a picture's letters before it becomes a poem, and refuses one that is mostly not Russian words (Dann 2026-09-17). Before
 * this, a tilted photograph read as «ОАК ИИ ае ОЕ» filled the input and named a song.
 *
 * It measures the share of the reading's words that `isKnownWord` does not know. A word is a run of at least `MIN_TOKEN_LENGTH` Cyrillic letters: a
 * shorter one counts for nothing, since many single letters are words (о, и, а, к), and garble is full of them.
 *
 * It refuses when more than half are unknown. Exactly half is not "mostly", and passes.
 *
 * `ScoreUploader.svelte` makes `isKnownWord` from `joinIsWord`, which looks a word up as the pipeline does and knows an old spelling by its modern one.
 */
import { isDictionaryReady, type DictionaryLoad } from '$lib/dictionary-ready';

/** Below this length, a Cyrillic run is not counted as a word token in
 *  either direction. See the file header for why. */
const MIN_TOKEN_LENGTH = 3;

/** A reading is refused only past a strict majority unknown -- Dann's own
 *  "mostly," not a tie. */
const MAX_UNKNOWN_SHARE = 0.5;

/** Every maximal run of Cyrillic letters in the text, the four letters that
 *  the 1918 reform abolished among them (ѣ, і, ѳ, ѵ: without them «видѣнье»
 *  was two scraps, and a correctly read old poem was refused), at least
 *  `MIN_TOKEN_LENGTH` long. Anything else in the text -- punctuation,
 *  digits, Latin noise, a lone letter or pair -- is not a word token at all
 *  for this guard's purposes. */
function wordTokens(text: string): string[] {
	const matches = text.normalize('NFC').match(/[а-яёА-ЯЁіІѣѢѳѲѵѴ]+/g) ?? [];
	return matches.filter((token) => token.length >= MIN_TOKEN_LENGTH);
}

/**
 * The share (0..1) of `text`'s word tokens `isKnownWord` cannot find.
 * `null` where there is nothing to check -- no token reaches
 * `MIN_TOKEN_LENGTH` at all -- which `passesRussianGuard` treats as failing:
 * a reading with not even one checkable word is not evidence of Russian
 * text, it is the absence of any.
 */
export function unknownWordShare(text: string, isKnownWord: (token: string) => boolean): number | null {
	const tokens = wordTokens(text);
	if (tokens.length === 0) return null;
	const unknown = tokens.filter((token) => !isKnownWord(token.toLowerCase())).length;
	return unknown / tokens.length;
}

/**
 * Dann's ruling, 2026-09-17: does this OCR reading pass as Russian, or is it
 * "mostly not Russian words"? `false` refuses the reading; `decidePoemOrScore`
 * turns that into `unreadable`, coining nothing new.
 */
export function passesRussianGuard(text: string, isKnownWord: (token: string) => boolean): boolean {
	const share = unknownWordShare(text, isKnownWord);
	if (share === null) return false;
	return share <= MAX_UNKNOWN_SHARE;
}

/**
 * Whether a reading can be judged yet. The dictionary loads after the app, and until it has, every word looks unknown and a real poem would be refused.
 *
 * - Still loading: `'wait'`. `ScoreUploader.svelte` goes on showing the wait and asks again when the state changes.
 * - Loaded with at least one entry: `'judge'`.
 * - Failed: `'skip'`. A failed load says nothing about the page, so the reading passes.
 */
export type DictionaryGuardMode = 'wait' | 'skip' | 'judge';

export function dictionaryGuardMode(state: DictionaryLoad & { error: string | null }): DictionaryGuardMode {
	if (isDictionaryReady(state)) return 'judge';
	if (!state.isLoading && state.error !== null) return 'skip';
	return 'wait';
}

/**
 * The judge of a word for a given `mode`: the real dictionary for `'judge'`, and one that knows every word for `'skip'`.
 *
 * `'wait'` gets the second too. The caller waits before it asks, so this is a safeguard: a dictionary that has not loaded can never refuse a page.
 */
export function isKnownWordForGuard(
	mode: DictionaryGuardMode,
	isKnownWord: (token: string) => boolean
): (token: string) => boolean {
	return mode === 'judge' ? isKnownWord : () => true;
}

/** A mark of the spelling before 1918: an abolished letter, or a word that ends in ъ. */
const OLD_SPELLING = /[іѣѳѵ]|ъ$/;

/** At or past this share of its recognized words, a poem is printed in the old spelling. Measured on 66 readings (2026-12-24):
 *  modern poems gave 0, old ones 0.23 and more. */
const OLD_SPELLING_SHARE = 0.1;

/**
 * Is this photographed poem printed in the spelling before 1918? Asked of the pre-1918 model's reading, which reads both spellings
 * but drops the two dots of ё and slips on italics where the stock model does not, so a modern page is read again with the
 * stock model (`readPoemPicture`, `poem-picture.ts`). Only words that `isKnownWord` knows are counted (it must know an old spelling by
 * its modern one), so that a German column, which comes back as Cyrillic letters, decides nothing. No known word at all is not old.
 */
export function isOldSpelling(text: string, isKnownWord: (token: string) => boolean): boolean {
	const known = wordTokens(text)
		.map((token) => token.toLowerCase())
		.filter(isKnownWord);
	const old = known.filter((token) => OLD_SPELLING.test(token)).length;
	return old > 0 && old / known.length >= OLD_SPELLING_SHARE;
}
