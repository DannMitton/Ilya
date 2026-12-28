/**
 * THE MEANINGS A WORD CARD OFFERS, AND WHAT EACH ONE PRINTS.
 *
 * Brief: gloss-pass r2, 2026-12-22, section 4. The card's full gloss is a list of meanings ("month; moon"). Each one is
 * a choice: tapping it prints it under that word, cut to the page's 20 characters as the dictionary's own gloss is.
 * Parts that are no meaning ("[with accusative]", « datif de я », "Used in set phrases") stay plain text.
 *
 * Songs store nothing new. A chosen meaning is the song's own gloss edit (`gloss-edit.ts`), and it is known for the
 * dictionary's by comparing it with this list (`dictionaryGloss`), so it carries no torso.
 */
import { extractCleanGloss, isGrammatical, truncateGloss } from '@ilya/dictionary';
import type { DictionaryEntry } from '@ilya/dictionary';
import { namesALetter, pageGlossFor, resolveCardGloss, type GlossLanguage, type ResolvedFullGloss } from '$lib/gloss-resolve';

/** The parts of a word the card's list reads. */
export interface CardWord {
	cleanWord: string;
	stressIndex: number;
	gloss?: string;
	glossMachine?: boolean;
	allDictEntries?: DictionaryEntry[] | null;
}

export interface CardPart {
	text: string;
	/** What the page prints when this meaning is chosen; absent where the part is not a choice. */
	print?: string;
	/** The page prints this meaning for the reading by default. */
	opening?: boolean;
	machine?: boolean;
}

export interface CardReading {
	resolved: ResolvedFullGloss | null;
	parts: CardPart[];
}

/** Splits on the semicolons between meanings, not on one inside parentheses. Unbalanced parentheses split everywhere. */
function split(gloss: string): string[] {
	const parts = [''];
	let depth = 0;
	for (const c of gloss) {
		if (c === '(') depth++;
		else if (c === ')') depth--;
		if (c === ';' && depth <= 0) parts.push('');
		else parts[parts.length - 1] += c;
	}
	return (depth === 0 ? parts : gloss.split(';')).map((part) => part.trim()).filter(Boolean);
}

const count = (text: string, mark: RegExp) => (text.match(mark) ?? []).length;

/**
 * What the source left where it lost a link or was cut short: "flame , fire", "to be fond of )", "to ford [with",
 * « [[minou », "negative /". A bracket without its partner goes, with the note it opened.
 */
function tidy(text: string): string {
	let whole = text.replace(/\[\[|\]\]/g, '');
	if (count(whole, /\[/g) > count(whole, /\]/g)) whole = whole.replace(/\s*\[[^\]]*$/, '');
	if (count(whole, /\]/g) > count(whole, /\[/g)) whole = whole.replace(/\]$/, '');
	if (count(whole, /\(/g) > count(whole, /\)/g)) whole = whole.replace(/\s*\([^)]*(?:…|\.{3})$/, '');
	if (count(whole, /\)/g) > count(whole, /\(/g)) whole = whole.replace(/\s+\)$/, '');
	return whole.replace(/\s+([,)])/g, '$1').replace(/\s+[/=+]$/, '').trim();
}

/** A note on how the word is used, not a word to print: "Used before a full sentence…", « Préposition introduisant… ». */
const USAGE = /^(?:used (?:to|in|as|before|with|for|after|when)|optionally used|idiomatic|usually simply|expresses|indicates|denotes|usually means|original meaning|action by verb|to denote|an? \w+ particle|exprime |marque |indique |signifie |littéralement|équivalant à|ellipse de|abréviation de|itératif du |préposition |utilisations|mots utilisés|particule |forme passive)/i;

/** French capitals as the short glosses have them (the ruled `fixFrenchCaps`, scripts/tier2-transform.mjs): « Lune » prints « lune ». */
function pageCase(text: string, lang: GlossLanguage, pos: string | undefined): string {
	const first = text.match(/^[^\s,;:.…]+/u)?.[0] ?? '';
	if (lang !== 'fr' || pos === 'name' || (first.length > 1 && first === first.toUpperCase())) return text;
	return text.charAt(0).toLowerCase() + text.slice(1);
}

