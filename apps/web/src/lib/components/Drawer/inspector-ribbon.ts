/**
 * What the word card's ribbon shows and what a drag on it does: the letters with their sounds, the syllables they stand in, which
 * letters may cross to the syllable beside them, and the division a drag leaves. Worked out from the word alone, so a test can ask
 * (`InspectorPanel.svelte` draws it and hears the hand).
 */
import type { DisplayLogEntry } from '@ilya/blurb';
import { isModernVowelLetter } from '@ilya/dictionary';
import { applyNotationPreferences, type NotationPreferences } from '@ilya/phonology';
import { geminateOnset, letterIpas, lettersOf, ribbonCells } from '$lib/geminate-letters';
import type { Language } from '$lib/i18n';
import { applySyllableOverride, buildCharToSyllableMap, computeBoundaries, openSyllabify, rebuildIpaFromSyllables } from '$lib/syllable-utils';
import type { SyllableOverride, WordStackData } from '$lib/types';

/** How the word card reads the word: every setting that changes what the ribbon shows. */
export interface RibbonReading {
	notationPrefs: NotationPreferences;
	/** The reconstituted reading is the one in force for this word. */
	reconstituted: boolean;
	/** The singer's own division of this word, or null. */
	syllableOverride: SyllableOverride | null;
	openSyllabification: boolean;
	showStress: boolean;
}

export interface RibbonEntry {
	type: 'character' | 'clitic-arrow';
	entry?: DisplayLogEntry;
	/** The letter as shown: a stressed vowel carries its accent here, and `entry.char` is the bare letter. */
	char: string;
	ipa: string;
	index: number;
	/** The letter's place in `cleanWord`; -1 for a clitic's arrow. */
	displayLogIndex: number;
	syllableIndex: number;
}

export interface SyllableGroup {
	syllableIndex: number;
	/** The heading over the syllable, by its distance from the stress (Grayson's positions); null where the stress is not known. */
	positionKey: string | null;
	entries: RibbonEntry[];
}

export interface DragInfo {
	canDragLeft: boolean;
	canDragRight: boolean;
	/** Every ribbon index that moves together: the consonant and the sign that leans on it. */
	dragUnitIndices: number[];
	leftTargetGroup?: number;
	rightTargetGroup?: number;
}

/** The reconstituted sound of each log entry that has one of its own, by the entry's index. */
function reconstitutedIpas(word: WordStackData): Map<number, string> {
	const own = new Map<number, string>();
	if (!word.ipaContent || !word.ipaOwnReconstituted) return own;
	const strip = (s: string) => s.replace(/[\sˈ]/g, '');
	const restored = strip(word.ipaOwnReconstituted);
	if (strip(word.ipaContent).length !== restored.length) return own;
	let at = 0;
	word.displayLog.forEach(({ ipa = '' }, i) => {
		const sound = restored.slice(at, at + ipa.length);
		if (sound !== ipa) own.set(i, sound);
		at += ipa.length;
	});
	return own;
}

/** The syllables in force: the singer's own division, else the open one where that setting is on, else the engine's with a long consonant kept whole. */
export function effectiveSyllablesOf(word: WordStackData, reading: RibbonReading): WordStackData['syllables'] {
	if (!word.syllables || word.syllables.length <= 1) return word.syllables;
	return resliced(word, reading) ?? word.syllables;
}

function resliced(word: WordStackData, { syllableOverride, openSyllabification }: RibbonReading) {
	if (syllableOverride) return applySyllableOverride(word.syllables, letterIpas(word), syllableOverride);
	return openSyllabification ? openSyllabify(word.syllables, word.typedBreaks) : geminateOnset(word.syllables, lettersOf(word), word.typedBreaks);
}

