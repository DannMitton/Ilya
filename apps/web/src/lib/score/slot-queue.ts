/**
 * The syllables in singing order, and the record of which note carries which: the queue, the first pass, and what an upload or a new
 * transcription does to the record (N.204, entry 33). `pairings.ts` tells the whole story and is the door to it.
 */
import { wordKey } from '$lib/text-diff';
import { NBSP } from '$lib/text/break-glue';
import type { LineData, WordStackData } from '$lib/types';
import { CYRILLIC_VOWEL, vowelOfSyllable } from '$lib/score/vowel-resolver';
import { closeSyllable, foldVowellessPieces } from './slot-pieces';
import { graftBreak } from '$lib/syntactic-break';
import { syllableTargetIds, type TieAwareEvent } from './sung-notes';

/**
 * The engine's stress mark, declared at `engine.ts:230` as `'stress'`.
 * Written as an escape rather than the literal so this file stays ASCII.
 * U+02C8 MODIFIER LETTER VERTICAL LINE.
 */
export const STRESS_MARK = '\u02C8';

/**
 * U+00A0 NO-BREAK SPACE, between a clitic and its host on the CYRILLIC line.
 *
 * The IPA line fuses a vowelless clitic to its host with NO space, because
 * that is the phonetics and because it is what the tree already does
 * (`pipeline.ts:967` for an enclitic, `:923-936` for a proclitic tucking in
 * behind the stress mark). THE CYRILLIC IS DIFFERENT: «v lesu» is two words
 * and keeps its space in the orthography. It is a hard space rather than an
 * ordinary one because the two sit inside a single underlay cell under a
 * single note, and nothing may break them apart there.
 *
 * Dann, E.47, catching that this code dropped the clitic's Cyrillic
 * altogether rather than spacing it.
 */

/** The localStorage key. Interim until N.67; migrated wholesale then (R5). */
export const PAIRINGS_KEY = 'ilya:pairings';

/**
 * Where a slot came from in the transcription. A BREADCRUMB, never a key:
 * the map is keyed by event id.
 *
 * IT HAS TWO READERS SINCE N.112, and the second one is why the item works.
 * `refreshPairings` compares the stored text against the slot at the same
 * position and brings a re-divided word's text forward. `reseat.ts` reads
 * `lineIndex` and `wordIndex` as the seat's WORD IDENTITY, runs it through
 * `text-diff.ts`'s map, and re-originates the seat onto wherever that word has
 * moved to. Before N.112 the mismatch could only be reported, as drift.
 */
export interface SlotOrigin {
	lineIndex: number;
	wordIndex: number;
	/** The nucleus ordinal WITHIN its word, not within the line. */
	slotIndex: number;
	/**
	 * The word's cleaned Cyrillic, verbatim. THE DISCRIMINATOR between a
	 * re-division and a re-transcription (Dann, 2026-08-13).
	 *
	 * Both reslicers reslice the SAME concatenated letters: `openSyllabify`
	 * maps over its input and cannot change length, and
	 * `applySyllableOverride` takes its count from the override. THE LIST NO
	 * LONGER ONLY COMES FROM THE INSPECTOR'S DRAG (`InspectorPanel.svelte:781-818`
	 * only moves a boundary): it is also read from storage and a binder (row 184),
	 * so `reslicedSyllables` uses it only where it moves no vowel (`keepsEveryVowel`). So a re-division leaves this string identical and
	 * only changes where it splits. A re-transcription changes it.
	 *
	 * The syllable text itself cannot serve: a slot growing a consonant is
	 * indistinguishable from a real edit. Nor can the vowel: two different
	 * words can carry the same vowel sequence.
	 */
	word: string;
}

/**
 * A slot's identity in the queue: its word's key (`wordKey`), then its ordinal in the word. The one place it is written, because every seat
 * is found again by it (N.204, entry 7). `score-seat.ts` alone keys by the word's flat place instead, so a seat survives a new line layout.
 */
