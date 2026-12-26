/**
 * THE OPTIONAL SONG FIELDS, ONE ENTRY EACH: how a stored value is checked, and when a value is stored at all.
 *
 * Every field here is additive, and its default is ABSENCE: a record written before the field has none, and an older song loads
 * whole. `read` answers the checked value, `undefined` where there is nothing to carry, or `MALFORMED` where the stored value could
 * not have been written by Ilya: it is not carried, and the song is reported as damaged. `write` answers the value to store, or
 * `undefined` while the field says nothing.
 *
 * A field missing here does not compile. A new one also needs its type in `types.ts`, its line in `SongFields` and
 * `fieldsFromRecord` (`library.ts`), and its state in `document.svelte.ts`; `record-round-trip.test.ts` fails until it has them all
 * (N.204, entry 10).
 */
import { rowsFromEdits, type GlossRow } from '$lib/text/gloss-edit';
import type { SongFields } from './library';
import type { NamedBy, SongRecord, TempoChoice } from './types';
import { validateWordMarks } from './word-mark-rows';

export function isStringRecord(value: unknown): value is Record<string, unknown> {
	return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** A gloss row worth keeping: its key, its text, and the word it was made on, which is never blank. */
export function isGlossRow(row: unknown): row is GlossRow {
	return Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'string' && typeof row[2] === 'string' && row[2] !== '';
}

/** The beat units `resolveTempo` knows (`feltBeatInWholes`), which a stored tempo may name. */
const TEMPO_UNITS: readonly string[] = ['whole', 'half', 'quarter', 'eighth', '16th', '32nd'];

const NAME_GIVERS: readonly NamedBy['by'][] = ['singer', 'piece', 'file', 'poem'];

type OptionalField = { [K in keyof SongRecord]-?: Record<never, never> extends Pick<SongRecord, K> ? K : never }[keyof SongRecord];

const MALFORMED = Symbol('malformed');

interface FieldRule<T> {
	read(stored: unknown): T | undefined | typeof MALFORMED;
	/** `name` is the name the song has. */
	write(fields: SongFields, name: string): T | undefined;
}

const textOnly = (stored: unknown): string | typeof MALFORMED => (typeof stored === 'string' ? stored : MALFORMED);
const isWholeFrom = (n: unknown, least: number): n is number => Number.isInteger(n) && (n as number) >= least;
const isFilledText = (v: unknown): v is string => typeof v === 'string' && v !== '';

const RULES: { [K in OptionalField]: FieldRule<NonNullable<SongRecord[K]>> } = {
	/** N.160. Absence reads as "the seats describe the poem", so it is stored only while it differs from the poem. */
	seatedText: {
		read: textOnly,
		write: (f) => (f.seatedText !== f.inputText ? f.seatedText : undefined),
	},
	/** N.94. Absence reads as printed. Two whole numbers in range or nothing: a key the ruler could not have offered is not carried. */
	transposition: {
		read: (stored) => {
			if (!isStringRecord(stored)) return MALFORMED;
			const { semitones, fifths } = stored;
			if (!Number.isInteger(semitones) || Math.abs(semitones as number) > 6 || !Number.isInteger(fifths) || Math.abs(fifths as number) > 7) return MALFORMED;
			return { semitones: semitones as number, fifths: fifths as number };
		},
		write: (f) => (f.transposition ? { ...f.transposition } : undefined),
	},
	/** Row 47. Absence reads "for your range". */
	octaveReading: {
		read: (stored) => (stored === 'as-written' || stored === 'bass' || stored === 'ottava' ? stored : MALFORMED),
		write: (f) => f.octaveReading || undefined,
	},
	/** Row 144: the chip was shown. `true` or nothing. */
	clefChipShown: {
		read: (stored) => (stored === true ? true : stored === false ? undefined : MALFORMED),
		write: (f) => (f.clefChipShown ? true : undefined),
	},
	/** The chorus after the soloist's part was brought back. `true` or nothing. */
	keepChorus: {
		read: (stored) => (stored === true ? true : stored === false ? undefined : MALFORMED),
		write: (f) => (f.keepChorus ? true : undefined),
	},
	/** Row 48. Absence: the score decides. A tempo the control could not have offered is not carried. */
	tempo: {
		read: (stored) => {
			if (!isStringRecord(stored)) return MALFORMED;
			const { bpm, beatUnit, beatUnitDots } = stored;
			if (typeof bpm !== 'number' || !Number.isFinite(bpm) || bpm <= 0) return MALFORMED;
			if (typeof beatUnit !== 'string' || !TEMPO_UNITS.includes(beatUnit)) return MALFORMED;
			if (!isWholeFrom(beatUnitDots, 0) || beatUnitDots > 2) return MALFORMED;
			return { bpm, beatUnit: beatUnit as TempoChoice['beatUnit'], beatUnitDots };
		},
		write: (f) => (f.tempo ? { ...f.tempo } : undefined),
	},
	/** N.135 stage 3. Absence: no poem given. */
	publishedPoem: {
		read: textOnly,
		write: (f) => (f.publishedPoem !== '' ? f.publishedPoem : undefined),
	},
	/** Row 109: the glosses' own row shape and filter. */
	publishedGlosses: {
		read: (stored) => {
			if (!Array.isArray(stored)) return MALFORMED;
			const rows: GlossRow[] = stored.filter(isGlossRow);
			return rows.length > 0 ? rows : undefined;
		},
		write: (f) => (f.publishedGlosses.size > 0 ? rowsFromEdits(f.publishedGlosses, f.publishedGlossAnchors) : undefined),
	},
	/** Poem library, build 1. Absence: the poem is the singer's own. A source the card could not have written is not carried, and the poem stays. */
	poemSource: {
		read: (stored) => {
			if (!isStringRecord(stored)) return MALFORMED;
			const { id, work, poemHash, start, end, answered, edited } = stored;
			if (!isFilledText(id) || !isFilledText(work) || !isFilledText(poemHash)) return MALFORMED;
			if (!isWholeFrom(start, 0) || !isWholeFrom(end, start + 1)) return MALFORMED;
			if (typeof answered !== 'boolean' || typeof edited !== 'boolean') return MALFORMED;
			return { id, work, poemHash, start, end, answered, edited };
		},
		write: (f) => (f.poemSource ? { ...f.poemSource } : undefined),
	},
	/** Who gave the name. Absence: nobody knows. Not well formed, it is dropped alone, never the song. Stored only while it speaks of the name the song has. */
	namedBy: {
		read: (stored) => {
			if (!isStringRecord(stored) || typeof stored.name !== 'string') return undefined;
			const by = NAME_GIVERS.find((giver) => giver === stored.by);
			return by && { name: stored.name, by };
		},
		write: (f, name) => (f.namedBy?.name === name ? { ...f.namedBy } : undefined),
	},
	/** Row 184 (word marks). A row that is not well formed for its kind is dropped alone (`word-mark-rows.ts`), never the song. */
	wordMarks: {
		read: (stored) => validateWordMarks(stored) ?? undefined,
		write: ({ wordMarks: { lyrics, poem } }) =>
			lyrics?.length || poem?.length ? { ...(lyrics?.length ? { lyrics } : {}), ...(poem?.length ? { poem } : {}) } : undefined,
	},
};

export const OPTIONAL_FIELDS = Object.keys(RULES) as OptionalField[];

/** The optional fields worth storing for this song, in the order they are written. */
export function optionalFieldsOf(fields: SongFields, name: string): Partial<SongRecord> {
	const written = OPTIONAL_FIELDS.map((key) => [key, RULES[key].write(fields, name)] as const);
	return Object.fromEntries(written.filter(([, value]) => value !== undefined));
}

/** Put each optional field of a stored song that passes its check on `record`. False where one was malformed. */
export function readOptionalFields(stored: Record<string, unknown>, record: SongRecord): boolean {
	let sound = true;
	for (const key of OPTIONAL_FIELDS) {
		if (stored[key] === undefined) continue;
		const value = RULES[key].read(stored[key]);
		if (value === MALFORMED) sound = false;
		else if (value !== undefined) Object.assign(record, { [key]: value });
	}
	return sound;
}
