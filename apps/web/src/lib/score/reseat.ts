/**
 * The seats follow the diff (Dann 2026-09-07): *"I expected the mnogo to disappear without affecting the other text
 * underlays."*
 *
 * - Deleting a word vacates its notes and moves nothing else.
 * - An inserted word takes open notes only, and never pushes the tail.
 * - A replaced word takes the notes the old one vacated, which is the two rules above meeting at one spot.
 *
 * Finale slides every later syllable to close the gap. Ilya does not: its singer edits a poem against an engraved line they
 * have already placed, and a deletion that slid ninety seats would undo an afternoon's work.
 *
 * What it does not do:
 *
 * - It never writes `melisma` or `empty`. An undecided note that this pass does not fill stays undecided, and a note it
 *   empties becomes undecided. It touches no `melisma` or `empty` pairing: those are decisions about the music.
 * - It moves seats among notes and never decides what a note may hold: the composer's setting stays authoritative wherever
 *   the divergence is not a clitic fold (Dann 2026-09-04).
 * - It invents no seat for a word that only re-divided. A word whose cleaned text is unchanged but whose syllable count grew
 *   leaves its extra slots for the singer's hand.
 * - It displaces nothing: no seat is pushed off the end of the line by a text edit.
 */
import { pairingFromSlot, slotKey, type PairingMap, type Slot, type SlotOrigin } from './pairings';
import { wordForm } from '$lib/text/gloss-survival';
import { wordKey, type TextDiff } from '$lib/text-diff';

/**
 * The word as `wordGrid` has it. A seat records the word as TRANSCRIBED, where ё has been restored («всё», «дрём»), and the grid of the
 * text being replaced holds it as TYPED or read («все», «дрем»). Compared letter for letter those are two words, so the seat of every
 * restored word was taken for the score's own and stayed behind when the text moved. (Song trial, 2026-12-24, «Островок»: «всё» kept its
 * note, the word after it found one note too few, and the poem's repairs were taken back.)
 */
const typed = (word: string | undefined): string | undefined => word && wordForm(word);

export interface ReseatResult {
	map: PairingMap;
	/** Seats whose word left the poem, so their note went back to undecided. */
	removed: number;
	/** Seats whose word survived and now carry the new transcription's text. */
	refreshed: number;
	/** Slots of a NEW word that this pass gave a note. */
	seated: number;
	/**
	 * Slots of a NEW word that found no open note, and so were left to the
	 * hand. N.113a: the alternative is pushing the tail forward, which Dann
	 * ruled out on 2026-09-07.
	 */
	unseated: number;
	/**
	 * Seats this diff could not speak for, left exactly as they stood: made
	 * from the score's own words, carried in from another score, or stored
	 * before `origin.word` existed.
	 */
	kept: number;
}

/**
 * Where each slot of the current queue sits, by event index.
 *
 * It verifies the word, not only the position. A seat is entered here only when the slot its origin names still exists in the
 * queue and records the same word (`origin.word`; Dann 2026-08-13). `readScoreText` joins a score's whole underlay into one
 * line, so a seat made from the score's own words carries `lineIndex 0` and a running `wordIndex`, which collide with the
 * poem's first line: by position alone, an inserted word would be anchored near the head of the piece.
 *
 * Pairings on event ids this score does not have are absent here, because this walks `eventIds` and not the map: a placement
 * kept from another score can never anchor an insert.
 *
 * Worked out each time, not maintained: `eventIds` is the notes of one song, so it is cheap.
 */
function seatIndex(
	map: PairingMap,
	eventIds: readonly string[],
	bySlot: ReadonlyMap<string, Slot>,
): Map<string, number> {
	const at = new Map<string, number>();
	for (let i = 0; i < eventIds.length; i++) {
		const p = map[eventIds[i]];
		if (p?.kind !== 'syllable') continue;
		const key = slotKey(p.origin);
		const slot = bySlot.get(key);
		if (slot === undefined || typed(slot.origin.word) !== typed(p.origin.word)) continue;
		at.set(key, i);
	}
	return at;
}

