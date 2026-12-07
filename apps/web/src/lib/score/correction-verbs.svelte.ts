/**
 * correction-verbs.svelte.ts — the Correction Station's verbs, and the
 * readings of the taken entry they act on.
 *
 * MOVED OUT OF `+page.svelte` by the audit's phase 4, slice 5, 2026-10-15
 * (`docs/sessions/brief-code-audit-correction-station_r2_2026-09-27.md`,
 * `code-audit-correction-station-map_r1_2026-09-27.md` §4). A move, not a
 * change: every verb, every reading, and every undo sentence are the ones
 * the page held at `14e2ff8` (`+page.svelte:787-854` and `:890-1120`).
 *
 * THE SEAM IS A CLASS, as `UndoHistory` and `CorrectionCursor` are. The only
 * state it owns is the armed duration (`armedBase`, `armedDots`), which is
 * `$state` so the DURATION row stays lit as it was. Everything else belongs
 * to the song document, the cursor, or the score, so the page hands in
 * closures over it and the class never learns where it lives. Under vitest
 * the runes are inert (`document.svelte.ts` records why), so the class is
 * tested as a plain class with a fake `doc`.
 *
 * THE READINGS ARE GETTERS, NOT `$derived` FIELDS, for the reason the cursor
 * gives: a getter reads the same answer under vitest and in the browser,
 * where reading `$state` through it is tracked. The page wraps each one the
 * page itself reads in its own `$derived`, so what depends on them re-runs
 * exactly when it did before the move.
 *
 * `pitchLabel` and the language switch come in as closures (`label`, `word`)
 * because `score/` may not import `voice/` or the page's language state.
 */
import type { GraceNote, NoteBase, ParsedScore, Pitch, SpellingContext, VocalLineEvent } from '@ilya/score-parser';
import { addGrace, isGraceId, toggleGrace, toggleSlash } from './grace-verbs';
import {
	amendsNote,
	clearCorrection,
	currentDuration,
	currentPitch,
	DIGIT_BASE,
	flatPitch,
	naturalPitch,
	neighbourId,
	octavePitch,
	semitonePitch,
	sharpPitch,
	stepAllowed,
	stepPitch,
	settleAgainstRead,
	type SettleField,
	withCorrection,
	type CorrectionMap,
} from './correction';
import {
	arrivalPitch,
	canTie,
	currentTie,
	currentType,
	enterEntry,
	isEnteredId,
	middleLine,
	previousEntry,
	toggleRest,
	toggleTie,
	type Cursor,
} from './entry';
import type { UndoNote } from './undo-history.svelte';
import type { BarlineVerb } from './barline-marks';
import type { BarMap } from './rebar';
import { adoptBarMarks } from './entry-marks';
import type { HeldBar, Through } from './time-signature';
import type { HeldKey, KeySpec } from './key-signature';
import { markAllowed, markDrawn, SINGER_MARKS, writeMark, type SingerMark } from './singer-marks';
import type { MarkCellsModel } from './MarkCells.svelte';
import { drawnAt, pressParens } from './accidental-brackets';

/** The clef in force, as `arrivalPitch` and `middleLine` read it. */
type Clef = { sign: 'G' | 'F' | 'C'; octaveChange?: number };