/** The word's own IPA at the head of the card, before any clitic is joined to it. */
export function headerIpaOf(word: WordStackData, reading: RibbonReading): string {
	const restored = reading.reconstituted ? word.ipaOwnReconstituted : undefined;
	const syllables = !restored && word.syllables?.length > 0 ? resliced(word, reading) : null;
	const ipa = syllables ? rebuildIpaFromSyllables(syllables) : (restored || word.ipaContent);
	return ipa ? applyNotationPreferences(ipa, reading.notationPrefs, true) : '';
}

const cliticArrow = (char: string, index: number): RibbonEntry => ({ type: 'clitic-arrow', char, ipa: '', index, displayLogIndex: -1, syllableIndex: -1 });

/**
 * One entry a letter, each half of a long consonant on its own letter, shown as the geminate setting writes it; and an arrow toward
 * the word that a clitic leans on.
 */
export function ribbonEntriesOf(word: WordStackData, reading: RibbonReading): RibbonEntry[] {
	const { notationPrefs, reconstituted, showStress } = reading;
	const syllables = effectiveSyllablesOf(word, reading);
	const moved = syllables === word.syllables || !word.syllables || word.syllables.length <= 1 ? null : buildCharToSyllableMap(syllables);
	const restored = reconstituted ? reconstitutedIpas(word) : null;
	// A clitic has no stress of its own, an inferred stress is not certain, and ё is stressed by nature: none of them takes an accent.
	const accents = showStress && !word.isProclitic && !word.isEnclitic && word.stressSource !== 'inferred';
	const entries: RibbonEntry[] = word.isEnclitic ? [cliticArrow('←', 0)] : [];
	for (const { entry, logIndex, charIndex, ipa } of ribbonCells(word, notationPrefs.geminate ? 'mark' : 'doubled', syllables)) {
		const { type, position } = entry.features ?? {};
		const accented = accents && type === 'vowel' && position === 'stressed' && entry.char !== 'ё' && entry.char !== 'Ё';
		entries.push({
			type: 'character',
			entry,
			char: accented ? `${entry.char}\u0301` : entry.char,
			ipa: applyNotationPreferences(restored?.get(logIndex) ?? ipa, notationPrefs),
			index: entries.length,
			displayLogIndex: charIndex,
			syllableIndex: moved?.get(charIndex) ?? entry.syllableIndex ?? 0,
		});
	}
	if (word.isProclitic) entries.push(cliticArrow('→', entries.length));
	return entries;
}

function positionKeyOf(syllable: number, stress: number): string | null {
	if (stress < 0) return null;
	if (syllable === stress) return 'ribbon.stressed';
	if (syllable === stress - 1) return 'ribbon.immediatePre';
	if (syllable < stress) return 'ribbon.remotePre';
	return syllable === stress + 1 ? 'ribbon.immediatePost' : 'ribbon.remotePost';
}

/** The letters gathered into the syllables they stand in. */
export function syllableGroupsOf(word: WordStackData, entries: readonly RibbonEntry[]): SyllableGroup[] {
	const groups: SyllableGroup[] = [];
	for (const re of entries) {
		if (re.type !== 'character') continue;
		const { syllableIndex } = re;
		if (groups.at(-1)?.syllableIndex !== syllableIndex) {
			groups.push({ syllableIndex, positionKey: positionKeyOf(syllableIndex, word.governingStress?.[syllableIndex] ?? word.stressIndex), entries: [] });
		}
		groups.at(-1)!.entries.push(re);
	}
	return groups;
}

/** The bare letter: never `char`, whose accent would make a stressed vowel read as no vowel. */
const letterOf = (re: RibbonEntry): string => re.entry?.char ?? re.char;
const isSign = (re: RibbonEntry): boolean => /^[ьъ]$/i.test(letterOf(re));
const isVowel = (re: RibbonEntry): boolean => isModernVowelLetter(letterOf(re));

/**
 * Which letters may cross to the syllable beside theirs: a consonant at the edge of its syllable, and the sign that leans on it. NEVER
 * A VOWEL, because a syllable has one and only one.
 */
