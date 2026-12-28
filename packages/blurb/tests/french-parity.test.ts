/**
 * Bilingual parity for the word explanations. Every template in
 * data/blurb-composer.json carries French, with the same placeholders and the
 * same citation as its English. Before 2026-09-26, 209 of 210 carried
 * `"fr": null` and the composer fell back to English without failing anything;
 * this test makes a missing French a failure instead.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { composeBlurb, setBlurbData } from '../src/index';

const DATA = fileURLToPath(new URL('../../../data/blurb-composer.json', import.meta.url));
const data = JSON.parse(readFileSync(DATA, 'utf8'));

type Pair = { en: { template: string; citation?: string }; fr: { template: string; citation?: string } | null };

function pairs(o: unknown, path = ''): [string, Pair][] {
	if (!o || typeof o !== 'object') return [];
	const rec = o as Record<string, unknown>;
	if ('en' in rec && 'fr' in rec) return [[path, rec as unknown as Pair]];
	return Object.entries(rec).flatMap(([k, v]) => pairs(v, `${path}/${k}`));
}

/**
 * Pairs whose two languages have a different number of sentences on purpose, each read side by side. An entry that matches no difference
 * fails, so the list cannot go stale. Before adding one, check that neither language says less.
 */
const SPLIT = 'the French makes two sentences where the English has a semicolon; both say the same things (read 2026-12-24)';
const NOT_ROUNDED = 'the French names « porte », a rounded vowel, so it says « sans jamais arrondir les lèvres », and the lips, jaw, tongue, and throat take a sentence of their own (RULED by Dann 2026-12-28 06:49 UTC)';
const SENTENCES_DIFFER: Record<string, string> = {
	'/identities/ж': SPLIT, '/identities/ц': SPLIT, '/identities/ч': SPLIT, '/identities/ш': SPLIT, '/identities/щ': SPLIT,
	'/implications/remote:а': NOT_ROUNDED,
	'/implications/remote:о': NOT_ROUNDED,
	'/implications/remote:я': NOT_ROUNDED,
	'/implications/remote:е': NOT_ROUNDED,
	'/implications/remote:э': NOT_ROUNDED,
	'/implications/post-stress-immediate:о': NOT_ROUNDED,
	'/implications/post-stress-immediate:я': NOT_ROUNDED,
	'/implications/post-stress-immediate:е': NOT_ROUNDED,
	'/implications/post-stress-immediate:э': NOT_ROUNDED,
};

/** How many sentences a template has. What stands inside brackets or guillemets, and the points of "p." and "e.g.", end none. */
function sentences(template: string): number {
	const plain = template.replace(/⟨[^⟩]*⟩|\[[^\]]*\]|\{\w+\}|«[^»]*»/g, 'X').replace(/\b(p|pp|cf|ex|e\.g|i\.e|etc|vs)\./g, 'X');
	return plain.split(/[.!?…]+(?=\s|$)/).filter((x) => x.trim()).length;
}

const PLACEHOLDER = /\{\w+\}/g;
const all = pairs(data).filter(([path]) => path !== '/citation_style');

