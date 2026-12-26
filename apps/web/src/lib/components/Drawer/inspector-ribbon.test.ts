/** The word card's ribbon: what may be dragged, what a drag leaves, and what each letter shows (`inspector-ribbon.ts`). */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from '$lib/pipeline';
import { loadShippedDictionary } from '$lib/shipped-dictionary.support';
import type { WordStackData } from '$lib/types';
import { blurbText, boundariesAfterDrag, dragsOf, effectiveSyllablesOf, headerIpaOf, ribbonEntriesOf, showsYoSigil, syllableGroupsOf, type RibbonReading } from './inspector-ribbon';

beforeAll(() => {
	loadShippedDictionary();
});

const plain: RibbonReading = {
	notationPrefs: { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false },
	reconstituted: false,
	syllableOverride: null,
	openSyllabification: false,
	showStress: false,
};
const wordOf = (text: string): WordStackData => processText(text, { language: 'en' })[0].words[0];
const ribbon = (word: WordStackData, reading: Partial<RibbonReading> = {}) => {
	const r = { ...plain, ...reading };
	const entries = ribbonEntriesOf(word, r);
	const groups = syllableGroupsOf(word, entries);
	return { entries, groups, drags: dragsOf(groups), syllables: effectiveSyllablesOf(word, r) };
};
const divided = (word: WordStackData, reading: Partial<RibbonReading> = {}) => ribbon(word, reading).groups.map((g) => g.entries.map((e) => e.char).join('')).join('-');
const movable = (word: WordStackData, reading: Partial<RibbonReading> = {}) => {
	const { entries, drags } = ribbon(word, reading);
	return [...drags].sort(([a], [b]) => a - b).map(([i, d]) => `${d.canDragLeft ? '<' : ''}${entries[i].char}${d.canDragRight ? '>' : ''}`).join(' ');
};

describe('which letters may cross', () => {
	it('a consonant at the edge of its syllable, and never a vowel, with the stress marks shown or not', () => {
		expect(divided(wordOf('радость'))).toBe('ра-дость');
		expect(movable(wordOf('радость'))).toBe('<д');
		expect(divided(wordOf('радость'), { showStress: true })).toBe('ра\u0301-дость');
		expect(movable(wordOf('радость'), { showStress: true })).toBe('<д');
	});
	it('no vowel in any of these words, whatever is shown', () => {
		for (const text of ['бокалы', 'мгновенье', 'соловьи', 'смеяться', 'подъезд', 'моя', 'ещё', 'поэт', 'ванна']) {
			const word = wordOf(text);
			for (const showStress of [false, true]) expect(movable(word, { showStress }), text).not.toMatch(/[аеёиоуыэюя]/i);
		}
	});
	it('a sign goes with the consonant it leans on', () => {
		const { entries, drags } = ribbon(wordOf('подъезд'));
		const sign = entries.find((e) => e.char === 'ъ')!;
		expect(drags.get(sign.index)?.dragUnitIndices.map((i) => entries[i].char).sort()).toEqual(['д', 'ъ']);
	});
});

describe('what a drag leaves', () => {
	const drag = (word: WordStackData, letter: string, direction: 'left' | 'right') => {
		const { entries, drags, syllables } = ribbon(word);
		const at = entries.find((e) => e.char === letter)!;
		return boundariesAfterDrag(syllables, at, direction, drags.get(at.index)!);
	};
	it('the letter in the syllable beside it, and every syllable with its one vowel', () => {
		const word = wordOf('радость');
		const boundaries = drag(word, 'д', 'left')!;
		expect(divided(word, { syllableOverride: { boundaries } })).toBe('рад-ость');
	});
	it('nothing where there is no syllable on that side', () => {
		expect(drag(wordOf('радость'), 'д', 'left')).not.toBeNull();
		const { entries, syllables } = ribbon(wordOf('радость'));
		expect(boundariesAfterDrag(syllables, entries[0], 'left', { canDragLeft: true, canDragRight: false, dragUnitIndices: [0] })).toBeNull();
	});
});

describe('what the card shows', () => {
	it('names each syllable by its distance from the stress', () => {
		expect(ribbon(wordOf('хорошо')).groups.map((g) => g.positionKey)).toEqual(['ribbon.remotePre', 'ribbon.immediatePre', 'ribbon.stressed']);
	});
	it('the heading and the letters give the same sounds', () => {
		for (const text of ['радость', 'хорошо', 'мгновенье', 'солнце']) {
			const word = wordOf(text);
			const letters = ribbon(word).entries.map((e) => e.ipa).join('');
			expect(letters, text).toBe(headerIpaOf(word, plain).replace(/[\sˈ]/g, ''));
		}
	});
	it('an arrow points to the word a clitic leans on, and it takes no accent', () => {
		const [k] = processText('к нему', { language: 'en' })[0].words;
		expect(ribbon(k, { showStress: true }).entries.map((e) => e.char)).toEqual(['к', '→']);
	});
	it('the ё mark stands by е, and by a switched letter, and by no other', () => {
		const word = wordOf('небо');
		expect(ribbon(word).entries.map((e) => showsYoSigil(word, e, false))).toEqual([false, true, false, false]);
		expect(showsYoSigil(word, ribbon(word).entries[0], true)).toBe(true);
	});
	it('keeps a sound or a letter named in a note on one line', () => {
		const entry = { char: 'щ', blurbData: { blurb: { en: 'The letter ⟨щ⟩ sounds like [ʃʲʃʲ].' } } } as never;
		expect(blurbText(entry, 'fr', { ...plain.notationPrefs, shcha: true })).toBe('The letter <span style="white-space:nowrap">⟨щ⟩</span> sounds like <span style="white-space:nowrap">[ʃʲː]</span>.');
	});
});
