/**
 * WHAT THE KEYS OFFER for sung Russian. Prototype for the IPA keyboard (design thread, 2026-12-24). Not ruled, not shipped.
 *
 * `LETTER_SOUNDS` was measured, not written from memory: every sound the engine gives each letter over the poem library
 * (327 poems, 32,501 words, Shane fd5287b, 2026-12-24). Another language brings its own table and its own `EXAMPLES`; the keys do not change.
 */
export const VOWELS = ['i', 'ɨ', 'u', 'ɪ', 'e', 'o', 'ɛ', 'ʌ', 'a', 'ɑ'] as const;

/** Where each vowel sits on the chart: per cent from the left edge, and row (0 close to 4 open). */
export const CHART: Record<(typeof VOWELS)[number], [number, number]> = {
	i: [0, 0], ɨ: [50, 0], u: [100, 0], ɪ: [24, 1], e: [14, 2], o: [100, 2], ɛ: [28, 3], ʌ: [100, 3], a: [42, 4], ɑ: [100, 4],
};

export const LETTER_SOUNDS: Record<string, string[]> = {
	а: ['ɑ', 'ʌ', 'a', 'ɪ', 'i'], о: ['o', 'ɑ', 'ʌ'], у: ['u'], ы: ['ɨ'], э: ['ɛ', 'e', 'ɪ'], и: ['i', 'ɨ', 'ji'],
	е: ['ɛ', 'e', 'ɪ', 'i', 'ɨ', 'jɛ', 'je', 'jɪ', 'ji'], ё: ['o', 'jo'], ю: ['u', 'ju'], я: ['ɑ', 'a', 'ʌ', 'ɪ', 'i', 'jɑ', 'ja', 'jɪ', 'ji'],
	б: ['b', 'bʲ', 'p', 'pʲ'], в: ['v', 'vʲ', 'f', 'fʲ', ''], г: ['ɡ', 'ɡʲ', 'v', 'k', 'x', 'ɣ'], д: ['d', 'dʲ', 't', 'tʲ', ''],
	ж: ['ʒ', 'ʃ', 'ʒː', 'ʃʲʃʲ'], з: ['z', 'zʲ', 's', 'sʲ', 'ʃʲʃʲ', ''], й: ['j', ''], к: ['k', 'kʲ', 'ɡ', ''], л: ['ɫ', 'lʲ', ''], м: ['m', 'mʲ'], н: ['n', 'ɲ'],
	п: ['p', 'pʲ', 'b', 'bʲ'], р: ['r', 'rʲ', ''], с: ['s', 'sʲ', 'z', 'zʲ', 'ʃʲʃʲ', ''], т: ['t', 'tʲ', 'd', 'dʲ', ''], ф: ['f', 'fʲ'], х: ['x', 'xʲ', 'ɣ'],
	ц: ['ts', 'tʲsʲ', 'dz'], ч: ['tʃʲ', 'ʃ', 'dʒʲ', ''], ш: ['ʃ', 'ʒ', 'ʃː'], щ: ['ʃʲʃʲ'], ъ: [''], ь: [''],
};

/** Every consonant the engine writes, in hard and soft pairs, lips to the back of the mouth. '' keeps the pair's place. */
export const CONSONANT_PAIRS: [string, string][] = [
	['p', 'pʲ'], ['b', 'bʲ'], ['m', 'mʲ'], ['f', 'fʲ'], ['v', 'vʲ'], ['t', 'tʲ'], ['d', 'dʲ'], ['n', 'ɲ'], ['s', 'sʲ'], ['z', 'zʲ'],
	['ts', 'tʲsʲ'], ['ɫ', 'lʲ'], ['r', 'rʲ'], ['k', 'kʲ'], ['ɡ', 'ɡʲ'], ['x', 'xʲ'],
];
/** The consonants with no hard and soft pair. */
export const CONSONANT_SINGLES = ['ʃ', 'ʒ', 'ʃʲʃʲ', 'tʃʲ', 'dʒʲ', 'dz', 'j', 'ɣ'];

/** A word Ilya reads with this sound, and the letter that carries it: picked from the most frequent short words in the library. */
export const EXAMPLES: Record<string, [string, number]> = {
	i: ['мои', 2], ɨ: ['мечты', 4], u: ['душу', 1], ɪ: ['море', 3], e: ['песни', 1], o: ['горе', 1], ɛ: ['сердце', 1], ʌ: ['голос', 3], a: ['опять', 2], ɑ: ['она', 2],
	ji: ['её', 0], jɛ: ['ехал', 0], je: ['если', 0], jɪ: ['его', 0], jo: ['моё', 2], ju: ['мою', 2], jɑ: ['ясный', 0], ja: ['сияет', 2],
	p: ['поле', 0], pʲ: ['песни', 0], b: ['будет', 0], bʲ: ['тебя', 2], m: ['море', 0], mʲ: ['меня', 0], f: ['вчера', 0], fʲ: ['всё', 0], v: ['снова', 3], vʲ: ['ветер', 0],
	t: ['тобой', 0], tʲ: ['тебя', 0], d: ['долго', 0], dʲ: ['дни', 0], n: ['она', 1], ɲ: ['меня', 2], s: ['солнце', 0], sʲ: ['сердце', 0], z: ['знаю', 0], zʲ: ['земля', 0],
	ts: ['сердце', 4], tʲsʲ: ['цветы', 0], ɫ: ['голос', 2], lʲ: ['люблю', 0], r: ['радость', 0], rʲ: ['море', 2], k: ['когда', 0], kʲ: ['руки', 2], ɡ: ['глаза', 0], ɡʲ: ['ангел', 2],
	x: ['хочу', 0], xʲ: ['стихи', 3], ʃ: ['душа', 2], ʒ: ['живой', 0], ʃʲʃʲ: ['ещё', 1], tʃʲ: ['час', 0], j: ['тобой', 4],
};

/** X-SAMPA (Wells 1995), so a singer at a computer can type a sound. */
export const TYPED: Record<string, string> = {
	i: 'i', e: 'e', E: 'ɛ', a: 'a', A: 'ɑ', o: 'o', u: 'u', I: 'ɪ', '1': 'ɨ', V: 'ʌ',
	p: 'p', b: 'b', m: 'm', f: 'f', v: 'v', t: 't', d: 'd', n: 'n', J: 'ɲ', s: 's', z: 'z', '5': 'ɫ', l: 'lʲ', r: 'r', k: 'k', g: 'ɡ', x: 'x', G: 'ɣ', S: 'ʃ', Z: 'ʒ', j: 'j',
};

const VOWEL_CHARS = /[iyɨʉɯuɪʏʊeøɘɵɤoəɛœɜɞʌɔæɐaɶɑɒɚɝ]/;
export const isVowelSound = (s: string): boolean => VOWEL_CHARS.test(s);
export const isVowelLetter = (c: string): boolean => /^[аеёиоуыэюя]$/i.test(c);

/** Soft and hard of one consonant, where the pair exists. */
export function otherSoftness(s: string): string | null {
	for (const [h, p] of CONSONANT_PAIRS) { if (h === s) return p; if (p === s) return h; }
	return null;
}

/** Add a mark to a sound, or take it off if it is there. */
export function toggleMark(sound: string, mark: string): string {
	return sound.endsWith(mark) ? sound.slice(0, -mark.length) : sound + mark;
}