/**
 * Re-seat a score's pairings against a poem that has changed.
 *
 * THE THREE RULES, in the order they run, because the order is the behaviour.
 * All three are Dann's, ruled 2026-09-07.
 *
 * 1. **A matched word keeps its notes.** Its seat is re-originated to the
 *    word's new `(line, word)` and its text refreshed from the new queue. This
 *    is what makes an edit in line 1 leave line 4 alone: line 4's words all
 *    matched, so every one of their seats is rewritten to the same note it was
 *    already on.
 * 2. **A removed word's seats go, and NOTHING ELSE MOVES.** The notes it held
 *    go back to undecided where they stand, and every other seat in the piece
 *    is untouched. What those bare notes then DRAW is `vacatedNotes`' rule in
 *    `pairings.ts`, not this pass's: nothing, on both lines.
 * 3. **A new word's slots take the OPEN notes after the word before them.**
 *    An undecided note there is filled; an occupied one is left alone and the
 *    slot goes to the hand, counted in `unseated`. Nothing is ever pushed.
 *
 * A REPLACEMENT NEEDS NO RULE OF ITS OWN. It is rule 2 then rule 3 at the same
 * spot: the removal vacates the old word's notes, and the new word's slots find
 * exactly those notes open and take them, in order, however many or few of them
 * there are.
 *
 * NOTHING IS MUTATED. A new map is returned, matching `refreshPairings`'
 * habit and `clitic-seat.ts`'s.
 */
