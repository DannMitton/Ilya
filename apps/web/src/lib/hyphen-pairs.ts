/**
 * THE MEANING OF A WORD READ BY ITS PARTS (song trial, 2026-12-24): тоской-кручиной, мать-земля, шапка-то.
 * `hyphen-compound.ts` gives such a word its stresses. No dictionary entry gives it a meaning, so it prints its
 * parts' own: "melancholy, sorrow" / « angoisse, chagrin ». A particle after the hyphen, and по- before it, add none.
 *
 * WHEN IT FAILS: the page prints a meaning in one language and a blank in the other, which
 * `french-gloss-repertoire.test.ts` catches.
 */
import type { Language } from '$lib/i18n';
import { formatGlossWithSource } from '@ilya/dictionary';
import { LEADING, PARTICLES } from './hyphen-compound';

/** What Ilya knows of one part. */
export interface PartReading {
	gloss?: unknown;
	pos?: string | null;
	lemma?: string | null;
}

/** What the page has room for under one word (`truncateGloss`'s 20 characters). */
const ROOM = 20;

/** The meaning of `token` in each language, or '' where any part has none. */
export function compoundGloss(token: string, lookup: (word: string) => PartReading | null): { en: string; fr: string } {
	let parts = token.normalize('NFC').split(/[-‐‑]/u).map((p) => p.replace(/[^\p{L}]/gu, '').toLowerCase()).filter(Boolean);
	if (parts.length > 1 && PARTICLES.has(parts[parts.length - 1])) parts = parts.slice(0, -1);
	if (parts.length > 1 && LEADING.has(parts[0])) parts = parts.slice(1);
	// Each part as the page prints that word alone: the French often lives on the part's lemma, which the joined word does not carry.
	const of = (part: string, lang: Language): string => {
		const r = lookup(part);
		return r ? formatGlossWithSource(r.gloss as string, r.pos, r.lemma, part, lang).text : '';
	};
	const meaning = (lang: Language): string => {
		const all = parts.map((p) => of(p, lang));
		if (all.length === 1 || all.some((g) => !g)) return all.length === 1 ? all[0] : '';
		const firsts = [...new Set(all.map((g) => g.split(/[,;]/)[0].trim()))];
		const joined = firsts.join(', ');
		return joined.length <= ROOM ? joined : firsts[0];
	};
	return { en: meaning('en'), fr: meaning('fr') };
}
