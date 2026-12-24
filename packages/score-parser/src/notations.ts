/**
 * What a MusicXML `<note>` prints in its `<notations>` (N.188): fermatas, the
 * articulation marks, and the slur ends, plus the pass that pairs the slur ends
 * over the whole vocal line.
 *
 * MOVED OUT OF `musicxml-parser.ts` (the articulation map and the notations
 * block) to make room under that file's ratchet ceiling without raising it.
 *
 * The reader (`XmlEl`) is the parser's own structural interface, restated here
 * because the parser keeps it module-private. Anything a W3C DOM Element or the
 * test mini-DOM satisfies satisfies this.
 */
import type { Articulation, FermataInfo, ParseWarning, SlurEnd, VocalLineEvent } from './types';

/** A7 (N.190): what one note prints for its accidental, as `VocalLineEvent.accidentalDisplay.print` holds it. */
export type PrintedAccidental = NonNullable<NonNullable<VocalLineEvent['accidentalDisplay']>['print']>;

interface XmlEl {
	readonly tagName: string;
	getAttribute(name: string): string | null;
	readonly children: ArrayLike<XmlEl>;
	readonly textContent: string | null;
}

const kids = (el: XmlEl): XmlEl[] => Array.from(el.children);
const directChildren = (el: XmlEl, tag: string): XmlEl[] => kids(el).filter((c) => c.tagName === tag);

/**
 * N.204 lane 125, step 1: a `<note>` the file does not print (`print-object="no"`) or prints as a cue (`<cue/>`).
 * The parser lets it take its time and adds no event for it. `print-object="no"` on a child (an accidental, a stem,
 * a lyric) is not this rule.
 */
export const isUnprinted = (note: XmlEl): boolean => note.getAttribute('print-object') === 'no' || directChildren(note, 'cue').length > 0;

/** The number a tuplet prints where it is not its `<actual-notes>` (`<tuplet><tuplet-actual><tuplet-number>`): two halves for three quarters are 4:3, printed 2. */
export function printedNumber(note: XmlEl, actual: number): { printed?: number } {
	const down = (els: XmlEl[], tag: string): XmlEl[] => els.flatMap((el) => directChildren(el, tag));
	const text = down(down(down(down([note], 'notations'), 'tuplet'), 'tuplet-actual'), 'tuplet-number')[0]?.textContent;
	const n = parseInt(text ?? '', 10);
	return n > 0 && n !== actual ? { printed: n } : {};
}

/** One warning for the whole file, with the count of hidden or cue notes left out (chord tones apart; no new code: `types.ts` is at its limit). */
export function unprintedNotesWarning(notes: readonly XmlEl[]): ParseWarning[] {
	const n = notes.filter((note) => isUnprinted(note) && directChildren(note, 'chord').length === 0).length;
	return n ? [{ code: 'unrecognised-element', message: `${n} note${n === 1 ? '' : 's'} the file does not print (hidden, or cue size) left out of the vocal line.` }] : [];
}

// ── Articulations (MusicXML uses the same hyphenated names) ─────────

const MARKING_TO_ARTICULATION: Record<string, Articulation> = {
	accent: 'accent',
	'strong-accent': 'strong-accent',
	staccato: 'staccato',
	tenuto: 'tenuto',
	'detached-legato': 'detached-legato',
	staccatissimo: 'staccatissimo',
	'breath-mark': 'breath-mark',
	caesura: 'caesura',
	stress: 'stress',
	unstress: 'unstress',
};

const FERMATA_SHAPES: ReadonlySet<string> = new Set(['normal', 'angled', 'square', 'double-angled', 'double-square']);

/** What one note's `<notations>` blocks carry. */
export interface NoteNotations {
	fermata?: FermataInfo;
	articulations?: Articulation[];
	/** Slur ends in document order; `partnerEventId` is filled later by `pairSlurs`. */
	slurs?: SlurEnd[];
	/** Articulation tags the parser does not map, for the caller's one-time warning. */
	unsupported: string[];
}

/**
 * The slur ends of one `<note>`, in document order. A `continue` is not an end
 * and is skipped; a missing `number` is slur 1, as MusicXML defines it.
 */
export function readSlurEnds(note: XmlEl): SlurEnd[] {
	const out: SlurEnd[] = [];
	for (const notations of directChildren(note, 'notations')) {
		for (const slur of directChildren(notations, 'slur')) {
			const type = slur.getAttribute('type');
			if (type !== 'start' && type !== 'stop') continue;
			const rawNumber = parseInt(slur.getAttribute('number') ?? '', 10);
			const placement = slur.getAttribute('placement');
			out.push({
				type,
				number: Number.isFinite(rawNumber) ? rawNumber : 1,
				...(placement === 'above' || placement === 'below' ? { placement } : {}),
			});
		}
	}
	return out;
}

/**
 * Fermata, articulations, and slur ends from a note's `<notations>` blocks.
 *
 * A FERMATA ON A REST IS KEPT (N.188): it used to be read on notes only. An
 * inverted fermata (`type="inverted"`) fills `FermataInfo.placement` with
 * `'below'`; an upright one is the default and leaves it unset, so a fermata
 * without a shape or an inversion is still the bare `{}` it has always been.
 *
 * SLUR ENDS ARE NEVER KEPT ON A REST: the caller drops them with a warning.
 */
