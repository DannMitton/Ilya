/**
 * Ё READ FROM THE LINE, for a spelling that is two forms (2026-12-25, found by reading the 29 poems added that day line by line).
 *
 * Print drops the dots, so слезы is two forms of one noun: слёзы, tears (plural), and слезы́, of a tear (genitive singular). The
 * dictionary lists both, and the printed е won: «Перед тобою слезы лью» read слезы́, and «Чтоб не лить мне горьких слез» read слез,
 * "climbed down". Over the 356 poems the plural is meant in all but four places, and those four show the genitive's own signs.
 *
 * THE RULE. слезы, звезды, and щеки read as the plural, with ё, unless the line shows a genitive singular:
 *  1. a numeral two to four stands up to two words before (две слезы, «Три далекие звезды»); or
 *  2. a preposition that takes the genitive, ни, or an adjective in -ой or -ей stands just before (без слезы, одной слезы); or
 *  3. не follows («Слезы не знал я никогда»); or
 *  4. a word it belongs to stands beside it («звезды сиянье», свет звезды, капля слезы).
 * слез reads слёз, of tears, unless a masculine subject climbs down (он слез с коня). ружье reads ружьё unless a preposition or its
 * adjective makes it "in the gun" (в ружье). поешь reads поёшь, you sing, not "eat up": Dann's rule of 2026-12-22 gives a shared
 * spelling its poetic meaning. A word alone, with no line to read, keeps its print, except поешь.
 *
 * The word then reads as a restored ё, with the same mark, and the ⟨ё⟩ on the letter row switches it back.
 * WHEN IT FAILS: сестры, жены, and весны are left as printed, because there the genitive is as common («цветок весны»).
 */

interface Word {
	cleanWord: string;
	punctuation: string;
	stressSource: string;
	/** The print carries its own accent, which says which form it is: «слезы́». */
	printedAccent?: boolean;
}

const NUMERAL = /^(?:две|три|четыре|обе)$/;
const GENITIVE_BEFORE = /^(?:из|изо|у|до|от|ото|для|без|безо|около|возле|с|со|среди|вокруг|против|ни|.{2,}[оеё]й)$/;
const OWNER = /^(?:сиян[иь][ея]м?|свет|свете|светом|блеск|блеске|блеском|луч|лучи|лучом|лик|капл[яюиеь]|след|следы|цвет)$/;
const LOCATIVE_BEFORE = /^(?:в|во|о|об|обо|на|при|.{2,}[оеё]м)$/;

const plural = (yo: string) => (before: string[], after: string | undefined): string | null => {
	const [one, two] = before;
	if (NUMERAL.test(one ?? '') || NUMERAL.test(two ?? '')) return null;
	return GENITIVE_BEFORE.test(one ?? '') || OWNER.test(one ?? '') || OWNER.test(after ?? '') || after === 'не' ? null : yo;
};

/** The printed spelling, and what it reads as from the words before it (nearest first) and the word after it; null keeps the print. */
const READINGS: Readonly<Record<string, (before: string[], after: string | undefined) => string | null>> = {
	слезы: plural('слёзы'),
	звезды: plural('звёзды'),
	щеки: plural('щёки'),
	слез: ([one], after) => (/^(?:он|я|ты|кто|сам)$/.test(one ?? '') || after === 'с' || after === 'со' ? null : 'слёз'),
	ружье: ([one]) => (LOCATIVE_BEFORE.test(one ?? '') ? null : 'ружьё'),
	поешь: () => 'поёшь',
};

const letters = (w: Word | undefined) => w?.cleanWord.toLowerCase();

/** Rebuilds, in place, each word the rule reads with ё. `rebuild` is the pipeline's own builder. */
export function restoreFromLine<W extends Word>(lines: W[][], rebuild: (spelling: string, was: W) => W): void {
	for (const line of lines) {
		line.forEach((word, i) => {
			const key = letters(word)!;
			const reads = Object.hasOwn(READINGS, key) ? READINGS[key] : undefined;
			if (!reads || word.printedAccent || word.stressSource !== 'dictionary' || (line.length === 1 && key !== 'поешь')) return;
			// Punctuation ends the phrase, so a word past it says nothing.
			const before: string[] = [];
			for (let k = i - 1; k >= 0 && before.length < 2 && !line[k].punctuation; k--) before.push(letters(line[k])!);
			const yo = reads(before, word.punctuation ? undefined : letters(line[i + 1]));
			if (yo) line[i] = rebuild(yo, word);
		});
	}
}
