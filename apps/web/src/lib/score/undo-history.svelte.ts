/**
 * The named Undo and Redo of the Corrections panel.
 *
 * The stacks are `$state`, because the page reads them for the pills' labels. The state an entry saves belongs to the song
 * document and the cursor, so the page hands in `read` and `write`.
 *
 * The stacks live in memory only. Corrections are the one stored diff, so a reload arrives with the singer's corrections and
 * an empty stack.
 *
 * An entry is a snapshot, not an inverse. `withCorrection`, `clearCorrection`, and the two shift functions all return new
 * maps, so the previous reference is a complete record of the state before the verb.
 *
 * The pill's sentence is composed when it is drawn, so a singer who changes language reads it in the new one. Every verb
 * pushes, wherever it was pressed: one stack serves every surface.
 */
import type { CorrectionMap } from './correction';
import type { PairingMap } from './pairings';

export type UndoNote = { kind: 'text'; key: string } | { kind: 'change'; from: string; to: string };

/** The state one entry saves and restores. */
export interface UndoState {
	corrections: CorrectionMap;
	pairings: PairingMap;
	/* THE WHOLE CURSOR, not half of it. N.92 slice 3 gave the bar a second
	   place to stand, and an undo that restored only `selected` set it to
	   null while leaving `gapAfter` alone, which is no cursor at all: the
	   effect that keeps the loupe standing then took it down. MEASURED on
	   the walk: undoing an entry made in a gap dismissed the loupe, because
	   every entry is pushed from a gap and every gap pushes a null
	   selection. */
	/* N.147: THIS FIELD IS NOW WHAT UNDOES A PLACEMENT'S ADVANCE TOO. A
	   placement moves the SELECTION to the next open note
	   (`placeSyllableOnSelected`), where before N.147 it advanced a
	   separate `pairingCursor` that this entry carried on its own. One
	   field now does both jobs, because the selection was always the one a
	   placement's undo had to restore for the OTHER reason above; retiring
	   `pairingCursor` with the note-tap-places gesture cost this entry
	   nothing. */
	selected: string | null;
	gapAfter: string | null | undefined;
	/** Cause 1c. The measure the bar stood in, in a gap; absent reads as the anchor's. */
	gapMeasure?: number;
	/* N.160 step 3. The text these pairings describe. The stack outlives a
	   text edit, so an undo can bring back seats made against an older
	   poem, and the seated text has to come back with them or the next
	   transcription would diff from the wrong text and freeze them. */
	seatedText: string;
	/* N.194 (the Loupe's break button). The Lyrics text, ONLY on an entry that
	   asked for it. Every other verb leaves the text alone, and an undo of one
	   must too: a singer who typed a word after a placement and then undoes the
	   placement keeps the word. An entry that carries the text restores it, and
	   the page writes it back through the path that transcribes. */
	inputText?: string;
}

export interface UndoEntry extends UndoState {
	note: UndoNote;
}

export class UndoHistory {
	undoStack = $state<UndoEntry[]>([]);
	/* THE OTHER HALF, N.111-3b. RULED BY DANN 2026-09-07: "we do not include an
	   Undo/Redo button on the Loupe. We need one."

	   ONE STACK EXTENDED, NOT A SECOND ONE ADDED. Redo is the same snapshot in
	   the other direction: undo restores the entry's state and hands the state
	   it replaced to this stack, redo does the mirror. Nothing here knows what
	   a verb DOES, which is the property that let one stack cover nine verbs
	   and now covers placement too.

	   A NEW ACTION DROPS THE FUTURE. `push` clears this, so the redo pill
	   can never offer to restore a state that branched away. */
	redoStack = $state<UndoEntry[]>([]);

	readonly #read: (withText?: boolean) => UndoState;
	readonly #write: (state: UndoState) => void;

	/**
	 * `read` returns the state as it stands right now, which is what both
	 * directions save, with the Lyrics text when it is asked for; `write` puts a
	 * saved state back.
	 */
	constructor(read: (withText?: boolean) => UndoState, write: (state: UndoState) => void) {
		this.#read = read;
		this.#write = write;
	}

	#snapshot(note: UndoNote, withText = false): UndoEntry {
		return { note, ...this.#read(withText) };
	}

	/* The three verbs are arrow fields so the page can hand them to a
	   component as they are, without a wrapper to keep `this`. */

	push = (note: UndoNote, options?: { inputText?: boolean }): void => {
		this.undoStack = [...this.undoStack, this.#snapshot(note, options?.inputText === true)];
		this.redoStack = [];
	};

	undo = (): void => {
		const top = this.undoStack[this.undoStack.length - 1];
		if (!top) return;
		this.redoStack = [...this.redoStack, this.#snapshot(top.note, top.inputText !== undefined)];
		this.#write(top);
		this.undoStack = this.undoStack.slice(0, -1);
	};

	redo = (): void => {
		const top = this.redoStack[this.redoStack.length - 1];
		if (!top) return;
		this.undoStack = [...this.undoStack, this.#snapshot(top.note, top.inputText !== undefined)];
		this.#write(top);
		this.redoStack = this.redoStack.slice(0, -1);
	};

	/* EMPTIES BOTH STACKS, and writes nothing back. Called by `switchSong`
	   alone (`brief-code-undo-cleared-on-song-switch_r1_2026-09-27.md`): an
	   entry holds one song's maps, and `write` assigns them to whichever
	   document is open, so an undo carried across a switch wrote the outgoing
	   song's corrections and pairings into the incoming one, which then
	   autosaved. Reproduced 2026-09-27 before this was added. */
	clear = (): void => {
		this.undoStack = [];
		this.redoStack = [];
	};
}

/* THE PILL'S SENTENCE IS COMPOSED AT RENDER, and both pills name the SAME
   action: the thing undo would take back, and the thing redo would put
   back. One reader, two stacks. `translate` is the page's `t` in the
   language the singer is in now. */
export function stackLabel(stack: UndoEntry[], translate: (key: string) => string): string | null {
	const top = stack[stack.length - 1];
	if (!top) return null;
	return top.note.kind === 'text' ? translate(top.note.key) : `${top.note.from} → ${top.note.to}`;
}