export function readNoteNotations(note: XmlEl): NoteNotations {
	const out: NoteNotations = { unsupported: [] };
	for (const notations of directChildren(note, 'notations')) {
		const fermata = directChildren(notations, 'fermata')[0];
		if (fermata && !out.fermata) {
			const shape = (fermata.textContent ?? '').trim();
			out.fermata = {
				...(FERMATA_SHAPES.has(shape) ? { shape: shape as NonNullable<FermataInfo['shape']> } : {}),
				...(fermata.getAttribute('type') === 'inverted' ? { placement: 'below' as const } : {}),
			};
		}
		const artBlock = directChildren(notations, 'articulations')[0];
		if (artBlock) {
			for (const art of kids(artBlock)) {
				const mapped = MARKING_TO_ARTICULATION[art.tagName];
				if (mapped) (out.articulations ??= []).push(mapped);
				else out.unsupported.push(art.tagName);
			}
		}
	}
	const slurs = readSlurEnds(note);
	if (slurs.length > 0) out.slurs = slurs;
	return out;
}

/**
 * Pair the slur ends over the WHOLE vocal line, after the tie pass, and store
 * each end's partner on it (`SlurEnd.partnerEventId`). Returns whether any slur
 * found its partner, which is `ParsedScore.carriesPrintedSlurs`.
 *
 * WHY THE PARSER AND NOT THE RENDERER. Every system is rendered from a slice
 * holding its own measures only, so a slur that crosses a system break has one
 * end in each of two renders. Only a pass over the whole line can say whether
 * the other end exists.
 *
 * THE POLICY, for reader output that is not tidy (homr writes the staff as the
 * slur `number`, so every voice slur arrives as number 1):
 *  - a start of a number already open ABANDONS the open one (one warning) and
 *    opens the new; the abandoned end stays on its event, unpaired;
 *  - a stop with nothing open is dropped from pairing (one warning);
 *  - a slur whose two ends land on one note is left unpaired and draws nothing,
 *    with no warning: it is what a grace-note slur becomes once the parser has
 *    moved its ends onto the one kept note (A.2a);
 *  - a start never closed is left unpaired (one warning).
 * The ends stay on the events either way, so the data says what was printed
 * and the renderer draws only the paired ones.
 */
export function pairSlurs(vocalLine: readonly VocalLineEvent[], warnings: ParseWarning[]): boolean {
	const open = new Map<number, { end: SlurEnd; ev: VocalLineEvent }>();
	let paired = false;
	const warn = (message: string, ev: VocalLineEvent): void => {
		warnings.push({ code: 'slur-ends-unpaired', message, location: { measureIndex: ev.measureIndex, eventId: ev.id } });
	};
	for (const ev of vocalLine) {
		if (!ev.slurs) continue;
		for (const end of ev.slurs) {
			const was = open.get(end.number);
			if (end.type === 'start') {
				if (was) warn(`Slur ${end.number} starts again before it stopped; the earlier start is abandoned.`, ev);
				open.set(end.number, { end, ev });
				continue;
			}
			if (!was) {
				warn(`Slur ${end.number} stops with no start open; the stop is dropped.`, ev);
				continue;
			}
			open.delete(end.number);
			if (was.ev === ev) continue; // both ends on one note: nothing to draw
			was.end.partnerEventId = ev.id;
			end.partnerEventId = was.ev.id;
			paired = true;
		}
	}
	for (const { end, ev } of open.values()) warn(`Slur ${end.number} starts and never stops; the start is left unpaired.`, ev);
	return paired;
}

// ── The printed accidental (A7, N.190) ──────────────────────────────

/**
 * The signs the renderer draws, by MusicXML's `<accidental>` value, as the alteration each one shows. The last four
 * are other spellings of the same five: two sharps side by side is a double sharp, `double-flat` is a common
 * misspelling of `flat-flat`, and the cancelling natural of the older style (♮♯, ♮♭) adds no alteration of its own.
 */
const PRINTED_ALTER: Record<string, number> = {
	sharp: 1, flat: -1, natural: 0, 'double-sharp': 2, 'flat-flat': -2,
	'sharp-sharp': 2, 'double-flat': -2, 'natural-sharp': 1, 'natural-flat': -1,
};

/**
 * The sign one `<note>` prints (A7, N.190; Dann 2026-10-19 and 2026-12-07): a bare or a
 * parenthesized sign (`parentheses="yes"`), or `'none'`. `print-object="no"` prints nothing.
 * `bracket`, `cautionary`, and `editorial` change nothing drawn. A value outside the five
 * alterations (the quarter tones, the arrows) is read as no sign, with a warning.
 */
export function readPrintedAccidental(note: XmlEl, warnings: ParseWarning[], measureIndex: number, eventId: string | undefined): PrintedAccidental {
	const el = directChildren(note, 'accidental')[0];
	if (!el || el.getAttribute('print-object') === 'no') return 'none';
	const value = (el.textContent ?? '').trim();
	const alter = PRINTED_ALTER[value];
	if (alter === undefined) {
		warnings.push({ code: 'unrecognised-element', message: `Accidental '${value}' is not one Ilya draws; the note takes the accidental rule.`, location: { measureIndex, ...(eventId !== undefined ? { eventId } : {}) } });
		return 'none';
	}
	return { alter, parens: el.getAttribute('parentheses') === 'yes' };
}

/**
 * A7 (N.190), after the whole part is read: where the part prints no sign at all (a scan,
 * a file that prints none), no note keeps a mark, so every note takes the accidental rule
 * whole. Where it prints one, every note keeps its own: its sign, or `'none'`.
 */
export function unmarkUnprintedPart(vocalLine: VocalLineEvent[], graces: Array<{ print?: PrintedAccidental }> = []): void {
	if (vocalLine.some((ev) => typeof ev.accidentalDisplay?.print === 'object') || graces.some((g) => typeof g.print === 'object')) return;
	for (const ev of vocalLine) delete ev.accidentalDisplay;
	for (const g of graces) delete g.print;
}
