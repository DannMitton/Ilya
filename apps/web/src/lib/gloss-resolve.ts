/**
 * Full-gloss resolution with bilateral cross-language fallback (decision E,
 * ratified 2026-06-12).
 *
 * Principle: as a Canadian resource, Ilya treats its two official languages
 * as equals. When the interface language lacks a full gloss for an entry but
 * the other language has one, the other language's gloss is shown, visibly
 * marked with a small-caps language chip (option A). Each language inherits
 * the other's coverage on equal terms; neither is a default.
 *
 * The marker signals language substitution only. Machine-translation origin
 * is a separate fact carried by a separate mark: the circled T (lane 149),
 * from the entry's `T` flag, shown before the senses.
 *
 * Lane 149 (French gloss fill): before falling back to the other language, the
 * card takes the LEMMA's full gloss in the interface language, so a form shows
 * its headword's French rather than its own English. The gloss fill translates
 * headwords only, and forms inherit this way.
 */
import { extractCleanGloss, extractLemmaFromGloss, formatGlossWithSource, isGrammatical, lemmaReading, lookupFullEntry } from '@ilya/dictionary';
import type { DictionaryEntry } from '@ilya/dictionary';

export type GlossLanguage = 'en' | 'fr';

/**
 * Lane 183 (1c): a full gloss that names a letter of the alphabet ("The tenth letter of the Russian alphabet",
 * "alternative letter-case form of я", « vé : troisième lettre … de l’alphabet »), or the abbreviation it stands for
 * («в», "abbreviation of восто́к"). Never the meaning of a sung word. A letter one writes (письмо, « lettre, missive ») is not one.
 */
export function namesALetter(gloss: string | null | undefined): boolean {
	return /\bletter of the .*\balphabet\b|\bletter-case form of\b|^abbreviation of\b|\blettre\b.*\balphabet\b/i.test(gloss ?? '');
}

/** Lane 183 (1b): a full gloss that only labels the form (« datif de я; Prépositionnel de я »), with no meaning in any part. */
function onlyLabels(gloss: string): boolean {
	const parts = gloss.split(';').map((part) => part.trim()).filter(Boolean);
	return parts.length > 0 && parts.every(isGrammatical);
}

/** The gloss says what the word means: it is there, and it is neither a grammar label nor the name of a letter. */
const means = (gloss: string | undefined): gloss is string => !!gloss && !namesALetter(gloss) && !onlyLabels(gloss);

export interface ResolvedFullGloss {
	/** The gloss text to display. */
	text: string;
	/** The language the text is actually in. */
	source: GlossLanguage;
	/** True when source differs from the interface language. */
	fallback: boolean;
	/** Lane 149: the text is a machine translation (the supplying entry's `T`). */
	machine?: boolean;
	/** Lane 149: the text is the lemma's, not the form's own. */
	fromLemma?: boolean;
}

type FullGlossEntry = { E?: string; F?: string; T?: 1; l?: string; s?: number; e?: string; f?: string; t?: number };

/**
 * Resolve the full gloss for an entry in the given interface language.
 * Prefers the interface language's own gloss; falls back to the other
 * language's gloss when the preferred one is absent; returns null when
 * neither exists (caller shows the unavailable message).
 * Pure function; exported for tests.
 */
export function resolveFullGloss(
	entry: FullGlossEntry,
	lang: GlossLanguage,
	lemmaEntry?: FullGlossEntry | null
): ResolvedFullGloss | null {
	const own = lang === 'fr' ? entry.F : entry.E;
	const other = lang === 'fr' ? entry.E : entry.F;
	// Lane 183 (1b): in French a form's own row is often a label (« génitif singulier de окно »); the headword's meaning (« fenêtre ») comes first.
	const headword = lang === 'fr' && own && !means(own) && means(lemmaEntry?.F);
	if (own && !headword) {
		return { text: own, source: lang, fallback: false, ...(lang === 'fr' && entry.T === 1 ? { machine: true } : {}) };
	}
	const lemmaOwn = lemmaEntry ? (lang === 'fr' ? lemmaEntry.F : lemmaEntry.E) : undefined;
	if (lemmaOwn) {
		return { text: lemmaOwn, source: lang, fallback: false, fromLemma: true, ...(lang === 'fr' && lemmaEntry!.T === 1 ? { machine: true } : {}) };
	}
	// Lane 180: the entry's own short gloss in the interface language comes before the other language's
	// full gloss. A homograph's full glosses belong to the headword, not to each reading, so the English
	// card showed за́мок "FR serrure" and мука́ "FR supplice" (the other reading's sense) over "castle" and
	// "flour, fine meal", which the reading itself carries.
	const ownShort = lang === 'fr' ? entry.f : entry.e;
	if (ownShort) {
		return { text: ownShort, source: lang, fallback: false, ...(lang === 'fr' && entry.t === 1 ? { machine: true } : {}) };
	}
	// The headword's short gloss in the interface language, for a form that has none (пролетая, "to fly"; пролетать, « voler »).
	const lemmaShort = lemmaEntry && (lang === 'fr' ? lemmaEntry.f : lemmaEntry.e);
	if (lemmaShort && !isGrammatical(lemmaShort)) {
		return { text: lemmaShort, source: lang, fallback: false, fromLemma: true, ...(lang === 'fr' && lemmaEntry.t === 1 ? { machine: true } : {}) };
	}
	if (other) {
		return { text: other, source: lang === 'fr' ? 'en' : 'fr', fallback: true };
	}
	return null;
}