export function slotKey(o: Pick<SlotOrigin, 'lineIndex' | 'wordIndex' | 'slotIndex'>): string {
	return `${wordKey(o.lineIndex, o.wordIndex)}-${o.slotIndex}`;
}

/**
 * One consumable unit of the queue: a Cyrillic-vowel nucleus with its
 * vowelless clitics already fused in.
 *
 * N.9 is why this is not a syllable. A word with no vowel can never own a
 * slot on the score side (`vowel-resolver.ts:478-496`), yet the engine still
 * returns one syllable for it (`engine.ts:1119` falls back to `[word]`), so
 * walking `WordStackData.syllables` would hand a bare consonant to a note.
 */
export interface Slot {
	/** The syllable's Cyrillic, verbatim from the engine. */
	cyrillic: string;
	/** The full syllable IPA, stress mark included, clitics fused. */
	ipa: string;
	/** The single sung vowel, or undefined where the engine resolved none. */
	vowel: string | undefined;
	origin: SlotOrigin;
}

/** What one note carries. Keyed by event id in a `PairingMap`. */
export type Pairing =
	| {
			kind: 'syllable';
			cyrillic: string;
			ipa: string;
			vowel: string | undefined;
			origin: SlotOrigin;
	  }
	| { kind: 'melisma' }
	| { kind: 'empty' };

/** Event id to pairing. Sparse: an absent id is UNDECIDED, and draws bare. */
export type PairingMap = Record<string, Pairing>;

/* ── The queue ──────────────────────────────────────────────────── */

/** The syllable's IPA with the engine's stress mark restored.
 *  Stress is a FLAG on `SyllableData` (`engine.ts:52-56`), not a character
 *  in `.ipa`, and reading `.ipa` alone once printed Ilya's transcription
 *  with the stress removed (`vowel-resolver.ts:295-299`). */
/**
 * The syllable's Cyrillic WITH THE SINGER'S CASE.
 *
 * `engine.ts:1026` lowercases before syllabifying, so `SyllableData.cyrillic`
 * has lost the capital the singer typed. That never mattered while these
 * strings stayed inside Transcribe's own display, and it started mattering
 * the moment N.55b put them on the page: the score-underlay path prints the
 * capital and this path printed lowercase, on the same sheet. Observed on
 * `08a0dae`, 13 August, with a lyric-bearing negative control beside it.
 *
 * `cleanWord` keeps the case and the syllabifier only lowercases and slices,
 * so the offsets line up. Where they do not, the engine's own string stands
 * rather than a wrong slice.
 */
function cyrOfSyllable(w: WordStackData, k: number): string {
	const own = w.syllables[k]?.cyrillic ?? '';
	let at = 0;
	for (let i = 0; i < k; i++) at += w.syllables[i]?.cyrillic.length ?? 0;
	const slice = w.cleanWord.slice(at, at + own.length);
	return slice.length === own.length && slice.toLowerCase() === own.toLowerCase()
		? slice
		: own;
}

function syllableIpa(w: WordStackData, k: number): string {
	const syl = w.syllables[k];
	if (!syl) return '';
	return graftBreak(w, k, syl.isStressed && !syl.ipa.includes(STRESS_MARK) ? STRESS_MARK + syl.ipa : syl.ipa);
}

