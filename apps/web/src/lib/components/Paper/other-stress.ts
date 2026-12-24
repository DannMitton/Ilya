/**
 * DESIGN STUDY, NOT SHIPPED (item 11 for 2027b, 2026-12-24): a mark for a word that can be stressed on another syllable.
 * Off unless the address carries `?altmark=` with one of the four designs, so the app draws as before without it.
 */
import type { WordStackData } from '$lib/types';
import { isCliticWord } from './verify-words';

export const OTHER_STRESS_DESIGNS = ['dots', 'dot', 'chevron', 'two'] as const;
export type OtherStressDesign = (typeof OTHER_STRESS_DESIGNS)[number];

export function otherStressDesign(): OtherStressDesign | null {
	if (typeof location === 'undefined') return null;
	const asked = new URLSearchParams(location.search).get('altmark') as OtherStressDesign;
	return OTHER_STRESS_DESIGNS.includes(asked) ? asked : null;
}

/** Function words: the other stress is a rare form nobody sings (она́ beside о́на, моя́ beside мо́я from «мыть»). */
const FUNCTION_WORDS = new Set(['pron', 'det', 'prep', 'conj', 'part', 'num']);

/**
 * The other syllables this word can be stressed on, or none. None too where the singer has already chosen, and where
 * the words around it settled the reading (`context-reading.ts`), which leaves the stress off the dictionary's first.
 */
export function otherStresses(word: WordStackData): number[] {
	const entries = word.allDictEntries ?? [];
	if (entries.length < 2 || word.latin || isCliticWord(word) || word.stressSource?.startsWith('user-')) return [];
	const now = entries.find((e) => e.s === word.stressIndex);
	if (!now || entries[0].s !== word.stressIndex || FUNCTION_WORDS.has(now.p ?? '')) return [];
	return [...new Set(entries.map((e) => e.s).filter((s): s is number => typeof s === 'number' && s >= 0 && s !== word.stressIndex))];
}