export function reseatByDiff(
	map: PairingMap,
	line: readonly string[],
	queue: readonly Slot[],
	diff: TextDiff,
	before: readonly (readonly string[])[],
): ReseatResult {
	/* ONE PLACE PER ID (song trial, 2026-12-25, Borodin's «Спящая княжна»). A scan can read one printed note twice, and both have the id of
	   their moment in the bar, so one seat fills both. Walked as two places, the second looked taken by the first's syllable, the rest of
	   the word found no note, and the poem's repairs were all taken back. */
	const eventIds = [...new Set(line)];
	if (diff.unchanged) {
		return { map: { ...map }, removed: 0, refreshed: 0, seated: 0, unseated: 0, kept: 0 };
	}

	const bySlot = new Map<string, Slot>();
	for (const s of queue) bySlot.set(slotKey(s.origin), s);

	/** Whether this seat really describes the poem that is being replaced. */
	const ownedByPoem = (o: SlotOrigin): boolean =>
		o.word !== undefined && typed(before[o.lineIndex]?.[o.wordIndex]) === typed(o.word);

	/* ── 1 and 2: every existing seat is kept-and-refreshed, or lost. ── */
	const next: PairingMap = {};
	/** The notes a removed word stood on: a word typed in its place takes these, and not a held note before them. */
	const vacated = new Set<number>();
	let removed = 0;
	let refreshed = 0;
	let kept = 0;
	for (let i = 0; i < eventIds.length; i++) {
		const id = eventIds[i];
		const p = map[id];
		if (p === undefined) continue;
		if (p.kind !== 'syllable') {
			next[id] = p;
			continue;
		}
		/* A seat this diff cannot speak for is left as it is. The diff describes one poem turning into another, and it can only
		   be applied to a seat that describes the first of those. Three seats fail that test: one made from the score's own
		   words, whose coordinates are `readScoreText`'s single joined line; one carried in from another score by
		   `mergeOnUpload`; and one stored before `origin.word` existed, which cannot be verified. The page prints what the
		   singer decided, and no text edit can speak to a seat the text never made. */
		if (!ownedByPoem(p.origin)) {
			next[id] = p;
			kept++;
			continue;
		}
		const from = wordKey(p.origin.lineIndex, p.origin.wordIndex);
		const to = diff.moved.get(from);
		const slot = to === undefined ? undefined : bySlot.get(`${to}-${p.origin.slotIndex}`);
		if (slot === undefined) {
			/* The word left the poem, or it survived with fewer slots than this
			   seat's ordinal. Either way the thing this note was carrying no
			   longer exists, and the note goes back to UNDECIDED rather than to
			   `empty`, which would be a decision nobody made.

			   THE HOLE STAYS WHERE IT IS. Until N.113a this pushed the index
			   onto a `holes` list and a `closeHole` pass slid the tail down into
			   it, highest first. Dann ruled that out on 2026-09-07: the deletion
			   vacates its own notes and moves nothing else, so there is nothing
			   left to close and nothing left to order. */
			removed++;
			vacated.add(i);
			continue;
		}
		next[id] = pairingFromSlot(slot);
		refreshed++;
	}

	/* Every event id the map held that is NOT on this line is carried across
	   untouched. A correction can delete a note, and a pairing keyed to it
	   outlives the line without being visible on it; dropping it here would
	   destroy a seat that a Restore is about to bring back. */
	for (const [id, p] of Object.entries(map)) {
		if (next[id] === undefined && !eventIds.includes(id)) next[id] = p;
	}

	/* ── 3: the new words take the open places. ─────────────────────── */
	/* The anchor is the last seat of the previous matched word, found by that word's re-keyed origin and verified by its
	   recorded word. `anchorFound` is separate from `anchor`: "no anchor yet" and "the note before the first note" are two
	   different facts, and -1 cannot be both.

	   Ahead of every seat, the target is the first open note below the first poem seat. Replacing the poem's first word is
	   the common way to meet it: the removal vacates the head of the run, and the new word takes those notes back, in order,
	   without the rest of the poem moving. Where the head is fully occupied the slot goes to the hand.

	   With no poem seat at all, nothing is seated: every seat on the line belongs to the score's own words or to another
	   song, so any place this pass could point at would be a guess. */
	/* A WORD TYPED OVER ANOTHER TAKES THAT WORD'S NOTES (2026-12-24). The next
	   open note is a held note where the word before it is sung over several, and
	   a word typed over a misread one landed there, two notes early,
	   leaving the old word drawn beside it. So the notes removed words
	   vacated win, where no seat stands between and there are enough of them for
	   the new syllables that stand together. Where there are not, the words are more
	   than a replacement and take the next notes in order, as before. */
	const isNew = (s: Slot): boolean => diff.added.has(wordKey(s.origin.lineIndex, s.origin.wordIndex));
	const vacatedAfter = (i: number, q: number): number | undefined => {
		const open: number[] = [];
		for (let k = i + 1; k < eventIds.length && next[eventIds[k]]?.kind !== 'syllable'; k++) if (vacated.has(k) && next[eventIds[k]] === undefined) open.push(k);
		let waiting = 0;
		while (q + waiting < queue.length && isNew(queue[q + waiting])) waiting++;
		return waiting <= open.length ? open[0] : undefined;
	};
	let seated = 0;
	let unseated = 0;
	let at = seatIndex(next, eventIds, bySlot);
	let anchor = -1;
	let anchorFound = false;
	for (const [q, slot] of queue.entries()) {
		const here = at.get(slotKey(slot.origin));
		if (here !== undefined) {
			anchor = here;
			anchorFound = true;
			continue;
		}
		if (!diff.added.has(wordKey(slot.origin.lineIndex, slot.origin.wordIndex))) {
			/* An unseated slot of a word that was already in the poem. It was
			   never placed, or it is the second syllable of a word that
			   re-divided into more of them. Neither is this pass's business:
			   the queue and the hand are how a slot finds a note. */
			continue;
		}
		let target: number;
		if (anchorFound) {
			target = vacatedAfter(anchor, q) ?? anchor + 1;
		} else {
			/* The first POEM seat, never the first pairing: a kept seat is not
			   in `at` and so cannot be the head of the run. */
			let first = -1;
			for (const i of at.values()) if (first === -1 || i < first) first = i;
			if (first === -1) {
				unseated++;
				continue;
			}
			let open = vacatedAfter(-1, q) ?? -1;
			for (let i = 0; i < first && open === -1; i++) {
				if (next[eventIds[i]] === undefined) {
					open = i;
					break;
				}
			}
			if (open === -1) {
				unseated++;
				continue;
			}
			target = open;
		}
		if (target >= eventIds.length) {
			unseated++;
			continue;
		}
		/* AN OCCUPIED NOTE IS LEFT ALONE. Ruled by Dann 2026-09-07: an inserted
		   word takes open notes only and never pushes the tail. Until N.113a
		   this called `shiftToEndOfLyric(..., 'forward')` here, which moved
		   every seat from this note to the end of the line and could push the
		   last one off it. The slot goes to the hand instead, which is where an
		   unplaced slot has always gone. */
		if (next[eventIds[target]] !== undefined) {
			unseated++;
			continue;
		}
		next[eventIds[target]] = pairingFromSlot(slot);
		seated++;
		/* A SLOT THIS PASS JUST SEATED IS AN ANCHOR LIKE ANY OTHER, and saying
		   so is what keeps a multi-syllable insert in order. Without it every
		   slot of a head insert re-derived the same head target, so `гор ни ца`
		   came out with its syllables in the wrong places. */
		anchor = target;
		anchorFound = true;
		at = seatIndex(next, eventIds, bySlot);
	}

	return { map: next, removed, refreshed, seated, unseated, kept };
}
