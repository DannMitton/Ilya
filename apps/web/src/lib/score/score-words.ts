/**
 * The words that a score's own underlay spells, and the notes that hold each
 * one. A leaf: nothing here loads the pipeline, so the arrival seam
 * (`ingestion/`) can read it. `vowel-resolver.ts` gives these words their IPA.
 */
import { VOWEL_LETTER } from '@ilya/dictionary';
import { verseEntryOf, type ParsedScore, type VocalLineEvent } from '@ilya/score-parser';
import { NBSP } from '$lib/text/break-glue';
import { notelessSyllablesOf, unseatedWordsOf, type CarriedWord } from './unseated-words';

export interface ScoreWord {
	/** Joined syllable text, verbatim from the source. */
	raw: string;
	/** Lowercased, punctuation- and dash-stripped, for alignment. */
	clean: string;
	/**
	 * Event ids per NUCLEUS index: slots[k] holds every event sounding the
	 * word's k-th vowel-bearing syllable. A sung syllable whose Cyrillic
	 * carries no vowel («сь» in по-гру-зи-сь) cannot carry its own nucleus;
	 * its events merge into the neighbouring vowel-bearing slot (trailing
	 * ones backward, leading ones forward), which is what such a syllable
	 * does musically — it sustains its neighbour's vowel. This keeps slot
	 * counts aligned with the engine's syllabification, which counts nuclei.
	 *
	 * An EMPTY slot is a syllable of the word that no note took (`NotelessSyllable`): the word keeps its count, so its other
	 * syllables still resolve, and nothing is drawn for it.
	 */
	slots: string[][];
	/**
	 * Every lyric CELL this word occupies, in vocal-line order: the onset
	 * event and the text the file printed there.
	 *
	 * N.111 needs this and `slots` cannot serve. `slots` counts NUCLEI, so a
	 * syllable carrying no Cyrillic vowel has no entry of its own and a word
	 * carrying none at all («в») loses its event entirely: that is exactly
	 * right for the vowel resolver, which has nothing to say about a note with
	 * no vowel, and exactly wrong for an item whose whole subject is the note
	 * the file gave that word. This channel is ADDITIVE and nothing else reads
	 * it, so the resolver's behaviour is unchanged.
	 *
	 * The onset event only. A melisma continuation joins the syllable's event
	 * array after this is taken, and a continuation note carries no cell.
	 */
	cells: Array<{ eventId: string; text: string }>;
}

export function cleanForAlignment(s: string): string {
	// Letters and combining marks only (a score syllable can carry a
	// combining acute); dashes and punctuation go. Lowercased for the
	// case-insensitive match against the pipeline's cleanWord.
	return s
		.normalize('NFC')
		.replace(/[^\p{L}\p{M}]/gu, '')
		.toLowerCase();
}

/** One in-progress word: sung syllables in order, each with its events. */
interface OpenWord {
	syls: Array<{ text: string; events: string[] }>;
}