describe('the word explanations in French', () => {
	it('reads all 197 templates', () => {
		// Row 175: 209, less the 30 retired soft:* and hard:* processes, plus 18 ratified comments (the sixteen,
		// look-alike-root, and lexical-exception) = 197 in step 3; step 4 deletes the 16 unreached implications
		// (soft:* and hard:л) = 181. Row 157 adds 12: retained-voicing for б, в, г, д, ж, з, a process and an implication each.
		// Step 10 adds 1: lexical-gk:г, a process (the г of мягк-, лёгк-, легк- is [x]).
		// Rhyme lane 49, step 4 adds 2: velar-adjectival:и and velar-adjectival-rhyme:и, a process each.
		// The notes for Grayson's common exceptions (p. 288: ангел's н, ага's г, сейчас's с, е, and й, танцевать's е)
		// and the чн and чт notes moved out of composer.ts (pp. 239, 240), a process each. Lane 157 part 3 adds 9: a doubled letter read as
		// one consonant (geminate-single: русский's сс moved out of composer.ts, p. 233; рр, вв, бб, кк, лл, мм, пп, фф, pp. 228-231).
		// Part 5 adds 3: Appendix F's loanwords (p. 344): loanword-hard, loanword (the vowel), geminate-single:loanword.
		// Cross-word-hard:и, a process and an implication (Grayson pp. 38, 102-103, 131, 254-255).
		// Word-final, a process (the word boundary stops softening, Grayson p. 206, boundary 5).
		// Lane 166 adds 1 (hard-set-vowel, a process) and removes 2 (the pretonic:а and post-stress-immediate:а implications).
		// Then 5 more: hard-sign and hard-sign-prefix (the ⟨ъ⟩ cell), and stressed-interpalatal for а, я, and и.
		// Lane 169 adds 9 processes and removes 1 (Grayson rulings, 2026-12-18): regressive-full-cluster, blocked-labial, and blocked-velar
		// replace blocked-class; cross-word-preposition, cha-reduced, reflexive, reflexive-sa, aya-suffix, silent-j-after-i.
		// Then 7 more (desk find, 2026-12-18): cluster:тс, тьс, дс, дьс and soft-sign-ts (the reflexive [tːs], pp. 198, 237-238, 284),
		// and the implications voicing-soft-regressive and voicing-soft-sign (сделать, сделка p. 220).
		// Lane 169, desk find 2 (2026-12-18): 30 more. cluster:сч зч жч стч здч ссч сш зш сж зж тш дш чш дж тж тц дц (+ тц:soft, дц:soft),
		// unstressed:а о е я э (stress unknown), geminate-single:нн тт, cross-word-voicing, j-ii-suffix, loanword-hard-print, clitic:ль.
		// Desk find 3: + geminate-single:сс-root (класс, ссора, pp. 232-233) and cross-word-voicing-chain (гость бы, p. 252).
		expect(all.length).toBe(279); // less the pretonic:о implication (Dann, 2026-12-26 20:07 UTC); + loanword-113, loanword-235 (the ruled loanword note with its own page: Чарльстон p. 113, пиццикато p. 235); + cross-word-dental, cross-word-dental-voicing (p. 238)
		// // + blocked-labial-l, blocked-labial-other (the case at hand named first, 2026-12-18)
		// // + cross-word-preposition-voicing (из села), merged-dz (Лао Цзы), reflexive-remote (вьющийся)
	});

	it('gives every template a French version', () => {
		expect(all.filter(([, p]) => !p.fr?.template).map(([path]) => path)).toEqual([]);
	});

	it('keeps the English placeholders and citation in the French', () => {
		const wrong = all.filter(([, p]) => {
			const en = new Set(p.en.template.match(PLACEHOLDER) ?? []);
			const fr = new Set(p.fr?.template.match(PLACEHOLDER) ?? []);
			return en.size !== fr.size || [...en].some((x) => !fr.has(x)) || p.fr?.citation !== p.en.citation;
		});
		expect(wrong.map(([path]) => path)).toEqual([]);
	});

	// Dann, 2026-11-25 18:04 (QUEUE row 216): one language had quietly said less than the other, and placeholders and citations matched.
	it('says as much in one language as in the other, by its count of sentences', () => {
		const differ = all.filter(([, p]) => sentences(p.en.template) !== sentences(p.fr?.template ?? '')).map(([path]) => path);
		expect(differ.sort()).toEqual(Object.keys(SENTENCES_DIFFER).sort());
	});

	it('uses no em dash, per the house style', () => {
		expect(all.filter(([, p]) => p.fr?.template.includes('—')).map(([path]) => path)).toEqual([]);
	});

	it('composes a French explanation that differs from the English', () => {
		setBlurbData(data);
		const out = composeBlurb({ char: 'д', ipa: 'd', features: { type: 'consonant' } } as never);
		expect(out?.blurb.fr).toContain('la lettre ⟨д⟩');
		expect(out?.blurb.fr).not.toEqual(out?.blurb.en);
	});
});