/**
 * Build the consumable slot queue from Transcribe's own output.
 *
 * The clitic rule is N.9's and it is not re-derived here: a word carrying no
 * Cyrillic vowel owns no slot, and its IPA rides on the slot at either end,
 * a proclitic tucked in BEHIND the stress mark and an enclitic appended.
 * That rule is already implemented at three sites and this mirrors them:
 * `pipeline.ts:919-943` and `:960-976`, `syllable-utils.ts:289-332`, and
 * `vowel-resolver.ts:497-512` with `:544-554`.
 *
 * Direction follows the pipeline's own classification where it has one, and
 * falls back to `vowel-resolver.ts:503-506`'s rule otherwise: before any
 * nucleus it is proclitic, after one it is enclitic.
 *
 * N.118, PUNCTUATION TRAVELS IN THE SLOT. Ruled design 2026-09-09: the word's
 * LAST syllable carries the word's trailing punctuation, so every placement,
 * shift, and re-seat carries it, because each of them copies the slot's text.
 * It is `WordStackData.punctuation` (`types.ts`), which the pipeline already
 * holds beside `cleanWord`; nothing is re-parsed here.
 *
 * A VOWELLESS CLITIC IS A WHOLE WORD, so its punctuation follows its own text
 * inside the slot it fuses into, in the order the poem wrote it: an enclitic's
 * ends the slot (`да б,`), and a proclitic's stays before its host (`в, бью`).
 * A host's punctuation stays ahead of an enclitic attached after it
 * (`да, б`). After a hyphen, which the pipeline leaves on a host it split off a
 * particle (`pipeline.ts`, `expandHyphenatedParticles`), the clitic joins with
 * no space, because the poem wrote none (`та-б,`).
 *
 * NOTHING HERE DECIDES A HYPHEN OR AN EXTENDER ON THE PAGE. Those read
 * `origin` (`pairedSyllableType`), never this text.
 */
export function buildSlotQueue(lines: readonly LineData[]): Slot[] {
	const queue: Slot[] = [];
	for (const line of lines) {
		// Proclitic IPA waiting for the next nucleus in THIS line. A clitic
		// never reaches across a line break.
		let pendingIpa = '';
		let pendingCyr = '';
		let lastInLine: Slot | null = null;
		for (let wordIndex = 0; wordIndex < line.words.length; wordIndex++) {
			const w = line.words[wordIndex];
			if (!CYRILLIC_VOWEL.test(w.cleanWord)) {
				const cliticIpa = w.ipaContent || '';
				// The guard reads the LETTERS, so a token that is punctuation
				// alone still contributes nothing, exactly as before N.118.
				if (!cliticIpa && !w.cleanWord) continue;
				const cliticCyr = w.cleanWord + w.punctuation;
				const enclitic = w.isEnclitic || (!w.isProclitic && lastInLine !== null);
				if (enclitic && lastInLine) {
					closeSyllable(lastInLine, { cyrillic: cliticCyr, ipa: cliticIpa });
				} else {
					pendingIpa += cliticIpa;
					pendingCyr = pendingCyr ? pendingCyr + NBSP + cliticCyr : cliticCyr;
				}
				continue;
			}
			// One vowel per note (`CONTRACT.md` §0.1): a piece with no vowel letter owns no slot (`slot-pieces.ts`).
			const { pieces, carry } = foldVowellessPieces(w.syllables.length, (k) => cyrOfSyllable(w, k), (k) => syllableIpa(w, k), w.punctuation, { cyrillic: pendingCyr, ipa: pendingIpa });
			if (carry) {
				pendingCyr = carry.cyrillic;
				pendingIpa = carry.ipa;
				continue;
			}
			for (const [i, piece] of pieces.entries()) {
				const slot: Slot = {
					cyrillic: piece.cyrillic,
					ipa: piece.ipa,
					vowel: vowelOfSyllable(w, piece.k),
					origin: { lineIndex: w.lineIndex, wordIndex, slotIndex: i, word: w.cleanWord },
				};
				queue.push(slot);
				lastInLine = slot;
			}
			pendingIpa = '';
			pendingCyr = '';
		}
		if (pendingCyr && lastInLine) closeSyllable(lastInLine, { cyrillic: pendingCyr, ipa: pendingIpa });
	}
	return queue;
}

/* ── The first pass (R3) ────────────────────────────────────────── */

export { syllableTargetIds, type TieAwareEvent } from './sung-notes';

/**
 * The seat a slot makes on a note: every seat is written here, so a slot's letters, IPA, and vowel always travel together (N.204, entry 8).
 * `cyrillic` is given only where the seat prints more than the slot holds: the file's own comma, or a clitic read with its host.
 */