export interface CorrectionVerbsDeps {
	corrections: () => CorrectionMap;
	setCorrections: (next: CorrectionMap) => void;
	/** The line as the page draws it, corrections applied. */
	line: () => VocalLineEvent[];
	/** The line as the reader read it, before any hand correction. */
	readLine: () => VocalLineEvent[];
	cursor: () => Cursor | null;
	inGap: () => boolean;
	selectedEventId: () => string | null;
	/** N.187: the corrected grace list and the read one. `line` then carries each grace note as a stop (`lineWithGraceStops`). */
	graces?: () => GraceNote[] | undefined;
	readGraces?: () => GraceNote[] | undefined;
	/** The score was read from a scan (`isReadScan`): a scan's unmarked lone grace note draws slashed (N.187), and only measured kinds of the read's marks are drawn (A6). */
	readScan?: () => boolean;
	setCursor: (next: Cursor | null) => void;
	/** Moves the selection off a deleted note (`CorrectionCursor.selectedEventId`). */
	selectEntry: (id: string | null) => void;
	/** The key in force in one measure, from the parsers' per-measure snapshot. */
	keyOf: (measureIndex: number) => SpellingContext['key'];
	/** A7 r2: the score MELODY draws for `line` in another key (`engraveInKey`), or null as printed. The bracket cell reads that drawing (DESK DEFAULT). */
	inKey?: (line: VocalLineEvent[]) => ParsedScore | null;
	clef: () => Clef | undefined;
	label: (p: Pitch) => string;
	/** A string from the table, in the language in force. */
	word: (key: string) => string;
	pushUndo: (note: UndoNote) => void;
	/** The Barline verb the held entry offers, with the corrections it would write (`BarLayer.barlineVerb`); absent: none. */
	barlineVerb?: (id: string) => BarlineVerb | null;
	/** Reading bars and song bars (`BarLayer.bars`): an entry's `entered.measureIndex` is written in reading bars (`entry-marks.ts`); absent: the same. */
	bars?: () => BarMap;
	/** The key signature card's reads and writes (`BarLayer.heldKey`, `.keyWrite`); absent: none. */
	keySignature?: {
		held(id: string): HeldKey | null;
		write(id: string, spec: KeySpec | 'remove'): CorrectionMap | null;
	};
	/** The time signature card's reads and writes (`BarLayer.heldBar`, `.signatureWrite`); absent: none. */
	timeSignature?: {
		held(id: string): HeldBar | null;
		write(id: string, sig: { beats: number; beatType: number }, through: Through, rebar?: boolean): CorrectionMap | null;
	};
}

/** The seven duration words the surface ships, by base (the 32nd and 64th since N.183). */
const DURATION_KEY: Partial<Record<NoteBase, string>> = {
	'64th': 'correct.len64th', '32nd': 'correct.len32nd',
	'16th': 'correct.len16th',
	eighth: 'correct.len8th',
	quarter: 'correct.lenQuarter',
	half: 'correct.lenHalf',
	whole: 'correct.lenWhole',
};

export class CorrectionVerbs {
	/* THE ARMED DURATION, which is what a gap has instead of a selection.
	   Speedy arms a value and types it; the brief asks for a rest "of the lit
	   duration", so something has to be lit when no entry is taken. Tapping a
	   value both arms it and enters it, so the armed value is always the last
	   one the singer used and the row is never lit at nothing. */
	armedBase = $state<NoteBase>('quarter');
	armedDots = $state(0);

	readonly #d: CorrectionVerbsDeps;

	constructor(deps: CorrectionVerbsDeps) {
		this.#d = deps;
	}

	/* ── THE READINGS ─────────────────────────────────────────────────── */

