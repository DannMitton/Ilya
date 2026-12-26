/**
 * look-alikes.ts: letters of another alphabet standing in for Russian ones (Dann, 2026-12-25: "Ilya should recognize substituted letterforms
 * and recode their ASCII identity ... from Latin into proper Cyrillic"). Scans and old web pages have them: the "a" of «там» can be Latin.
 *
 * AND THE STRESS MARKS OF OTHER HOUSES (Dann, the same day: "This shouldn't obscure a text when we know what it is"). Sources for those who
 * learn Russian mark the stress in many ways: за̀мок, за´мок, за'мок, зáмок with a Latin á, замОк. Each becomes the one mark that Ilya reads,
 * an acute on the vowel, which then sets the stress (`printedStress`, `settled-stress.ts`). «й» and «ё» are letters and stay.
 */

/** Drawn alike in print. Latin first, then Greek. */
const FROM = 'aceikopxyABCEHIKMOPTXY' + 'οαρΑΒΕΗΙΚΜΟΡΤΧΥ';
const TO = 'асеікорхуАВСЕНІКМОРТХУ' + 'оарАВЕНІКМОРТХУ';
const TWIN = new Map([...FROM].map((letter, i) => [letter, TO[i]]));
/** One letter with its accent in it: «á» is «а» and a stress mark, and «ë» is the letter «ё». */
const twinOf = (letter: string): string | null => {
	if (letter === 'ë') return 'ё';
	if (letter === 'Ë') return 'Ё';
	const [base, ...marks] = letter.normalize('NFD');
	const twin = TWIN.get(base);
	return twin !== undefined && marks.every((m) => m === '\u0301' || m === '\u0300') ? twin + marks.join('') : null;
};

const CYRILLIC = /\p{Script=Cyrillic}/u;
const FOREIGN = /[\p{Script=Latin}\p{Script=Greek}]/gu;
const count = (text: string, letters: RegExp): number => text.match(letters)?.length ?? 0;

/** One-letter Russian words whose twins are Latin letters: «а», «в», «и» has none, «к», «о», «с», «у». */
const ALONE = /^[aáAÁBcCkKoóOÓyY]$/;

function mendLetters(word: string): string {
	const cyrillic = count(word, /\p{Script=Cyrillic}/gu);
	const foreign = count(word, FOREIGN);
	if (cyrillic === 0 || foreign === 0) return word;
	const out = word.replace(FOREIGN, (letter) => twinOf(letter) ?? letter);
	// A Latin word with one Cyrillic letter in it («Мoskva») is no Russian word: it stays as it came.
	return count(out, FOREIGN) === 0 || cyrillic > foreign ? out : word;
}

const ACUTE = '\u0301';
const VOWEL = 'аеиоуыэюяіѣѵАЕИОУЫЭЮЯІѢѴ';
const AFTER_VOWEL = new RegExp(`(?<=[${VOWEL}])(?:[\u00B4\u0060\u2032\u02B9\u02CA\u02CB]|['\u2019](?=[а-яѣі]))`, 'gu');
const BEFORE_SYLLABLE = new RegExp(`\u02C8([^${VOWEL}\\s]*[${VOWEL}])`, 'gu');
/** One capital vowel past the first letter, in a word of small letters that has another vowel: «замОк», «ЗамОк». Two capitals that open a word are no
 *  mark: a scan reads the large first letters of a verse so, «ЛЮбовь» and «ДУши». */
const RAISED = /^([\p{P}]*(?!\p{Lu}{2})\p{Script=Cyrillic}[а-яёѣі]*)([АЕИОУЫЭЮЯІѢ])([а-яёѣі]*[\p{P}]*)$/u;

function mendMarks(word: string): string {
	let out = word
		.replace(/\u0450/g, 'е\u0300')
		.replace(/\u0400/g, 'Е\u0300')
		.replace(/\u045D/g, 'и\u0300')
		.replace(/\u040D/g, 'И\u0300')
		.replace(/[\u0341\u030D]/g, ACUTE)
		.replace(AFTER_VOWEL, ACUTE)
		.replace(BEFORE_SYLLABLE, `$1${ACUTE}`);
	// Beside an acute, a grave is a long word's second stress («во̀доснабже́ние»): the first is the one sung as the word's.
	out = out.replace(/\u0300/g, out.includes(ACUTE) ? '' : ACUTE);
	const raised = RAISED.exec(out);
	if (raised && !out.includes(ACUTE) && new RegExp(`[${VOWEL}ё]`, 'iu').test(raised[1] + raised[3])) out = raised[1] + raised[2].toLowerCase() + ACUTE + raised[3];
	return out;
}

/** A word as its Russian letters, with its stress marked by an acute where any mark sets one. A word with no Cyrillic is not touched. */
export const mendWord = (word: string): string => (CYRILLIC.test(word) ? mendMarks(word.replace(/[\p{L}\p{M}]+/gu, mendLetters)) : word);

function mendLine(line: string): string {
	if (!CYRILLIC.test(line)) return line;
	const mended = line.replace(/\S+/g, mendWord);
	// A word of one letter has no Russian letter of its own to tell by. Its line tells: no other foreign word stands in it.
	const strangers = (mended.match(/[\p{L}\p{M}]+/gu) ?? []).filter((w) => !CYRILLIC.test(w));
	if (strangers.length === 0 || !strangers.every((w) => ALONE.test(w))) return mended;
	return mended.replace(/(?<![\p{L}\p{M}\d.])[\p{L}\p{M}]+(?![\p{L}\p{M}\d])/gu, (w) => (ALONE.test(w) ? twinOf(w)! : w));
}

/** The text with every look-alike in a Russian word made the Russian letter, and every stress mark an acute. A line with no Cyrillic in it is not touched. */
export const mendLookAlikes = (text: string): string => text.split('\n').map(mendLine).join('\n');