/** Reconstruct the selected verse's words and their per-nucleus event slots. */
export function collectScoreWords(parsed: ParsedScore, verseNumber: number): ScoreWord[] {
	const words: ScoreWord[] = [];
	let cur: OpenWord | null = null;
	// The sustain pointer: the slot melisma continuation notes join. Always
	// aimed at an array that survives into the closed word (see close()).
	let sustain: string[] | null = null;

	/** Close the open word: merge vowelless syllables into their
	 * neighbouring nucleus slot, push the word, and return it (or null
	 * when nothing was open, or no syllable carried a vowel). */
	const close = (): ScoreWord | null => {
		if (!cur) return null;
		const raw = cur.syls.map((s) => s.text).join('');
		// TAKEN BEFORE THE MERGE BELOW, which unshifts a vowelless syllable's
		// events onto a neighbour's array and would otherwise put a borrowed
		// event id at the head of the wrong cell.
		const cells = cur.syls.filter((s) => s.events.length > 0).map((s) => ({ eventId: s.events[0], text: s.text }));
		const slots: string[][] = [];
		let leading: string[] = []; // events from vowelless syllables awaiting a nucleus
		for (const s of cur.syls) {
			// A syllable no note took keeps its slot empty: a vowelless neighbour's note is never given to it.
			if (s.events.length === 0) {
				if (VOWEL_LETTER.test(s.text)) slots.push(s.events);
				continue;
			}
			if (VOWEL_LETTER.test(s.text)) {
				if (leading.length > 0) {
					s.events.unshift(...leading);
					leading = [];
				}
				slots.push(s.events);
			} else if (slots.some((slot) => slot.length > 0)) {
				slots.findLast((slot) => slot.length > 0)!.push(...s.events);
			} else {
				leading.push(...s.events);
			}
		}
		// A word with no vowel-bearing syllable at all keeps zero slots and
		// resolves nothing (its syllable count can never match the engine's).
		cur = null;
		const word: ScoreWord = { raw, clean: cleanForAlignment(raw), slots, cells };
		words.push(word);
		return word;
	};

	// The syllables no note took, for verse 1 alone, as `unseatedWords` are.
	const noteless = verseNumber === 1 ? notelessSyllablesOf(parsed) : [];
	/** The syllable an event carries, with any that no note took on either side of it. */
	const sylsAt = (ev: VocalLineEvent, text: string): { all: OpenWord['syls']; own: string[] } => {
		const own = [ev.id];
		const beside = (before: boolean) => noteless.filter((s) => s.eventId === ev.id && s.before === before).map((s) => ({ text: s.text, events: [] as string[] }));
		return noteless.length === 0 ? { all: [{ text, events: own }], own } : { all: [...beside(true), { text, events: own }, ...beside(false)], own };
	};
	/** The last slot of a closed word that a note took: what a held note sustains. */
	const lastSung = (w: ScoreWord | null): string[] | null => w?.slots.findLast((slot) => slot.length > 0) ?? null;

	for (const ev of parsed.vocalLine) {
		if (ev.type === 'rest') {
			// Phonation stops; a melisma cannot cross a rest.
			sustain = null;
			continue;
		}
		const syl = verseEntryOf(ev.syllable, verseNumber);
		if (!syl) {
			// The selected verse sings no new syllable here (a melisma
			// continuation, or a note carrying only other verses' text): the
			// note sustains the current syllable's vowel, if any.
			if (sustain) sustain.push(ev.id);
			continue;
		}
		const { all, own } = sylsAt(ev, syl.text);
		switch (syl.type) {
			case 'whole': {
				close(); // defensive: an unterminated word ends here
				cur = { syls: all };
				sustain = lastSung(close());
				break;
			}
			case 'start':
				close(); // defensive: two starts in a row
				cur = { syls: all };
				sustain = own;
				break;
			case 'middle':
			case 'end': {
				if (!cur) {
					// Defensive: a continuation with no open word starts one.
					cur = { syls: all };
				} else {
					cur.syls.push(...all);
				}
				sustain = own;
				if (syl.type === 'end') {
					// Point the sustain at the word's LAST surviving slot: a
					// vowelless final syllable merged backward, so its events
					// array is the one melisma notes must join.
					sustain = lastSung(close());
				}
				break;
			}
		}
	}
	close(); // an unterminated final word still counts
	// The words the reader left out, for verse 1 alone (the print's one verse); each stands after the `at` words of the reading before it.
	const carried = verseNumber === 1 ? unseatedWordsOf(parsed) : [];
	return carried.length > 0 ? withCarried(words, carried) : words;
}

/**
 * The reading's words with the carried words among them. A carried word's `at` is the number of words that stand before it, where each
 * no-break space in a word's `raw` counts as one more word. Both folds write that space, and `at` already holds the reader's: the
 * reader's fold (`underlay-clitics.ts`) is weighted into `at` by `applyUnderlay` (`underlay-song.ts`), and the arrival seam's fold
 * («ты в мир» is two words, `vowelless-fold.ts`) happens after the text is written, so it is counted here and nowhere else.
 * A carried word past the last word goes last.
 */
function withCarried(words: ScoreWord[], carried: readonly CarriedWord[]): ScoreWord[] {
	const placed = [...carried].sort((a, b) => a.at - b.at);
	const out: ScoreWord[] = [];
	let before = 0;
	let k = 0;
	for (const w of words) {
		while (k < placed.length && placed[k].at <= before) out.push(placed[k++].word);
		out.push(w);
		before += 1 + (w.raw.split(NBSP).length - 1);
	}
	while (k < placed.length) out.push(placed[k++].word);
	return out;
}

/**
 * The score's own words as one line of text: each word's syllables rejoined,
 * one space between words, and nothing added. Punctuation travels inside the
 * syllable text the file printed.
 *
 * ONE JOIN FOR EVERY READER. This resolver's own pipeline run, `readScoreText`
 * in `clitic-seat.ts`, and N.134's fill of the poem box all read this string,
 * so the poem a score fills and the text the clitic seat aligns against are
 * the same text by construction rather than by two joins agreeing.
 */
export function scoreWordsText(words: readonly ScoreWord[]): string {
	return words.map((w) => w.raw).join(' ');
}