	/** N.187: the taken entry is a grace note. */
	get selectedIsGrace(): boolean {
		return isGraceId(this.#d.graces?.(), this.#d.selectedEventId());
	}

	/** The corrected grace note the taken entry is, or undefined. */
	get selectedGrace(): GraceNote | undefined {
		const id = this.#d.selectedEventId();
		return id ? this.#d.graces?.()?.find((g) => g.id === id) : undefined;
	}

	/**
	 * N.187: what the Grace note and Slash cells need. `mode` is what the Grace note cell does now (add one in a gap, make the taken note a
	 * grace note, make a taken grace note a full note again); the Slash cell shows only on a lone, flagged grace note.
	 */
	get graceCells(): { mode: 'gap' | 'note' | 'grace'; slashable: boolean; slashed: boolean; ongrace: () => void; onslash: () => void } {
		const g = this.selectedGrace;
		const group = g ? (this.#d.graces?.() ?? []).filter((x) => x.principalId === g.principalId && !!x.after === !!g.after) : [];
		const flagged = !!g && g.base !== 'quarter' && g.base !== 'half' && g.base !== 'whole' && g.base !== 'breve';
		return {
			mode: this.#d.inGap() ? 'gap' : g ? 'grace' : 'note',
			slashable: !!g && flagged && group.length === 1,
			slashed: !!g && (g.slash ?? this.#d.readScan?.() ?? false),
			ongrace: this.handleGrace,
			onslash: this.handleGraceSlash,
		};
	}

	/** A6: the four mark cells. A cell is engaged when its mark is DRAWN on the entry in hand, which on a scan is not every mark the reader wrote. */
	get markCells(): MarkCellsModel {
		const ev = this.selectedEvent;
		const at = { inGap: this.#d.inGap(), grace: this.selectedIsGrace, rest: this.selectedIsRest };
		const scan = this.#d.readScan?.() ?? false;
		return {
			marks: SINGER_MARKS.map((mark) => ({ mark, on: !at.inGap && !!ev && markDrawn(ev, mark, scan), enabled: !!ev && markAllowed(mark, at) })),
			onmark: this.handleMark,
			// A7: the bracket cell rides in this model, so the page passes nothing new. Engaged where the note draws a bracketed sign.
			parens: { on: this.#parensAllowed && this.#drawnHere()?.now === 'parens', enabled: this.#parensAllowed, onpress: this.handleParens },
		};
	}

	/** A7: the bracket cell acts on a full note: not in a gap, on a rest, or on a grace note (`markAllowed`'s tests). */
	get #parensAllowed(): boolean {
		return !this.#d.inGap() && !!this.selectedEvent && !this.selectedIsRest && !this.selectedIsGrace;
	}

	/**
	 * A7: what the taken note's accidental draws now, and with no bracket record (`accidental-brackets.ts`). A7 r2 (DESK DEFAULT): where MELODY
	 * is drawn in another key, the walk is over THAT line, its print dropped and its keys moved (`inKey`), so the cell's lit state and one press
	 * match what the singer sees. The record is kept by id, so it rides through `engraveInKey` (`withoutPrint` keeps the form).
	 */
	#drawnHere(): ReturnType<typeof drawnAt> {
		const id = this.#d.selectedEventId();
		if (!id) return undefined;
		const graces = new Set((this.#d.graces?.() ?? []).map((g) => g.id));
		const line = this.#d.line();
		const drawn = this.#d.inKey?.(line) ?? null;
		if (!drawn) return drawnAt(line, graces, (m) => this.#d.keyOf(m)?.fifths ?? 0, id);
		const fifths = new Map(drawn.measures.map((m) => [m.index, m.keySignature.fifths]));
		return drawnAt(drawn.vocalLine, graces, (m) => fifths.get(m) ?? 0, id);
	}

	get selectedEvent(): VocalLineEvent | undefined {
		const id = this.#d.selectedEventId();
		return id ? this.#d.line().find((ev) => ev.id === id) : undefined;
	}

	/** The pitch a note entered at the bar would arrive at. */
	get arrival(): Pitch {
		const cursor = this.#d.cursor();
		return cursor
			? arrivalPitch(this.#d.line(), cursor, this.#d.clef())
			: middleLine(this.#d.clef());
	}

	/** The entry the bar follows, which the gap sentence and PITCH label name. */
	get gapAnchor(): VocalLineEvent | null {
		const cursor = this.#d.cursor();
		return cursor ? previousEntry(this.#d.line(), cursor) : null;
	}

	get selectedLabel(): string | null {
		const ev = this.selectedEvent;
		if (!ev) return null;
		const p = currentPitch(ev, this.#d.corrections());
		return p ? this.#d.label(p) : null;
	}

	get selectedBase(): NoteBase | null {
		const ev = this.selectedEvent;
		return ev ? currentDuration(ev, this.#d.corrections()).base : null;
	}

	get selectedDots(): number {
		const ev = this.selectedEvent;
		return ev ? currentDuration(ev, this.#d.corrections()).dots : 0;
	}

	get selectedDotted(): boolean {
		return this.selectedDots > 0;
	}

	/* THE PER-NOTE RESTORE, back by Dann's ruling of 2026-08-27 and re-homed
	   into the shared surface, so both containers carry it. It clears every
	   correction on ONE note at once, which the named Undo pill cannot do: the
	   pill reverses the LAST verb, and this reverses all of them on one entry.

	   IT IS OFFERED ONLY WHERE THERE IS SOMETHING TO RESTORE TO. A hand-entered
	   entry's record IS the entry, so clearing it would delete the note rather
	   than restore it, and Delete is the verb for that and says so. The test is
	   therefore a correction on an entry the READ still carries. */
	get restoreAvailable(): boolean {
		const id = this.#d.selectedEventId();
		return !this.#d.inGap() && !!id && amendsNote(this.#d.corrections()[id]) && !isEnteredId(id);
	}

	/** The bar the held note sits in, for the time signature card (QUEUE row 138, T1); null in a gap or with nothing held. */
	get heldBar(): HeldBar | null {
		const id = this.#d.selectedEventId();
		return !this.#d.inGap() && id && !this.selectedIsGrace ? (this.#d.timeSignature?.held(id) ?? null) : null;
	}

	/** The bar the held note sits in, for the key signature card (N.192); null in a gap, on a grace note, or with nothing held. */
	get heldKey(): HeldKey | null {
		const id = this.#d.selectedEventId();
		return !this.#d.inGap() && id && !this.selectedIsGrace ? (this.#d.keySignature?.held(id) ?? null) : null;
	}

	/** The Barline verb the held note offers (QUEUE row 138): Add where the next entry is in its bar, Remove where it opens the next; null where neither. */
	get barline(): BarlineVerb | null {
		const id = this.#d.selectedEventId();
		return !this.#d.inGap() && id && !this.selectedIsGrace ? (this.#d.barlineVerb?.(id) ?? null) : null;
	}

	/** Whether the taken entry may start a tie: Gould's conditions, in code. */
	get tieAvailable(): boolean {
		const id = this.#d.selectedEventId();
		return !this.#d.inGap() && !!id && !this.selectedIsGrace && canTie(this.#d.line(), this.#d.corrections(), id);
	}

	get selectedIsRest(): boolean {
		const ev = this.selectedEvent;
		return ev ? currentType(ev, this.#d.corrections()) === 'rest' : false;
	}

	get selectedTied(): boolean {
		const ev = this.selectedEvent;
		return ev ? currentTie(ev, this.#d.corrections()) : false;
	}

	durationWord = (base: NoteBase): string => {
		const key = DURATION_KEY[base];
		return key ? this.#d.word(key) : base;
	};

	/* ── THE VERBS. Arrow fields, so the page can hand them to a component
	   as they are, without a wrapper to keep `this`. ───────────────────── */

	#correct(change: Parameters<typeof withCorrection>[2]): void {
		const id = this.#d.selectedEventId();
		if (!id) return;
		const written = Object.keys(change).filter((k): k is SettleField => ['pitch', 'base', 'dots', 'type', 'tied'].includes(k));
		this.#d.setCorrections(settleAgainstRead(withCorrection(this.#d.corrections(), id, change), id, this.#readOf(id), written));
	}

	/** The event as the reader read it, or undefined for a note the singer entered and for a grace stop. */
	#readOf(id: string): VocalLineEvent | undefined {
		return this.#d.readLine().find((e) => e.id === id);
	}

	handleStep = (direction: 1 | -1): void => {
		const ev = this.selectedEvent;
		const p = ev && currentPitch(ev, this.#d.corrections());
		const next = p && stepPitch(p, direction);
		if (!p || !next || !stepAllowed(p, next)) return;
		this.#d.pushUndo({ kind: 'change', from: this.#d.label(p), to: this.#d.label(next) });
		this.#correct({ pitch: next });
	};

	handleOctave = (direction: 1 | -1): void => {
		const ev = this.selectedEvent;
		const p = ev && currentPitch(ev, this.#d.corrections());
		const next = p && octavePitch(p, direction);
		if (!p || !next || !stepAllowed(p, next)) return;
		this.#d.pushUndo({ kind: 'change', from: this.#d.label(p), to: this.#d.label(next) });
		this.#correct({ pitch: next });
	};

	/* N.92 slice 2. The context the spelling policy reads: the key in force in
	   this note's own measure, and the note before it in the line.

	   THE KEY COMES FROM THE MEASURE, not from the score's first key
	   signature, so a mid-score change of key spells the notes after it
	   correctly. `Measure.keySignature` is snapshotted per measure by the
	   parsers, which is what makes that a lookup rather than a scan.

	   The previous note is read by the policy ONLY where a score carries no key
	   at all. It is passed anyway, because working it out here costs one
	   lookup and leaves the policy with everything its own fallback needs. */
	#spellingContextFor(ev: VocalLineEvent): SpellingContext {
		const key = this.#d.keyOf(ev.measureIndex);
		const readLine = this.#d.readLine();
		const previousId = neighbourId(readLine, this.#d.corrections(), ev.id, -1);
		const previousEvent = previousId ? readLine.find((e) => e.id === previousId) : undefined;
		const previous = previousEvent ? currentPitch(previousEvent, this.#d.corrections()) : undefined;
		return { ...(key ? { key } : {}), ...(previous ? { previous } : {}) };
	}

	handleSemitone = (direction: 1 | -1): void => {
		const ev = this.selectedEvent;
		const p = ev && currentPitch(ev, this.#d.corrections());
		const next = p && ev && semitonePitch(p, direction, this.#spellingContextFor(ev));
		if (!p || !next || !stepAllowed(p, next)) return;
		this.#d.pushUndo({ kind: 'change', from: this.#d.label(p), to: this.#d.label(next) });
		this.#correct({ pitch: next });
	};

	/* The accidental verbs. Cumulative, capped at doubles, and the policy is
	   NOT consulted: a spelling the singer chose by hand is the answer, and
	   nothing re-spells it afterwards. */
	handleAccidental = (kind: 'flat' | 'natural' | 'sharp' | 'parens'): void => {
		if (kind === 'parens') return this.handleParens();
		const ev = this.selectedEvent;
		const p = ev && currentPitch(ev, this.#d.corrections());
		if (!p) return;
		const next =
			kind === 'flat' ? flatPitch(p) : kind === 'sharp' ? sharpPitch(p) : naturalPitch(p);
		// A capped click returns the same pitch, so the map is left alone and no
		// correction is recorded for a decision that changed nothing. The stack
		// stays out of it for the same reason: a pill offering to reverse a
		// change that never happened would be a lie.
		if (next === p) return;
		this.#d.pushUndo({ kind: 'change', from: this.#d.label(p), to: this.#d.label(next) });
		this.#correct({ pitch: next });
	};

	/** A7 (N.190 part 2): the bracket cell. Brackets the drawn sign, takes the brackets off, or adds a bracketed sign; never the pitch. */
	handleParens = (): void => {
		const ev = this.selectedEvent;
		const drawn = this.#parensAllowed ? this.#drawnHere() : undefined;
		const p = ev && currentPitch(ev, this.#d.corrections());
		if (!ev || !drawn || !p) return;
		const label = this.#d.label(p);
		const on = drawn.now === 'parens';
		this.#d.pushUndo({ kind: 'change', from: on ? `(${label})` : label, to: on ? label : `(${label})` });
		this.#d.setCorrections(pressParens(this.#d.corrections(), ev.id, drawn));
	};

	handleBase = (base: (typeof DIGIT_BASE)[string]): void => {
		const ev = this.selectedEvent;
		const from = ev ? currentDuration(ev, this.#d.corrections()).base : null;
		if (from && from !== base) {
			this.#d.pushUndo({ kind: 'change', from: this.durationWord(from), to: this.durationWord(base) });
		}
		this.#correct({ base });
	};

	handleDot = (): void => {
		const ev = this.selectedEvent;
		if (!ev || this.selectedIsGrace) return;
		const on = currentDuration(ev, this.#d.corrections()).dots > 0;
		this.#d.pushUndo({ kind: 'text', key: on ? 'loupe.undo.dotOff' : 'loupe.undo.dotOn' });
		this.#correct({ dots: on ? 0 : 1 });
	};

	/** A6: one singer's mark on or off, in `handleDot`'s shape: read what is drawn, name the Undo, write and settle the mark. */
	handleMark = (mark: SingerMark): void => {
		const ev = this.selectedEvent;
		if (!ev || this.#d.inGap() || !markAllowed(mark, { inGap: false, grace: this.selectedIsGrace, rest: this.selectedIsRest })) return;
		const scan = this.#d.readScan?.() ?? false;
		const on = markDrawn(ev, mark, scan);
		this.#d.pushUndo({ kind: 'text', key: `loupe.undo.${mark}${on ? 'Off' : 'On'}` });
		this.#d.setCorrections(writeMark(this.#d.corrections(), ev.id, mark, !on, this.#readOf(ev.id), scan));
	};

	handleDeleteNote = (): void => {
		const id = this.#d.selectedEventId();
		if (!id) return;
		// Move the selection off the note before removing it, so the singer is
		// left somewhere rather than nowhere. Forward first, then back, because
		// a run of false positives is usually deleted left to right.
		// The neighbour is found in the line as drawn, for every entry: a grace
		// note and a note the singer entered are not in the read, and the stops
		// the arrow keys walk are the drawn line's.
		const drawn = this.#d.line();
		const next =
			neighbourId(drawn, this.#d.corrections(), id, 1) ??
			neighbourId(drawn, this.#d.corrections(), id, -1);
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.deleted' });
		this.#d.setCorrections(withCorrection(this.#d.corrections(), id, { deleted: true }));
		this.#d.selectEntry(next);
	};

	handleRestoreNote = (): void => {
		const id = this.#d.selectedEventId();
		if (!id || !this.restoreAvailable) return;
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.restored' });
		this.#d.setCorrections(clearCorrection(this.#d.corrections(), id));
	};

	/* ── THE ENTRY GRAMMAR (N.92 slice 3) ────────────────────────────────
	   Speedy under touch. Every one of these acts through `entry.ts`, which is
	   pure and tested, so what this file holds is the wiring and the undo
	   sentence and nothing else. */

	/**
	 * A duration cell. In a gap it ENTERS an entry; on one it re-times it.
	 *
	 * THE ARRIVAL PITCH IS THE RULING, Dann 2026-08-25: a fresh note takes the
	 * previous entry's pitch and the pitch verbs finish it, and where the part
	 * has no previous entry it arrives on the staff's middle line.
	 *
	 * THIS DEPARTS FROM THE SCHEMATIC'S §4 ON PURPOSE. That section reads
	 * Speedy strictly, where a duration typed in a gap with no pitch enters a
	 * REST. The brief of 2026-08-26 rules the other way for this surface: a
	 * duration enters a NOTE at the arrival pitch, and Rest is the cell that
	 * enters a rest. The brief is the later instruction and it is the one
	 * built; the divergence is named in the memo rather than buried.
	 */
	/** Enter at the bar: the measure the entry names is in READING bars, and at the head of a bar the singer made it takes over the bar's marks (`entry-marks.ts`, B5). */
	#enter(c: Cursor, spec: { base: NoteBase; dots: number; pitch?: Pitch }): { map: CorrectionMap; id: string } {
		const bars = this.#d.bars?.();
		let reading: Cursor = c;
		if (c.kind === 'gap' && c.measureIndex !== undefined && bars) {
			/* A song bar can span a reading barline, so `toReading` (the reading bar the song bar BEGINS in) is wrong for a note entered after an anchor
			   that sits in the song bar's later part. Where the anchor stands in the held song bar, write no measure: absent means the anchor's bar
			   (`correction.ts`, `entered.measureIndex`). Convert only at the head caret (lane 47, Fable's amendment 1). */
			const anchor = c.after === null ? undefined : this.#d.line().find((e) => e.id === c.after);
			if (anchor && anchor.measureIndex === c.measureIndex) reading = { kind: 'gap', after: c.after };
			else reading = { ...c, measureIndex: bars.toReading(c.measureIndex) };
		}
		const out = enterEntry(this.#d.corrections(), reading, spec);
		return c.kind === 'gap' ? { ...out, map: adoptBarMarks(out.map, this.#d.line(), c, out.id) } : out;
	}

	handleDurationCell = (base: NoteBase): void => {
		this.armedBase = base;
		const c = this.#d.cursor();
		if (!c || !this.#d.inGap()) {
			this.handleBase(base);
			return;
		}
		const { map, id } = this.#enter(c, { base, dots: this.armedDots, pitch: this.arrival });
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.entered' });
		this.#d.setCorrections(map);
		this.#d.setCursor({ kind: 'entry', id });
	};

	/**
	 * The dot, CUMULATIVE, ruled by Dann 2026-08-27: dot, double dot, none, the
	 * accidental verbs' own grammar. It is an action rather than a state, which
	 * is why it carries no `aria-pressed` reading of "on"; what the entry shows
	 * is on the readout, spelled out.
	 *
	 * IN A GAP IT ARMS the same three states, so the value a fresh entry takes
	 * is the value the row is lit at.
	 */
	handleDotCell = (): void => {
		if (this.#d.inGap()) {
			this.armedDots = (this.armedDots + 1) % 3;
			return;
		}
		const ev = this.selectedEvent;
		if (!ev || this.selectedIsGrace) return;
		const now = currentDuration(ev, this.#d.corrections()).dots;
		const next = (now + 1) % 3;
		this.#d.pushUndo({
			kind: 'text',
			key: next === 1 ? 'loupe.undo.dotOn' : next === 2 ? 'loupe.undo.dotDouble' : 'loupe.undo.dotOff',
		});
		this.#correct({ dots: next });
	};

	/**
	 * Rest. In a gap it enters one; on an entry it converts, both ways.
	 *
	 * ONE VERB, BOTH DIRECTIONS, because the singer's question is the same in
	 * both: is there a sound here. A rest converted back returns the note that
	 * was there rather than the arrival guess, which `entry.ts` remembers.
	 */
	handleRest = (): void => {
		const c = this.#d.cursor();
		if (!c) return;
		if (c.kind === 'gap') {
			const { map, id } = this.#enter(c, { base: this.armedBase, dots: this.armedDots });
			this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.rest' });
			this.#d.setCorrections(map);
			this.#d.setCursor({ kind: 'entry', id });
			return;
		}
		if (this.selectedIsGrace) return;
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.rest' });
		this.#d.setCorrections(toggleRest(this.#d.corrections(), this.#d.line(), c.id, this.arrival, this.#readOf(c.id)));
	};

	/** Tie, on a note whose neighbour can legally take one. */
	handleTie = (): void => {
		const ev = this.selectedEvent;
		if (!ev || !this.tieAvailable) return;
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.tie' });
		this.#d.setCorrections(toggleTie(this.#d.corrections(), ev, this.#readOf(ev.id)));
	};

	/** Barline: add one after the held note, or remove the one that follows it. One Undo step either way. */
	handleBarline = (): void => {
		const v = this.barline;
		if (!v) return;
		this.#d.pushUndo({ kind: 'text', key: v.kind === 'add' ? 'loupe.undo.barlineAdded' : 'loupe.undo.barlineRemoved' });
		this.#d.setCorrections(v.map);
	};

	/**
	 * The Grace note cell and `;`. In a gap it adds one before the next note, at that note's pitch; on a full note it makes it a grace note; on
	 * a grace note it makes it a full note again (the Rest cell's grammar, in both directions).
	 */
	handleGrace = (): void => {
		const c = this.#d.cursor();
		if (!c) return;
		if (c.kind === 'gap') {
			const line = this.#d.line();
			const from = c.after === null ? 0 : line.findIndex((e) => e.id === c.after) + 1;
			const next = line.slice(from).find((e) => e.type === 'note' && !this.#d.corrections()[e.id]?.deleted);
			const pitch = (next && currentPitch(next, this.#d.corrections())) || this.arrival;
			const { map, id } = addGrace(this.#d.corrections(), c.after, pitch);
			this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.graceAdded' });
			this.#d.setCorrections(map);
			this.#d.setCursor({ kind: 'entry', id });
			return;
		}
		const readIds = new Set((this.#d.readGraces?.() ?? []).map((g) => g.id));
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.grace' });
		this.#d.setCorrections(toggleGrace(this.#d.corrections(), c.id, this.selectedIsGrace, readIds));
	};

	/** `/`: a grace note immediately before the taken note or grace note, after any grace notes already before a taken note, selected at once so the pitch keys move it. */
	handleGraceAdd = (): void => {
		const c = this.#d.cursor();
		const ev = this.selectedEvent;
		if (c?.kind !== 'entry' || !ev || this.selectedIsRest) return;
		const order = this.#d.line().filter((e) => e.type !== 'rest' && !this.#d.corrections()[e.id]?.deleted);
		const at = order.findIndex((e) => e.id === ev.id);
		const anchor = at > 0 ? order[at - 1].id : null;
		const { map, id } = addGrace(this.#d.corrections(), anchor, currentPitch(ev, this.#d.corrections()) ?? this.arrival);
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.graceAdded' });
		this.#d.setCorrections(map);
		this.#d.setCursor({ kind: 'entry', id });
	};

	/** The Slash cell: the stroke through a lone grace note's flag. */
	handleGraceSlash = (): void => {
		const g = this.selectedGrace;
		if (!g || !this.graceCells.slashable) return;
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.graceSlash' });
		this.#d.setCorrections(toggleSlash(this.#d.corrections(), g.id, this.graceCells.slashed));
	};

	/** Change the held bar's key from this bar to the next change or to the end, or remove the change the bar opens. One Undo step. */
	handleKeySignature = (spec: KeySpec | 'remove', entryId?: string): void => {
		const id = entryId ?? this.#d.selectedEventId();
		const next = id ? this.#d.keySignature?.write(id, spec) : null;
		if (!next || JSON.stringify(next) === JSON.stringify(this.#d.corrections())) return;
		this.#d.pushUndo({ kind: 'text', key: spec === 'remove' ? 'loupe.undo.keyRemoved' : 'loupe.undo.keyChanged' });
		this.#d.setCorrections(next);
	};

	/** Change the held bar's time signature from this bar to the next change or to the end, keeping the barlines, or re-barring the notes. One Undo step. */
	handleTimeSignature = (sig: { beats: number; beatType: number }, through: Through, entryId?: string, rebar = false): void => {
		const id = entryId ?? this.#d.selectedEventId();
		const next = id ? this.#d.timeSignature?.write(id, sig, through, rebar) : null;
		if (!next || JSON.stringify(next) === JSON.stringify(this.#d.corrections())) return;
		this.#d.pushUndo({ kind: 'text', key: 'loupe.undo.timeSignature' });
		this.#d.setCorrections(next);
	};
}
