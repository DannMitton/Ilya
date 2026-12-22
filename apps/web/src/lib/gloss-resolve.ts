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
import { extractCleanGloss, extractLemmaFromGloss, isGrammatical, lemmaReading, lookupFullEntry } from '@ilya/dictionary';

export type GlossLanguage = 'en' | 'fr';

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
	if (own) {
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
	if (other) {
		return { text: other, source: lang === 'fr' ? 'en' : 'fr', fallback: true };
	}
	return null;
}

/**
 * The card's full gloss for one dictionary entry: `resolveFullGloss` with the
 * entry's lemma looked up in the live dictionary (for a homograph, the reading
 * the entry's own gloss names by its stress mark, else element 0),
 * where the lemma is another word, or else the word its full gloss points at.
 */
export function resolveCardGloss(entry: FullGlossEntry, word: string, lang: GlossLanguage): ResolvedFullGloss | null {
	// The lemma where it is another word; then, where a full gloss only points at another word
	// ("a shortened version of и́ли : …", "dated form of свида́ние"), that word: at most two steps.
	const own = lang === 'fr' ? 'F' : 'E';
	const seen = new Set([word.toLowerCase()]);
	let from: FullGlossEntry = entry;
	let lemma: FullGlossEntry | null = null;
	for (let step = 0; step < 2 && !lemma?.[own]; step++) {
		let l = (from.l ?? '').toLowerCase();
		if ((!l || seen.has(l)) && from.E && isGrammatical(extractCleanGloss(from.E))) l = extractLemmaFromGloss(from.E.split(';')[0]) ?? '';
		if (!l || seen.has(l)) break;
		seen.add(l);
		const hit = lookupFullEntry(l) as FullGlossEntry | FullGlossEntry[] | null;
		const next = Array.isArray(hit) ? (lemmaReading(hit, l, from.E || from.e) ?? null) : hit;
		if (!next) break;
		lemma = next;
		from = next;
	}
	return resolveFullGloss(entry, lang, lemma);
}
