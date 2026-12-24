/**
 * CONSONANT CLUSTERS, AS SUNG (Dann 2026-10-26 16:34, `docs/memory/INBOX.md`). Finds the places in a song where four or more consonants
 * sound in a row with no vowel between them, reading *Ilya*'s own IPA and never the spelling, so a silent letter does not count and an
 * assimilated one counts as it sounds.
 *
 * WHAT A STRING IS (Dann, the same evening): consonants run on from one syllable to the next and from one word to the next, until a break.
 * A break is a rest, a punctuation mark, the end of a line of the poem, a breath mark or caesura, a typed # (`syntactic-break.ts`), or a
 * syllable *Ilya* has no IPA for, since nothing honest can be said across it.
 *
 * WHAT COUNTS AS ONE: an affricate ([ts], [tʃʲ]), a long or doubled consonant ([ʃʲʃʲ], [nː]), and a consonant with its softness. [j] is a
 * glide and does not count toward the four. JUDGEMENT (lane 197, unvalidated): four. Grayson says "long, complex" (2012, pp. 308 to 309) and gives no number.
 * Measured on 327 poems of the poem library (median 136 syllables; `tools/consonant-clusters/`): three gives a median of 6 places a poem and
 * catches the everyday (вдруг, страсть); four gives a median of 1, and none in 157 of them. Dann's note: very common clusters get no comment.
 *
 * It reads and never judges: no score, no ranking. The unvalidated distance measure is a research tool and lives outside the app
 * (`tools/consonant-clusters/`).
 */

import type { SungSyllable } from '$lib/analysis/sung-syllables';

export interface Cluster {
	eventId: string;
	measureIndex: number;
	order: number;
	/** The consonants as sung, stress marks off: "vzɡlʲ". */
	ipa: string;
	/** The consonants one by one. */
	sounds: string[];
	/** The word, or the words when the string crosses from one to the next. */
	words: string[];
	/** The last or any consonant of the string is soft. */
	soft: boolean;
}

/** Consonants in a row that make a note. JUDGEMENT, unvalidated (see the header), Dann's to change. */
export const CLUSTER_MIN = 4;

const VOWEL = /[aeiouɑɐɛɪɨʌɔəʊæʉɵ]/u;
/** One consonant: an affricate or a single letter, its softness, its length, then the same consonant again (a doubled spelling of a long one). */
const CONSONANT = /((?:t͡?s|d͡?z|t͡?ʃ|d͡?ʒ|\p{Ll}|\p{Lo})ʲ?)(ː?)(?:\1ː?)*/uy;

type Token = { kind: 'vowel' } | { kind: 'break' } | { kind: 'consonant'; text: string };

/** An IPA string as vowels, breaks, and consonants, in order. A Cyrillic letter is one the engine could not read, so it breaks the string. */
export function ipaTokens(ipa: string): Token[] {
	const out: Token[] = [];
	for (let at = 0; at < ipa.length; ) {
		const ch = String.fromCodePoint(ipa.codePointAt(at)!);
		if (ch === '#' || /\p{Script=Cyrillic}/u.test(ch)) out.push({ kind: 'break' });
		else if (VOWEL.test(ch)) out.push({ kind: 'vowel' });
		else {
			CONSONANT.lastIndex = at;
			const m = CONSONANT.exec(ipa);
			if (m) {
				out.push({ kind: 'consonant', text: m[0] });
				at += m[0].length;
				continue;
			}
		}
		at += ch.length; // a stress mark, a space, a tie bar on a vowel
	}
	return out;
}

const base = (text: string) => text.replace(/[ʲː͡]/gu, '');
function continues(prev: string, next: string): boolean {
	const [p, n] = [base(prev), base(next)];
	return p.endsWith(n) || ((p === 't' || p === 'd') && n.length > 1 && n.startsWith(p));
}

/** Every string of `min` or more consonants, in the order of the song. */
export function consonantClusters(syllables: readonly SungSyllable[], min = CLUSTER_MIN): Cluster[] {
	const out: Cluster[] = [];
	let run: Array<{ text: string; at: SungSyllable }> = [];
	const close = () => {
		if (run.filter((c) => c.text !== 'j').length >= min) {
			const last = run[run.length - 1].at;
			out.push({
				// The note the cluster leads into: a singer looks for it there.
				eventId: last.eventId,
				measureIndex: last.measureIndex,
				order: last.order,
				ipa: run.map((c) => c.text).join(''),
				sounds: run.map((c) => c.text),
				words: [...new Set(run.map((c) => c.at.word))].map((w) => w.text),
				soft: run.some((c) => /[ʲɲ]/u.test(c.text)),
			});
		}
		run = [];
	};
	for (const s of syllables) {
		if (s.ipa === null) {
			close();
			continue;
		}
		for (const tok of ipaTokens(s.ipa)) {
			if (tok.kind !== 'consonant') close();
			else {
				const prev = run[run.length - 1];
				// The same consonant again, hard or soft, or a stop before its own affricate ([t] then [ts]): one long consonant, printed as it stands.
				if (prev && continues(prev.text, tok.text)) prev.text += tok.text;
				else run.push({ text: tok.text, at: s });
			}
		}
		if (s.breakAfter) close();
	}
	close();
	return out;
}
