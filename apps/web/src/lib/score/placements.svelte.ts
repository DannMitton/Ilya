/**
 * The syllables under the notes as MELODY and the Loupe show them, and the singer's presses that move them. The rules of each press are pure and
 * have their own files (`pairings.ts`, `placement-scope.ts`, `shift-lyrics.ts`, `melisma-runs.ts`). This file joins them to the open song.
 *
 * `doc.pairings` holds the singer's decisions. What is drawn is worked out from it on every change and never stored.
 *
 * A press pushes one undo entry, before it writes, and none where it changes nothing. The entry names what it takes back.
 */
import type { ParsedScore, VocalLineEvent } from '@ilya/score-parser';
import type { SongDocument } from '$lib/library/document.svelte';
import { breakControl } from '$lib/text/break-here';
import type { LineData } from '$lib/types';
import { findCliticFolds, isCliticSeated, readScoreText, seatCliticFolds } from './clitic-seat';
import type { PlacementControls } from './LoupePlacementRow.svelte';
import {
	buildSlotQueue,
	melismaIds,
	nextOpenSyllableTarget,
	placeSyllable,
	refreshPairings,
	shiftToEndOfLyric,
	shiftToNextOpenNote,
	toggleMelisma,
	vacatedNotes,
	type PairingMap,
	type ShiftDirection,
	type Slot,
} from './pairings';
import { clearPlacements, placeFromHere, unplacedSlots, type ClearScope, type PlacementNote } from './placement-scope';
import { rawSlotOf, slotsAsPrinted } from './printed-breaks';
import type { SeatKeeper } from './seat-keeper.svelte';
import { syllableTargetIds } from './sung-notes';
import type { UndoHistory } from './undo-history.svelte';
import type { VersePlace } from './verse-place.svelte';
import { idsOfPlace, pairingsOfPlace, placeOf, placesOf, slotsOfPlace } from './word-line';

export interface PlacementsPage {
	doc(): SongDocument;
	/** Lyrics, transcribed. */
	lines(): LineData[];
	/** The words that the score lends where Lyrics is empty, transcribed (`ShownText.lentLines`). */
	lentLines(): LineData[];
	/** The score as read, as one line of words, or null. */
	readWords(): ParsedScore | null;
	/** The same line with the singer's corrections: a syllable can stand on a note the singer entered. */
	words(): readonly VocalLineEvent[];
	/** The taken note as the score names it, and whether the cursor stands between two notes. */
	selected(): string | null;
	inGap(): boolean;
	take(id: string): void;
	pushUndo: UndoHistory['push'];
	setLyrics(text: string): void;
	/** Lyrics are transcribed now, where typing has not paused yet. */
	transcribeNow(): void;
}

export class Placements {
	#page: PlacementsPage;
	#seats: SeatKeeper;
	#verse: VersePlace;

	constructor(page: PlacementsPage, seats: SeatKeeper, verse: VersePlace) {
		this.#page = page;
		this.#seats = seats;
		this.#verse = verse;
	}