export function dragsOf(groups: readonly SyllableGroup[]): Map<number, DragInfo> {
	const drags = new Map<number, DragInfo>();
	const allow = (unit: readonly RibbonEntry[], way: Partial<DragInfo>) => {
		const indices = unit.map((re) => re.index);
		for (const index of indices) {
			const had = drags.get(index) ?? { canDragLeft: false, canDragRight: false, dragUnitIndices: [] };
			drags.set(index, { ...had, ...way, dragUnitIndices: [...new Set([...had.dragUnitIndices, ...indices])] });
		}
	};
	groups.forEach(({ entries }, g) => {
		const [first, second] = entries;
		const last = entries.length - 1;
		if (g < groups.length - 1 && !isVowel(entries[last])) {
			if (!isSign(entries[last])) allow([entries[last]], { canDragRight: true, rightTargetGroup: g + 1 });
			else if (last > 0) allow([entries[last - 1], entries[last]], { canDragRight: true, rightTargetGroup: g + 1 });
			else return; // a sign alone in its syllable leans on nothing here
		}
		if (g > 0 && !isVowel(first) && !isSign(first)) allow(second && isSign(second) ? [first, second] : [first], { canDragLeft: true, leftTargetGroup: g - 1 });
	});
	return drags;
}

/** The word's division after a letter crosses to the syllable beside it, or null where that would leave no division. */
export function boundariesAfterDrag(syllables: WordStackData['syllables'], dragged: RibbonEntry, direction: 'left' | 'right', { dragUnitIndices }: DragInfo): number[] | null {
	if (dragged.type !== 'character') return null;
	const boundaries = [...computeBoundaries(syllables)];
	const edge = direction === 'right' ? dragged.syllableIndex : dragged.syllableIndex - 1;
	if (edge < 0 || edge >= boundaries.length) return null;
	boundaries[edge] += direction === 'right' ? -dragUnitIndices.length : dragUnitIndices.length;
	return boundaries.every((b, i) => b >= 0 && (i === 0 || b > boundaries[i - 1])) ? boundaries : null;
}

/**
 * Whether the ё mark stands by this letter: on every е, which may be a ё the print left without its dots; on a letter the singer has
 * switched (`toggled`), to switch it back; and on a ё read from its context (`vse-yo.ts`, `context-reading.ts`), whose е spelling is a
 * word too. A ё that the dictionary confirms has none.
 */
export function showsYoSigil(word: WordStackData, re: RibbonEntry, toggled: boolean): boolean {
	if (re.type !== 'character') return false;
	if (toggled) return true;
	if (word.yoSource === 'yo-restored' && /^(всё|моём|нём|чём)$/i.test(word.cleanWord)) return isYo(re);
	return /^е$/i.test(letterOf(re));
}

export const isYo = (re: RibbonEntry): boolean => /^ё$/i.test(letterOf(re));

const wordingOf = (entry: DisplayLogEntry, language: Language): string => {
	const blurb = entry.blurbData?.blurb;
	return !blurb ? '' : typeof blurb === 'string' ? blurb : (blurb[language] ?? blurb.en ?? '');
};

export function hasBlurb(entry: DisplayLogEntry): boolean {
	const blurb = entry.blurbData?.blurb;
	return typeof blurb === 'string' ? blurb !== '' : !!(blurb?.en || blurb?.fr);
}

/** The note under a letter, as HTML: its sounds written as the settings ask, and no sound or letter broken across two lines. */
export function blurbText(entry: DisplayLogEntry, language: Language, prefs: NotationPreferences): string {
	return [/\/[^/]+\//g, /\[[^\]]+\]/g, /⟨[^⟩]+⟩/g].reduce(
		(text, part) => text.replace(part, (m) => `<span style="white-space:nowrap">${m}</span>`),
		applyNotationPreferences(wordingOf(entry, language), prefs),
	);
}
