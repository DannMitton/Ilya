/**
 * What a MusicXML `<direction>` or `<sound>` says of the order and the pace of the music: jumps, tempo numbers, tempo words, and metric
 * modulations (out of `musicxml-parser.ts`).
 */
import { isNoteBase } from './note-values';
import type { Fraction, Measure, MetricModulation, NoteBase, TempoMarking } from './types';
import { childText, directChildren, firstDesc, kids, textOf, type XmlEl } from './xml-el';

// ── Jump-family navigation (§A.78: control flow from <sound> only) ──────────────

/** Accumulator for a measure's `<sound>`-derived jump navigation. */
export type JumpAcc = NonNullable<Measure['jump']>;

/**
 * Read jump navigation attributes from one `<sound>` element into the accumulator.
 * Returns true if any navigation attribute was present. `<sound>` also carries tempo,
 * dynamics, and other playback data read elsewhere; only the control-flow attributes
 * are our concern here.
 */
export function readSoundNav(soundEl: XmlEl, acc: JumpAcc): boolean {
	let found = false;
	const segno = soundEl.getAttribute('segno');
	if (segno) {
		acc.segno = segno;
		found = true;
	}
	const coda = soundEl.getAttribute('coda');
	if (coda) {
		acc.coda = coda;
		found = true;
	}
	if (soundEl.getAttribute('dacapo') === 'yes') {
		acc.daCapo = true;
		found = true;
	}
	const dalsegno = soundEl.getAttribute('dalsegno');
	if (dalsegno) {
		acc.dalSegno = dalsegno;
		found = true;
	}
	const tocoda = soundEl.getAttribute('tocoda');
	if (tocoda) {
		acc.toCoda = tocoda;
		found = true;
	}
	const fine = soundEl.getAttribute('fine');
	if (fine) {
		acc.fine = true;
		found = true;
	}
	if (found && soundEl.getAttribute('time-only') !== null) acc.timeOnly = true;
	return found;
}

/** Printed navigation words ("D.C.", "D.S. al Fine", "To Coda", "Fine", "Coda", …). */
const NAV_WORDS_RE = /\b(d\s*\.?\s*[cs]\s*\.?|da\s+capo|dal\s+segno|to\s+coda|al\s+coda|al\s+fine|fine|coda)\b/i;

/**
 * True when a `<direction>` prints a jump mark: a `<segno>` or `<coda>` glyph, or
 * `<words>` naming a jump. Used only to detect a printed jump with no `<sound>` to
 * make it playable, which the unfolder flags rather than guessing (§A.78).
 */
export function directionHasPrintedJumpMark(direction: XmlEl): boolean {
	for (const dt of directChildren(direction, 'direction-type')) {
		if (directChildren(dt, 'segno').length > 0) return true;
		if (directChildren(dt, 'coda').length > 0) return true;
		for (const w of directChildren(dt, 'words')) {
			if (NAV_WORDS_RE.test(textOf(w))) return true;
		}
	}
	return false;
}

/** What a scan's reader writes into an `<other-direction>` beside a heading whose metronome mark it could not read plainly. */
export const NUMBER_UNREAD = 'metronome mark not read';

export function readsNumberUnread(direction: XmlEl): boolean {
	return directChildren(direction, 'direction-type').some((dt) => directChildren(dt, 'other-direction').some((o) => textOf(o).trim() === NUMBER_UNREAD));
}

export function readTempo(direction: XmlEl, measureIndex: number, cursor: Fraction): TempoMarking | undefined {
	const metronome = firstDesc(direction, 'metronome');
	const soundEl = firstDesc(direction, 'sound');
	let bpm: number | undefined;
	let beatUnit: NoteBase = 'quarter';
	let beatUnitDots = 0;
	if (metronome) {
		const unit = childText(metronome, 'beat-unit');
		if (isNoteBase(unit)) beatUnit = unit;
		beatUnitDots = directChildren(metronome, 'beat-unit-dot').length;
		const per = parseInt(childText(metronome, 'per-minute') || '', 10);
		if (Number.isFinite(per) && per > 0) bpm = per;
	}
	if (bpm === undefined && soundEl) {
		const t = parseFloat(soundEl.getAttribute('tempo') || '');
		if (Number.isFinite(t) && t > 0) bpm = Math.round(t);
	}
	if (bpm === undefined) return undefined;
	const printed = readDirectionWords(direction);
	return {
		measureIndex,
		rhythmicPosition: { fraction: cursor },
		bpm,
		beatUnit,
		beatUnitDots,
		...(printed ? { text: printed } : {}),
	};
}

/**
 * The printed text of a `<direction>`, joining every `<words>` it contains.
 * Returns undefined when the direction prints no words (a bare metronome, a
 * dynamic glyph, a wedge).
 */
export function readDirectionWords(direction: XmlEl): string | undefined {
	const parts: string[] = [];
	for (const dt of directChildren(direction, 'direction-type')) {
		for (const w of directChildren(dt, 'words')) {
			const s = textOf(w).trim();
			if (s) parts.push(s);
		}
	}
	const joined = parts.join(' ').replace(/\s+/g, ' ').trim();
	return joined.length > 0 ? joined : undefined;
}

/**
 * A metric modulation from a `<metronome>` with two `<beat-unit>` children and no
 * `<per-minute>`. Returns undefined for an ordinary numbered mark, which
 * `readTempo` handles, and for anything malformed.
 */
export function readMetricModulation(
	direction: XmlEl,
	measureIndex: number,
	cursor: Fraction,
): MetricModulation | undefined {
	const metronome = firstDesc(direction, 'metronome');
	if (!metronome) return undefined;
	// A numbered mark is not a modulation.
	if (childText(metronome, 'per-minute')) return undefined;

	// Children in document order: beat-unit [beat-unit-dot...] beat-unit [beat-unit-dot...]
	const beats: Array<{ base: NoteBase; dots: number }> = [];
	for (const child of kids(metronome)) {
		if (child.tagName === 'beat-unit') {
			const v = textOf(child).trim();
			if (!isNoteBase(v)) return undefined;
			beats.push({ base: v, dots: 0 });
		} else if (child.tagName === 'beat-unit-dot' && beats.length > 0) {
			beats[beats.length - 1].dots += 1;
		}
	}
	if (beats.length < 2) return undefined;
	return { measureIndex, rhythmicPosition: { fraction: cursor }, from: beats[0], to: beats[1] };
}