function printOf(part: string, lang: GlossLanguage, pos: string | undefined): string | undefined {
	// The meaning alone: without a leading "[with dative]" or "in the plural:", and without the usage note after it (« Si. Note d’usage : … »).
	const bare = tidy(part).replace(/^\[[^\]]*\]\s*/, '').replace(/^in the (?:plural|negative): /i, '').replace(/(?<=\p{L}{2})\. \p{Lu}.*$/u, '').replace(/ : (?:marque|indique|exprime) .*$/i, '');
	if (!bare || isGrammatical(bare) || namesALetter(bare) || USAGE.test(bare)) return undefined;
	if (count(bare, /\(/g) !== count(bare, /\)/g)) return undefined;
	const print = pageCase(truncateGloss(extractCleanGloss(bare), 5), lang, pos);
	return print && !/[а-яё\\]/i.test(print) ? print : undefined;
}

/** Equal but for capitals and the shape of the apostrophe: "God’s" on the page, "God's" in the dictionary. */
const plain = (text: string) => text.toLowerCase().replace(/’/g, "'");
const same = (a: string, b: string) => plain(a) === plain(b);
/** One gloss is the other cut shorter, at a whole word: "to be fond" and "to be fond of". */
const cut = (a: string, b: string) => {
	const [short, long] = a.length < b.length ? [a, b] : [b, a];
	return !!short && long.toLowerCase().startsWith(short.toLowerCase()) && /^[^\p{L}]/u.test(long.slice(short.length));
};
/** The page's gloss holds a meaning this one lacks: "month, moon" beside "month". Each then has its own row, so the singer can print "month" alone. */
const addsMeaning = (page: string, part: CardPart) => page.toLowerCase().startsWith(`${part.print!.toLowerCase()},`) && !part.text.toLowerCase().startsWith(page.toLowerCase());

/**
 * One reading of the word: its full gloss, and its parts in order. The meaning the page opens on is always among them,
 * first where the card's own text lacks it, so a tap on it takes the singer's choice back.
 */
export function cardReading(word: CardWord, entry: DictionaryEntry, lang: GlossLanguage): CardReading {
	const page = pageGlossFor(word, entry, lang);
	const resolved = resolveCardGloss(entry, word.cleanWord, lang, page);
	// The other language's text, marked EN or FR, is there to read. It is not a gloss for this page.
	if (!resolved || resolved.fallback) return { resolved, parts: resolved ? [{ text: resolved.text }] : [] };

	const parts: CardPart[] = [];
	let label = '';
	for (const text of split(resolved.text).map(tidy).filter(Boolean)) {
		const print = same(text, page.text) ? page.text : printOf(text, lang, entry.p);
		if (print === undefined) {
			// "[with accusative]" stands before each meaning it governs; it is said once.
			if (text !== label) parts.push({ text });
			if (text.startsWith('[')) label = text;
		} else if (!parts.some((p) => same(p.text, text))) {
			// A later meaning that prints the same letters offers no choice: it is there to read.
			parts.push(parts.some((p) => p.print !== undefined && same(p.print, print)) ? { text } : { text: pageCase(text, lang, entry.p), print, ...(resolved.machine ? { machine: true } : {}) });
		}
	}
	if (page.text) {
		const opening = parts.find((p) => p.print !== undefined && same(p.print, page.text)) ?? parts.find((p) => p.print !== undefined && cut(p.print, page.text) && !addsMeaning(page.text, p));
		const machine = page.machine ? { machine: true } : {};
		if (opening) Object.assign(opening, { print: page.text, opening: true }, machine);
		else parts.unshift({ text: page.text, print: page.text, opening: true, ...machine });
	}
	return { resolved, parts };
}

/** The dictionary's own gloss for this word that reads `text`, from any of its readings, or null: the singer wrote it. */
export function dictionaryGloss(word: Partial<CardWord>, text: string, lang: GlossLanguage): { machine: boolean } | null {
	if (!text || !word.cleanWord) return null;
	for (const entry of word.allDictEntries ?? []) {
		const part = cardReading(word as CardWord, entry, lang).parts.find((p) => p.print === text);
		if (part) return { machine: part.machine === true };
	}
	return null;
}