export function pairingFromSlot(slot: Slot, cyrillic: string = slot.cyrillic): Pairing & { kind: 'syllable' } {
	return { kind: 'syllable', cyrillic, ipa: slot.ipa, vowel: slot.vowel, origin: slot.origin };
}

/**
 * One slot per note, in document order, until one side runs out.
 *
 * IT NEVER CREATES A MELISMA (Dann, E.46). The ordinary outcome on a
 * melismatic setting is trailing notes with an empty queue.
 *
 * NOTHING IS CONSUMED AND NOTHING IS DISCARDED. The queue is rebuilt from
 * the transcription on every accept, so slots this pass did not reach are
 * still there to be assigned by hand, which is Finale's behaviour too: the
 * Lyrics window keeps what you have not clicked yet.
 *
 * NO PROVENANCE IS RECORDED, and that is Dann's ruling of E.47, against my
 * design. A mark on every syllable carries no information, and unlike
 * inferred stress or a withheld syllable, a misplaced syllable is something
 * the singer can simply SEE. The drawer says in one sentence that these are
 * proposals; the page says it with the syllables themselves.
 *
 * @param eventIds syllable targets in document order (N.142,
 * `syllableTargetIds`): rests and a tie's continuations already excluded
 */
export function firstPass(eventIds: readonly string[], queue: readonly Slot[]): PairingMap {
	const map: PairingMap = {};
	const n = Math.min(eventIds.length, queue.length);
	for (let i = 0; i < n; i++) {
		const slot = queue[i];
		map[eventIds[i]] = pairingFromSlot(slot);
	}
	return map;
}

/* ── The merge rule (N.67 step 3, design §2.6) ──────────────────── */

/**
 * What an upload does to the placements already on the page.
 *
 * ONE SENTENCE: an upload never destroys placements; only the singer does, on
 * purpose. Before this existed, `+page.svelte` replaced the map unconditionally
 * on every accepted score, so re-uploading the same file rebuilt over the
 * singer's own decisions, and a score WITH lyrics erased them outright. That
 * was N.68.
 *
 * The keys are the parsers' positional event ids (`musicxml-parser.ts:701`,
 * identically `mnx-parser.ts:899`), so every note that stayed where it was
 * keeps its pairing by construction. Nothing is matched by text, and nothing
 * is guessed.
 *
 * `firstPass` runs ONLY into an empty map, and only where the score carried no
 * underlay of its own. That preserves N.55a's behaviour on the genuinely fresh
 * path (Ilya proposes where the score is silent, and never over a score that
 * already speaks) while ending the unconditional rebuild.
 *
 * `eventIds` AND `targetIds` ARE DELIBERATELY TWO LISTS (N.142, 2026-09-16).
 * `eventIds` is every sung note, rests excluded, and decides whether a
 * placement's note still EXISTS in the new score: a tie's continuation is
 * still a note, so it must stay in this list or a placement on an ordinary,
 * still-present note would misreport as orphaned. `targetIds` is narrower
 * (`syllableTargetIds`): it is what a fresh `firstPass` may write into, since
 * a tie's continuation may never begin a syllable.
 */
export interface MergeResult {
	map: PairingMap;
	/** True when `firstPass` filled an empty map, as it does on a fresh score. */
	proposed: boolean;
	/**
	 * Pairings whose note is not in the new score. KEPT, NOT DROPPED, and
	 * reported as a count: a singer who re-exports a shortened score has not
	 * asked Ilya to throw their work away, and a deletion nobody asked for is
	 * exactly what this item exists to end.
	 */
	orphaned: string[];
}

export function mergeOnUpload(
	existing: PairingMap,
	eventIds: readonly string[],
	targetIds: readonly string[],
	queue: readonly Slot[],
	scoreCarriesNoLyrics: boolean,
): MergeResult {
	const present = new Set(eventIds);
	const orphaned = Object.keys(existing).filter((id) => !present.has(id));
	if (Object.keys(existing).length === 0) {
		return scoreCarriesNoLyrics
			? { map: firstPass(targetIds, queue), proposed: true, orphaned: [] }
			: { map: {}, proposed: false, orphaned: [] };
	}
	return { map: existing, proposed: false, orphaned };
}