/** The gloss the page prints under the word by default, and whether it is a machine translation. */
export interface PageGloss {
	text: string;
	machine?: boolean;
}

/**
 * The gloss the page prints for one entry of a word's card, before any edit of the singer's: the word's own where the
 * entry is the reading in force, else the entry's as `pipeline.ts` prints a reading the singer chose.
 */
export function pageGlossFor(word: { cleanWord: string; stressIndex: number; gloss?: string; glossMachine?: boolean; allDictEntries?: DictionaryEntry[] | null }, entry: DictionaryEntry, lang: GlossLanguage): PageGloss {
	const entries = word.allDictEntries ?? [];
	if (entries.length < 2 || entry === (entries.find((e) => e.s === word.stressIndex) ?? entries[0])) return { text: word.gloss ?? '', machine: word.glossMachine === true };
	return formatGlossWithSource(entry.g ?? entry.gloss, entry.p, entry.l, word.cleanWord, lang, false);
}

/**
 * The card's full gloss for one dictionary entry: `resolveFullGloss` with the
 * entry's lemma looked up in the live dictionary (for a homograph, the reading
 * the entry's own gloss names by its stress mark, else element 0),
 * where the lemma is another word, or else the word its full gloss points at.
 *
 * Lane 183 (1c): where all of that only names a letter («мне» reaches я, "alternative letter-case form of я"),
 * in French only labels the form, or is missing, the card shows `page`, the gloss the page prints ("to me"). With no `page` text the old text stands.
 */
export function resolveCardGloss(entry: FullGlossEntry, word: string, lang: GlossLanguage, page?: PageGloss): ResolvedFullGloss | null {
	// The lemma where it is another word; then, where a full gloss only points at another word
	// ("a shortened version of и́ли : …", "dated form of свида́ние"), that word: at most two steps.
	const own = lang === 'fr' ? 'F' : 'E';
	const seen = new Set([word.toLowerCase()]);
	// An entry that is a letter («в», "abbreviation of восто́к", east) points at no headword of the sung word.
	const letter = namesALetter(entry.E) || namesALetter(entry.F);
	let from: FullGlossEntry = entry;
	let lemma: FullGlossEntry | null = null;
	// In French the walk goes on past a headword whose own row is a label (« Perfectif de делать »).
	const found = () => (lang === 'fr' ? means(lemma?.F) : !!lemma?.E);
	for (let step = 0; step < 2 && !letter && !found(); step++) {
		let l = (from.l ?? '').toLowerCase();
		if ((!l || seen.has(l)) && from.E && isGrammatical(extractCleanGloss(from.E))) l = extractLemmaFromGloss(from.E.split(';')[0]) ?? '';
		// An aspect partner or a variant carries the meaning a French row leaves out (« perfectif de покидать »). Any other
		// label may name another word («уже», « comparatif de узко »), so it is not followed.
		if ((!l || seen.has(l)) && lang === 'fr' && /^(?:im)?perfectif de|^variante de/i.test(from.F ?? '') && onlyLabels(from.F!)) l = extractLemmaFromGloss(from.F!.split(';')[0]) ?? '';
		if (!l || seen.has(l)) break;
		seen.add(l);
		const hit = lookupFullEntry(l) as FullGlossEntry | FullGlossEntry[] | null;
		const next = Array.isArray(hit) ? (lemmaReading(hit, l, from.E || from.e) ?? null) : hit;
		if (!next) break;
		lemma = next;
		from = next;
	}
	const resolved = resolveFullGloss(entry, lang, lemma);
	const says = resolved && (lang === 'fr' && !resolved.fallback ? means(resolved.text) : !namesALetter(resolved.text));
	return !says && page?.text ? { text: page.text, source: lang, fallback: false, ...(page.machine ? { machine: true } : {}) } : resolved;
}