	/** The transcribed words that the syllables belong to: Lyrics, or the ones that the score lends, which is all there is after a reload. */
	readonly lines: LineData[] = $derived.by(() => (this.#page.lines().length > 0 ? this.#page.lines() : this.#page.lentLines()));
	/** Every syllable of the words, in order: Lyrics', or the score's own where Lyrics is empty (Dann 2026-09-04). */
	readonly slots: Slot[] = $derived.by(() => {
		const own = buildSlotQueue(this.lines);
		const words = this.#page.readWords();
		return own.length > 0 || !words ? own : (readScoreText(words, 1)?.queue ?? []);
	});
	/** The same syllables as they are drawn, each word divided where the singer dragged it, else where the score divides it. Whatever is stored is taken from `slots`. */
	readonly #drawn: Slot[] = $derived.by(() => slotsAsPrinted(this.slots, this.#page.readWords(), this.lines, this.#page.doc().lyricsMarks.syllables));
	/** The singer's placements, with the letters of a word that was divided anew. */
	readonly shown: PairingMap = $derived.by(() => refreshPairings(this.#page.doc().pairings, this.#drawn));
	readonly placedCount: number = $derived.by(() => this.slots.length - unplacedSlots(this.slots, this.shown).length);
	/** The notes that may begin a syllable. A tied note only prolongs one (Dann 2026-09-15). */
	readonly targets: string[] = $derived.by(() => syllableTargetIds(this.#page.words()));
	/** The taken note as the placements name it: a repeated note has one name in each verse. */
	readonly note: string | null = $derived.by(() => this.#verse.key(this.#page.selected()));
	/** The verse whose words the Loupe shows. */
	readonly place: number = $derived.by(() => (this.note ? placeOf(this.note) : this.#verse.place));
	readonly #anchor: string | null = $derived.by(() => (this.note && this.targets.includes(this.note) ? this.note : null));

	/**
	 * The notes that draw no syllable, though the file has one there: the rest of a run that a word without a vowel was joined to, a melisma, and a
	 * note that the singer's own edit left open (Dann 2026-09-04, 2026-09-07). Undefined where there are none.
	 */
	readonly blank: ReadonlySet<string> | undefined = $derived.by(() => {
		const { pairings } = this.#page.doc();
		const words = this.#page.readWords();
		const out = new Set<string>(melismaIds(pairings));
		for (const fold of words ? findCliticFolds(words, 1) : [])
			if (isCliticSeated(pairings, fold)) for (const id of fold.blanked) if (!pairings[id]) out.add(id);
		const allPlaced = this.slots.length > 0 && this.placedCount === this.slots.length;
		// One verse at a time: a verse with nothing placed keeps the file's words.
		for (const place of placesOf(this.targets)) for (const id of vacatedNotes(pairings, idsOfPlace(this.targets, place), allPlaced)) out.add(id);
		return out.size > 0 ? out : undefined;
	});

	/** The syllables and placements of the verse the Loupe shows. */
	readonly verseSlots = $derived.by(() => slotsOfPlace(this.#drawn, this.shown, this.place));
	readonly versePairings = $derived.by(() => pairingsOfPlace(this.shown, this.place, new Set(this.targets)));

	get cannotShift(): boolean {
		return this.#anchor === null;
	}

	/** Between two notes there is none to sustain. */
	get cannotSustain(): boolean {
		return this.#page.selected() === null || this.#page.inGap();
	}

	get isMelisma(): boolean {
		return this.note !== null && this.#page.doc().pairings[this.note]?.kind === 'melisma';
	}

	readonly #notes: PlacementNote[] = $derived.by(() => {
		const targets = new Set(this.targets);
		return this.#page
			.words()
			.filter((ev) => ev.type !== 'rest')
			.map((ev) => ({ id: ev.id, measureIndex: ev.measureIndex, target: targets.has(ev.id) }));
	});

	/** Clear placements, Place from here, and the break button, for the Loupe's row. */
	readonly controls: PlacementControls = $derived.by(() => {
		const doc = this.#page.doc();
		const hasSelection = this.#page.selected() !== null;
		return {
			onclear: this.clear,
			onfromhere: this.fromHere,
			hasSelection,
			canClear: Object.keys(doc.pairings).length > 0,
			canFromHere: hasSelection && unplacedSlots(this.slots, doc.pairings).length > 0,
			break: breakControl(
				{ text: doc.inputText, lines: this.#page.lines(), slots: this.slots, pairings: doc.pairings, selectedEventId: this.note, targetIds: this.targets },
				{ push: this.#page.pushUndo, write: this.#page.setLyrics, pairings: () => this.#page.doc().pairings, select: this.#page.take },
			),
		};
	});

	#write(key: string, next: PairingMap): void {
		this.#page.pushUndo({ kind: 'text', key });
		this.#page.doc().pairings = next;
	}

	/** The words, their meanings, and their marks stay. */
	clear = (scope: ClearScope): void => {
		const next = clearPlacements(this.#page.doc().pairings, this.#notes, this.note, scope);
		if (!next) return;
		this.#write('loupe.undo.cleared', next);
		if (scope === 'all') this.#seats.orphaned = 0;
	};

	/**
	 * The remaining syllables, one to an open note, from the taken note on. Where Lyrics still holds the score's own words, each goes to the note it
	 * was printed under instead, on every open note, because counting notes would give a melisma's notes a syllable each.
	 */
	fromHere = (): void => {
		const words = this.#page.readWords();
		if (!words || !this.#page.selected()) return;
		this.#page.transcribeNow();
		let next: PairingMap | null;
		if (this.#seats.holdsScoreWords) next = this.#seats.openNotesFromScore();
		else {
			const placed = placeFromHere(this.#page.doc().pairings, this.#notes, this.note, this.slots);
			next = placed && seatCliticFolds(words, placed);
		}
		if (!next) return;
		this.#page.pushUndo({ kind: 'text', key: 'loupe.undo.placedFromHere' });
		this.#seats.describesCurrentText();
		this.#page.doc().pairings = next;
	};

	/** A tapped syllable goes to the taken note, and the next open note is taken (Dann 2026-09-17). */
	put = (slot: Slot): void => {
		if (!this.note) return;
		const placed = placeSyllable(this.#page.doc().pairings, this.targets, this.note, rawSlotOf(this.slots, slot));
		if (!placed) return;
		const next = nextOpenSyllableTarget(placed, this.targets, this.note);
		this.#write('loupe.undo.placed', placed);
		if (next) this.#page.take(next);
	};

	sustain = (): void => {
		if (!this.note) return;
		const { map, set } = toggleMelisma(this.#page.doc().pairings, this.#verse.reach(this.note, this.targets), this.note);
		this.#write(set ? 'loupe.undo.melisma' : 'loupe.undo.melismaOff', map);
	};

	/** A shift stays in its verse. */
	shift = (scope: 'end' | 'nextOpen', direction: ShiftDirection): void => {
		if (this.#anchor === null) return;
		const reach = this.#verse.reach(this.#anchor, this.targets);
		const from = reach.indexOf(this.#anchor);
		if (from === -1) return;
		const move = scope === 'end' ? shiftToEndOfLyric : shiftToNextOpenNote;
		this.#write('loupe.undo.lyrics', move(this.#page.doc().pairings, reach, from, direction).map);
	};
}