/* ── The refresh ────────────────────────────────────────────────── */

/**
 * Bring every stored pairing's TEXT forward from the queue at its origin.
 *
 * **N.112 REDUCED THIS TO A REFRESH, and retired the drift half of it.** It was
 * `reconcilePairings`, and it returned a `drift` list of every pairing whose
 * stored text the current transcription no longer produced, which the Underlay
 * station printed as "Text changed 59". `PairingDrift`, `Reconciliation` and
 * `auditPairings` went with that list.
 *
 * **WHY DRIFT EXISTED, AND WHY IT DOES NOT NOW.** Drift was the honest answer
 * to a question this module could not answer: whether a word at a position had
 * MOVED or been REPLACED. With only the queue to look at, a changed poem could
 * not be told from a different one, so nothing was allowed to act and the
 * count was reported instead. `text-diff.ts` answers that question, and
 * `reseat.ts` acts on it at transcribe time, so by the time this runs every
 * seat already points at a word that exists. Ruled by Dann 2026-09-06 in
 * numbering N.112: *"drift retires."*
 *
 * **WHAT IS LEFT FOR IT TO DO, which is why it is not deleted outright.** The
 * queue can change without the text changing, and `handleReset`
 * (`+page.svelte`) is the case: a per-word reset drops that word's stress or ё
 * marks and re-runs the pipeline alone, never `transcribeText`, so no diff is
 * computed and no re-seat runs. The word's syllable division can move under
 * that, and its seats have to read the new text.
 *
 * TWO EVENTS THAT ARE NOT THE SAME EVENT (Dann, 2026-08-13).
 *
 * A RE-DIVISION moves consonants between slots of the same word. The nuclei
 * are the syllables, so they never move, the slot count cannot change, and the
 * singer's decision about WHICH NOTE holds WHICH NUCLEUS still stands. So the
 * text is refreshed in place. A different word at the same position is a
 * different decision and is left alone; `origin.word` is the discriminator,
 * and its own doc comment says why the syllable text and the vowel both fail
 * as tests.
 *
 * NOTHING IS MUTATED. A new map is returned.
 *
 * A pairing stored before `origin.word` existed carries `undefined`, which
 * matches no word and is therefore left exactly as it was stored. That is the
 * pre-existing behaviour and it is deliberate.
 */
export function refreshPairings(map: PairingMap, queue: readonly Slot[]): PairingMap {
	const byOrigin = new Map<string, Slot>();
	for (const s of queue) {
		byOrigin.set(slotKey(s.origin), s);
	}
	const next: PairingMap = {};
	for (const [eventId, p] of Object.entries(map)) {
		if (p.kind !== 'syllable') {
			next[eventId] = p;
			continue;
		}
		const key = slotKey(p.origin);
		const current = byOrigin.get(key);
		const sameWord =
			current !== undefined &&
			p.origin.word !== undefined &&
			current.origin.word === p.origin.word;
		/* N.119b: `|| current.ipa !== p.ipa`. A stress the singer moves by hand
		   changes the slot's IPA (the mark, and the vowel it reduces or
		   restores) and leaves its Cyrillic alone, so this branch never fired
		   and the pairing kept the old stress: the score's IPA row and its
		   Cyrillic acute both went stale. Every writer of a pairing copies
		   `slot.ipa` (`firstPass`, `placeSyllable`, `reseat.ts`,
		   `clitic-seat.ts`), so the slot's is the current one. */
		if (sameWord && (current.cyrillic !== p.cyrillic || current.ipa !== p.ipa)) {
			next[eventId] = pairingFromSlot(current);
			continue;
		}
		next[eventId] = p;
	}
	return next;
}
