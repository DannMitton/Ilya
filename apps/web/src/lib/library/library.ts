/**
 * library.ts — the facade.
 *
 * N.67 step 0. Plain TypeScript: no runes, no Svelte import, no browser API.
 * Everything that can lose a singer's work lives here, which is the whole
 * reason the seam is cut at this line. Vitest runs in node, so all of it is
 * gate-checked; `document.svelte.ts` above it is kept thin enough that what
 * it holds alone is the factory's ordering and the teardown.
 *
 * (Measured 2026-08-16: runes are INERT under this suite. Vitest runs in the
 * `node` environment, so a `.svelte.ts` module is compiled in server mode,
 * where `$state` is a plain assignment and `$effect` compiles to nothing. The
 * addendum's §5 expected `flushSync` to drive effects in a test; it does not,
 * here. Hence: no logic above this file.)
 *
 * NOTHING HERE THROWS TO A CALLER AND NOTHING HERE SWALLOWS. Every path
 * returns an outcome carrying a reason, which is `savePairings`' contract
 * (in `pairings.ts`) generalized to the song, and is what keeps N.27's
 * prohibition satisfied by construction rather than by discipline.
 */
import type { SongMetadata } from '$lib/types';
import type { MetadataField } from '$lib/metadata-provenance';
import type { PairingMap } from '$lib/score/pairings';
import { migrateCorrectionIds, type CorrectionMap } from '$lib/score/correction';
import { BAR_ANSWER_KINDS, barAnswersEmpty, emptyBarAnswers, type BarAnswer, type BarAnswers } from '$lib/score/bar-answers';
import type { KeyChoice } from '@ilya/score-parser';
import { editsFromRows, rowsFromEdits, type GlossEdit } from '$lib/text/gloss-edit';
import type { PluralStore, SourceBytes, StorageDriver } from './driver';
import { requestPersistence as defaultRequestPersistence } from './quota';
import { validateWordMarks, type WordMarkRows } from './word-mark-rows';
import {
	emptyMetadata,
	emptySongRecord,
	RECORD_SCHEMA,
	type FailureReason,
	type GlossRow,
	type LoadResult,
	type OctaveReading,
	type TempoChoice,
	type Outcome,
	type PageProvenance,
	type PoemSource,
	type NamedBy,
	type SongRecord,
} from './types';

/**
 * The per-song state as the PAGE holds it, not as the record stores it. The
 * names are `+page.svelte`'s own, deliberately: see the note in `types.ts`.
 */
export interface SongFields {
	inputText: string;
	metadata: SongMetadata;
	fromScoreFields: ReadonlySet<MetadataField>;
	/** Row 179: a word's edit by language (`text/gloss-edit.ts`); the stored rows carry the language. */
	glossOverrides: ReadonlyMap<string, GlossEdit>;
	glossAnchors: ReadonlyMap<string, string>;
	openSyllabification: boolean;
	pairings: PairingMap;
	/** N.92, hand corrections to a page read. Keyed by event id, like pairings. */
	corrections: CorrectionMap;
	/**
	 * N.160 step 3: the text the seats describe. Never absent on the page: a
	 * record without one describes its own poem (`SongRecord.seatedText`).
	 */
	seatedText: string;
	/** N.94: the key the singer chose, or null for as printed (`SongRecord.transposition`). */
	transposition: KeyChoice | null;
	/** Row 47 and row 127: 'as-written', 'bass', 'ottava', or null for "for your range" (`SongRecord.octaveReading`). */
	octaveReading: OctaveReading | null;
	/** Row 144: whether the clef chip has been shown for this song (`SongRecord.clefChipShown`). */
	clefChipShown: boolean;
	/** Row 48: the singer's tempo, or null where the score decides (`SongRecord.tempo`). */
	tempo: TempoChoice | null;
	/** N.135 stage 3: the poet's published text, or '' where none was given (`SongRecord.publishedPoem`). */
	publishedPoem: string;
	/** Row 109: glosses on the poem's own words, key to gloss and key to anchor (`SongRecord.publishedGlosses`). */
	publishedGlosses: ReadonlyMap<string, GlossEdit>;
	publishedGlossAnchors: ReadonlyMap<string, string>;
	/** Poem library, build 1: where the poem came from, or null where it is the singer's own (`SongRecord.poemSource`). */
	poemSource: PoemSource | null;
	/** Corrections slice 3: what the singer answered about the bars to confirm. Never absent on the page; empty means none (`SongRecord.barAnswers`). */
	barAnswers: BarAnswers;
	/** Who gave the song its name, or null where nobody knows (`SongRecord.namedBy`). */
	namedBy: NamedBy | null;
	/** Row 184 (word marks): the Inspector's word marks of both witnesses, as stored rows (`SongRecord.wordMarks`). Empty means none. */
	wordMarks: WordMarkRows;
}

/* ── Record and page state, converted in one place ──────────────── */

export function fieldsFromRecord(record: SongRecord): SongFields {
	const { edits: glossOverrides, anchors: glossAnchors } = editsFromRows(record.glosses);
	const { edits: publishedGlosses, anchors: publishedGlossAnchors } = editsFromRows(record.publishedGlosses ?? []);
	return {
		inputText: record.poem,
		metadata: { ...record.metadata },
		fromScoreFields: new Set(record.fromScore),
		glossOverrides,
		glossAnchors,
		openSyllabification: record.openSyllabification,
		pairings: record.pairings,
		// N.97: THE ONE PLACE A STORED MAP IS RE-KEYED. Every path from a stored
		// record to page state runs through here, and the migration is
		// idempotent, so it costs one pass per load and cannot double-apply. No
		// save site is added: the re-keyed map is written back the next time the
		// document saves for its own reasons.
		corrections: migrateCorrectionIds(record.corrections),
		seatedText: record.seatedText ?? record.poem,
		transposition: record.transposition ?? null,
		octaveReading: record.octaveReading ?? null,
		clefChipShown: record.clefChipShown === true,
		tempo: record.tempo ?? null,
		publishedPoem: record.publishedPoem ?? '',
		publishedGlosses,
		publishedGlossAnchors,
		poemSource: record.poemSource ? { ...record.poemSource } : null,
		barAnswers: record.barAnswers ? copyBarAnswers(record.barAnswers) : emptyBarAnswers(),
		namedBy: record.namedBy ? { ...record.namedBy } : null,
		wordMarks: {
			...(record.wordMarks?.lyrics ? { lyrics: record.wordMarks.lyrics } : {}),
			...(record.wordMarks?.poem ? { poem: record.wordMarks.poem } : {}),
		},
	};
}

/**
 * A copy, so the page's state and the stored record never share an answer object. It also writes each key as the bar's canonical
 * number, `String(Number(key))`, so "007" and "7" are one bar (integration step 7g). WHAT IT CHECKS: nothing; WHY: a key that is
 * the same bar written two ways would keep two answers for one bar; WHEN TWO KEYS NAME ONE BAR the later one in object order replaces
 * the earlier, as "the last answer replaces" says. It relates to `validateRecord`, which normalises the same way on load.
 */
function copyBarAnswers(answers: BarAnswers): BarAnswers {
	const bars: Record<string, BarAnswer> = {};
	for (const [key, a] of Object.entries(answers.bars)) bars[String(Number(key))] = { kind: a.kind, fingerprint: a.fingerprint };
	return { bars, ...(answers.putAway === true ? { putAway: true as const } : {}) };
}

/**
 * The optional song fields. `validateRecord` checks them one by one, so a key named here is never carried through raw (any other unnamed
 * key is: the rollback patch); `recordFromFields` drops the stored copy of each and writes it back only while it says something.
 *
 * A field missing here does not compile. A new one also needs its line in `validateRecord`, `SongFields`, `fieldsFromRecord`,
 * `recordFromFields`, and `document.svelte.ts`; `record-round-trip.test.ts` fails until it has them all (N.204, entry 10).
 */
type OptionalField = { [K in keyof SongRecord]-?: Record<never, never> extends Pick<SongRecord, K> ? K : never }[keyof SongRecord];
const OPTIONAL_FIELDS = Object.keys({
	seatedText: true,
	transposition: true,
	octaveReading: true,
	clefChipShown: true,
	tempo: true,
	publishedPoem: true,
	publishedGlosses: true,
	poemSource: true,
	barAnswers: true,
	wordMarks: true,
	namedBy: true,
} satisfies Record<OptionalField, true>) as OptionalField[];

/** A gloss row worth keeping: its key, its text, and the word it was made on, which is never blank. */
function isGlossRow(row: unknown): row is GlossRow {
	return Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'string' && typeof row[2] === 'string' && row[2] !== '';
}

/**
 * The rows are built the way `persistGlosses` builds them in `+page.svelte`,
 * including the missing-anchor fallback to the empty string, so what step 0
 * writes is what today writes.
 */
export function recordFromFields(base: SongRecord, fields: SongFields): SongRecord {
	// N.160 step 3. Stored only while it differs from the poem, so it is
	// dropped from `base` first and put back only then.
	// N.94, the same shape: stored only while the singer has chosen a key.
	// Row 47, the same shape: stored only while the singer has chosen as written. Row 144's chip flag likewise, only while true.
	// N.135 stage 3, the same shape: stored only while the poem is not empty.
	const rest = { ...base };
	for (const field of OPTIONAL_FIELDS) delete rest[field];
	const glosses = rowsFromEdits(fields.glossOverrides, fields.glossAnchors);
	return {
		...rest,
		poem: fields.inputText,
		metadata: { ...fields.metadata },
		fromScore: [...fields.fromScoreFields],
		glosses,
		openSyllabification: fields.openSyllabification,
		pairings: fields.pairings,
		corrections: fields.corrections,
		...(fields.seatedText !== fields.inputText ? { seatedText: fields.seatedText } : {}),
		...(fields.transposition ? { transposition: { ...fields.transposition } } : {}),
		...(fields.octaveReading ? { octaveReading: fields.octaveReading } : {}),
		...(fields.clefChipShown ? { clefChipShown: true } : {}),
		...(fields.tempo ? { tempo: { ...fields.tempo } } : {}),
		...(fields.publishedPoem !== '' ? { publishedPoem: fields.publishedPoem } : {}),
		...(fields.publishedGlosses.size > 0
			? { publishedGlosses: rowsFromEdits(fields.publishedGlosses, fields.publishedGlossAnchors) }
			: {}),
		// Poem library, build 1, the same shape: stored only while the poem is, or was, a library poem.
		...(fields.poemSource ? { poemSource: { ...fields.poemSource } } : {}),
		// Corrections slice 3, the same shape: stored only while there is an answer, or the line is put away.
		...(barAnswersEmpty(fields.barAnswers) ? {} : { barAnswers: copyBarAnswers(fields.barAnswers) }),
		// Stored only while it speaks of the name the song has.
		...(fields.namedBy && fields.namedBy.name === base.name ? { namedBy: { ...fields.namedBy } } : {}),
		// Row 184 (word marks), the same shape: stored only while a witness has a row. `base`'s copy was dropped above, so a song whose marks
		// were all removed does not keep the old rows (Fable's amendment 7).
		...(fields.wordMarks.lyrics?.length || fields.wordMarks.poem?.length
			? {
					wordMarks: {
						...(fields.wordMarks.lyrics?.length ? { lyrics: fields.wordMarks.lyrics } : {}),
						...(fields.wordMarks.poem?.length ? { poem: fields.wordMarks.poem } : {}),
					},
				}
			: {}),
	};
}

/* ── Validation ─────────────────────────────────────────────────── */

/** The beat units `resolveTempo` knows (`feltBeatInWholes`), which a stored tempo may name. */
const TEMPO_UNITS: readonly string[] = ['whole', 'half', 'quarter', 'eighth', '16th', '32nd'];

const NAME_GIVERS: readonly NamedBy['by'][] = ['singer', 'piece', 'file', 'poem'];

function isStringRecord(value: unknown): value is Record<string, unknown> {
	return !!value && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Force an unknown value into a usable record, field by field.
 *
 * A record that fails here is NOT overwritten and NOT deleted; this returns
 * something the page can run on and reports `malformed`, and step 6 builds the
 * salvage path the design's §4 describes. Per-field rather than all-or-nothing
 * because losing a song's poem to a bad pairing map would be the tool doing the
 * damage it exists to prevent.
 */
export function validateRecord(value: unknown, id: string, now: string): LoadResult {
	const fallback = emptySongRecord(id, now);
	if (!isStringRecord(value)) return { record: fallback, reason: 'malformed', raw: value };

	// A VERSION FROM THE FUTURE, design §4. Read-never: a newer Ilya may carry
	// fields this code has no name for, and reading the ones it recognizes would
	// produce a record that looks whole and is not. The raw value goes back
	// untouched so nothing is lost, and the read-only guard downstream is what
	// keeps it from being written at this version's number.
	if (typeof value.schema === 'number' && value.schema > RECORD_SCHEMA) {
		return { record: fallback, reason: 'newer-schema', raw: value };
	}

	let reason: FailureReason | undefined;
	const malformed = () => {
		reason ??= 'malformed';
	};
	const record = fallback;

	if (typeof value.id === 'string' && value.id !== '') record.id = value.id;
	if (typeof value.name === 'string') record.name = value.name;
	if (typeof value.createdAt === 'string') record.createdAt = value.createdAt;
	if (typeof value.updatedAt === 'string') record.updatedAt = value.updatedAt;
	if (typeof value.poem === 'string') record.poem = value.poem;
	else if (value.poem !== undefined) malformed();

	if (isStringRecord(value.metadata)) {
		const meta = emptyMetadata();
		for (const key of Object.keys(meta) as (keyof SongMetadata)[]) {
			const field = (value.metadata as Record<string, unknown>)[key];
			if (typeof field === 'string') meta[key] = field;
			else if (field !== undefined) malformed();
		}
		record.metadata = meta;
	} else if (value.metadata !== undefined) malformed();

	if (Array.isArray(value.fromScore)) {
		record.fromScore = value.fromScore.filter((f): f is MetadataField => typeof f === 'string' && f in record.metadata);
	} else if (value.fromScore !== undefined) malformed();

	if (Array.isArray(value.glosses)) {
		record.glosses = value.glosses.filter(isGlossRow);
	} else if (value.glosses !== undefined) malformed();

	if (typeof value.openSyllabification === 'boolean') record.openSyllabification = value.openSyllabification;
	else if (value.openSyllabification !== undefined) malformed();

	if (isStringRecord(value.pairings)) record.pairings = value.pairings as PairingMap;
	else if (value.pairings !== undefined) malformed();
	// N.92, additive. A record written before this field simply has none, and
	// `emptySongRecord` has already put `{}` there, so an older song loads
	// whole rather than being called malformed for lacking a field it could
	// not have carried.
	if (isStringRecord(value.corrections)) record.corrections = value.corrections as CorrectionMap;
	else if (value.corrections !== undefined) malformed();
	// N.160 step 3, additive, and its default is ABSENCE, which reads as "the
	// seats describe the poem" (`SongRecord.seatedText`).
	if (typeof value.seatedText === 'string') record.seatedText = value.seatedText;
	else if (value.seatedText !== undefined) malformed();
	// N.94, additive, and its default is ABSENCE, which reads as printed. Two
	// whole numbers in range or nothing: a key the ruler could not have offered
	// is not carried, so a damaged record opens as printed.
	if (isStringRecord(value.transposition)) {
		const { semitones, fifths } = value.transposition as Record<string, unknown>;
		if (
			Number.isInteger(semitones) && Math.abs(semitones as number) <= 6 &&
			Number.isInteger(fifths) && Math.abs(fifths as number) <= 7
		) {
			record.transposition = { semitones: semitones as number, fifths: fifths as number };
		} else malformed();
	} else if (value.transposition !== undefined) malformed();
	// Row 47, additive, and its default is ABSENCE, which reads "for your range".
	// The one allowed value or nothing: anything else is not carried.
	if (value.octaveReading === 'as-written' || value.octaveReading === 'bass' || value.octaveReading === 'ottava') record.octaveReading = value.octaveReading;
	else if (value.octaveReading !== undefined) malformed();
	// Row 144, additive: the chip was shown. `true` or nothing.
	if (value.clefChipShown === true) record.clefChipShown = true;
	else if (value.clefChipShown !== undefined && value.clefChipShown !== false) malformed();
	// Row 48, additive, default ABSENCE (the score decides). A positive finite bpm, a beat unit
	// the seam knows, and dots 0 to 2, or nothing: a tempo the control could not have offered is not carried.
	if (isStringRecord(value.tempo)) {
		const { bpm, beatUnit, beatUnitDots } = value.tempo as Record<string, unknown>;
		if (
			typeof bpm === 'number' && Number.isFinite(bpm) && bpm > 0 &&
			typeof beatUnit === 'string' && TEMPO_UNITS.includes(beatUnit) &&
			Number.isInteger(beatUnitDots) && (beatUnitDots as number) >= 0 && (beatUnitDots as number) <= 2
		) {
			record.tempo = { bpm, beatUnit: beatUnit as TempoChoice['beatUnit'], beatUnitDots: beatUnitDots as number };
		} else malformed();
	} else if (value.tempo !== undefined) malformed();
	// N.135 stage 3, additive, default ABSENCE (no poem given). A string or nothing.
	if (typeof value.publishedPoem === 'string') record.publishedPoem = value.publishedPoem;
	else if (value.publishedPoem !== undefined) malformed();
	// Row 109, additive, default ABSENCE: the glosses' own row shape and filter.
	if (Array.isArray(value.publishedGlosses)) {
		record.publishedGlosses = value.publishedGlosses.filter(isGlossRow);
		if (record.publishedGlosses.length === 0) delete record.publishedGlosses;
	} else if (value.publishedGlosses !== undefined) malformed();
	// Poem library, build 1, additive, default ABSENCE (the poem is the singer's own). The one shape it has,
	// or nothing: a source the card could not have written is not carried, and the poem stays.
	if (isStringRecord(value.poemSource)) {
		const p = value.poemSource as Record<string, unknown>;
		if (
			typeof p.id === 'string' && p.id !== '' && typeof p.work === 'string' && p.work !== '' && typeof p.poemHash === 'string' && p.poemHash !== '' &&
			Number.isInteger(p.start) && (p.start as number) >= 0 && Number.isInteger(p.end) && (p.end as number) > (p.start as number) &&
			typeof p.answered === 'boolean' && typeof p.edited === 'boolean'
		) {
			record.poemSource = { id: p.id, work: p.work, poemHash: p.poemHash, start: p.start as number, end: p.end as number, answered: p.answered, edited: p.edited };
		} else malformed();
	} else if (value.poemSource !== undefined) malformed();
	// Corrections slice 3, additive, default ABSENCE (nothing answered). `publishedGlosses`' two-level rule
	// (amendment 1 of the brief): the field that is not an object is `malformed()`, which costs the song its
	// saves. Inside it, an answer that is not well formed (unknown kind, missing or empty or non-string
	// fingerprint, a bar key that is not a whole number) is dropped and the rest kept, which costs one bar
	// asked again. A `bars` that is not an object, or a `putAway` that is not `true`, is dropped the same way.
	if (isStringRecord(value.barAnswers)) {
		const stored = value.barAnswers as Record<string, unknown>;
		const answers = emptyBarAnswers();
		if (isStringRecord(stored.bars)) {
			for (const [key, a] of Object.entries(stored.bars)) {
				if (!/^\d+$/.test(key) || !isStringRecord(a)) continue;
				const { kind, fingerprint } = a as Record<string, unknown>;
				if (typeof kind === 'string' && (BAR_ANSWER_KINDS as readonly string[]).includes(kind) && typeof fingerprint === 'string' && fingerprint !== '') {
					// Integration step 7g: "007" and "7" are one bar, so the key is written as `String(Number(key))` and the later entry replaces the earlier.
					answers.bars[String(Number(key))] = { kind: kind as BarAnswer['kind'], fingerprint };
				}
			}
		}
		if (stored.putAway === true) answers.putAway = true;
		if (!barAnswersEmpty(answers)) record.barAnswers = answers;
	} else if (value.barAnswers !== undefined) malformed();
	// Row 184 (word marks), additive, default ABSENCE (no marks). Row by row: a row that is not well formed for its kind is dropped alone
	// (`word-mark-rows.ts`), never the song, so this field never calls `malformed()`.
	const wordMarks = validateWordMarks(value.wordMarks);
	if (wordMarks) record.wordMarks = wordMarks;
	// Who gave the name, additive, default ABSENCE (nobody knows). Not well formed: dropped alone, never the song.
	if (isStringRecord(value.namedBy)) {
		const { name, by } = value.namedBy as Record<string, unknown>;
		if (typeof name === 'string' && NAME_GIVERS.includes(by as NamedBy['by'])) record.namedBy = { name, by: by as NamedBy['by'] };
	}

	// THE SOURCE WAS NEVER CARRIED THROUGH, and had not been since N.67 step 1.
	// This function rebuilds the record field by field from `emptySongRecord`,
	// whose `source` is null, and `source` was simply not among the fields it
	// copied. So every load returned a record with no source provenance at all.
	//
	// Two things depended on it and neither could work across a reload:
	//   - N.67 step 4a's chimera warning reads `doc.source?.fingerprint`, which
	//     was therefore always undefined on a fresh load, so `arrivalDecision`
	//     fell through to `attach` and the FIRST upload after any reload could
	//     never warn. It works within one session because the fingerprint is
	//     set in memory by the upload that just happened, which is why the walk
	//     did not catch it.
	//   - N.59 step 7's stored clef and key, which is how this was found.
	//
	// The bytes were never at risk: they live in their own store and are read
	// by `openLibrary`, not by this function.
	if (isStringRecord(value.source)) {
		const src = value.source as Record<string, unknown>;
		if (typeof src.fileName === 'string' && typeof src.contentHash === 'string') {
			record.source = {
				fileName: src.fileName,
				byteLength: typeof src.byteLength === 'number' ? src.byteLength : 0,
				importedAt: typeof src.importedAt === 'string' ? src.importedAt : '',
				contentHash: src.contentHash,
				fingerprint: typeof src.fingerprint === 'string' ? src.fingerprint : '',
				page: validatePage(src.page),
			};
		} else malformed();
	} else if (value.source !== undefined && value.source !== null) malformed();

	// FIELDS A NEWER ILYA WROTE, CARRIED THROUGH UNREAD (2026-12-10, the
	// rollback patch). A newer Ilya adds fields to a song at the same schema
	// (a chosen key, a tempo, the poet's text, word marks). This build does not
	// read them, but it used to drop them, because the record is rebuilt above
	// from `emptySongRecord` and every save writes that record back. A singer
	// who opened a song here after a rollback lost the newer Ilya's work on it.
	// Every key this build does not name is now copied as it was found, so the
	// next save writes it back untouched and the newer Ilya finds it again.
	// On this branch the fields above that `emptySongRecord` leaves absent are
	// named too, so their validated copies are never replaced by the raw value.
	const known = new Set([...Object.keys(fallback), ...OPTIONAL_FIELDS]);
	for (const key of Object.keys(value)) {
		if (!known.has(key)) (record as unknown as Record<string, unknown>)[key] = value[key];
	}

	return reason ? { record, reason, raw: value } : { record };
}

/**
 * N.59 step 7. A stored page's provenance, or null. Anything malformed is
 * dropped to null rather than half-kept: a half-read clef would be read back as
 * a confident answer the singer never gave, and re-asking is the honest
 * failure. The picture itself is unaffected either way.
 */
function validatePage(value: unknown): PageProvenance | null {
	if (!isStringRecord(value)) return null;
	const v = value as Record<string, unknown>;
	const clef = v.clef as Record<string, unknown> | undefined;
	if (!isStringRecord(clef) || typeof clef.sign !== 'string' || typeof clef.line !== 'number') {
		return null;
	}
	if (typeof v.octaveChange !== 'number' || typeof v.fifths !== 'number') return null;
	return {
		clef: { sign: clef.sign, line: clef.line },
		octaveChange: v.octaveChange,
		fifths: v.fifths,
		originalName: typeof v.originalName === 'string' ? v.originalName : '',
		originalHash: typeof v.originalHash === 'string' ? v.originalHash : '',
		staffSpace: Array.isArray(v.staffSpace)
			? v.staffSpace.filter((n): n is number => typeof n === 'number')
			: [],
	};
}

/* ── The facade ─────────────────────────────────────────────────── */

export class Library {
	readonly #driver: StorageDriver;
	readonly #now: () => string;
	readonly #requestPersistence: () => Promise<unknown>;
	#persistenceAsked = false;
	#lastSavedAt: string | null = null;
	/** The stamp of the last save begun, landed or not: a page that goes may never hear (`unsaved.ts`). */
	lastTriedAt: string | null = null;

	constructor(
		driver: StorageDriver,
		now: () => string = () => new Date().toISOString(),
		requestPersistence: () => Promise<unknown> = defaultRequestPersistence,
	) {
		this.#driver = driver;
		this.#now = now;
		this.#requestPersistence = requestPersistence;
	}

	/**
	 * The plural half of the driver, or undefined where there is none.
	 *
	 * N.67 step 4b. The facade holds the driver privately, so this is how the
	 * door reaches list, remove, and find without any caller learning which
	 * driver it is running on. Undefined means "this browser has one song", and
	 * the door renders accordingly rather than offering a control that cannot work.
	 */
	get plural(): PluralStore | undefined {
		return this.#driver.plural;
	}

	/** Never throws. A driver that throws is a failed load, not a crash. */
	async load(id: string): Promise<LoadResult> {
		let found: LoadResult;
		try {
			found = await this.#driver.load(id);
		} catch {
			return { record: emptySongRecord(id, this.#now()), reason: 'read-failed' };
		}
		const validated = validateRecord(found.record, id, this.#now());
		// The driver's own reason wins: "no storage" is a truer account of what
		// happened than "malformed", which is what an empty record looks like.
		const reason = found.reason ?? validated.reason;
		// N.67 step 6. The stored value is carried ONLY where validation failed,
		// which is the one case anything downstream needs it: the export writes
		// it into a binder rather than the rebuilt record, so salvage carries
		// what the singer actually has and not what this code could make of it.
		return reason && validated.raw !== undefined
			? { record: validated.record, reason, raw: validated.raw }
			: { record: validated.record, reason };
	}

	/**
	 * Never throws. `updatedAt` is stamped here, the one place that saves.
	 *
	 * `source` undefined leaves the stored bytes alone, which is every autosave;
	 * a value replaces them and `null` deletes them, in the same transaction as
	 * the record.
	 *
	 * ── THE REPORTING SEAM, AND WHAT N.27 DID WITH IT ──────────────────────
	 *
	 * This method and `load` above are the seam: every write in the library
	 * returns an `Outcome` carrying a `FailureReason`, the page renders that
	 * reason through `notices.ts`, and nothing between the two is allowed to
	 * catch and say nothing. That is what satisfies N.27's prohibition, "do not
	 * add a second silent save site while N.27 is open" (CONTRACT §6), by
	 * construction rather than by discipline.
	 *
	 * **BUILT 2026-10-15 (N.27):** `profileStore.saveStore`, the last
	 * catch-and-drop of its kind in the tree, now returns an `Outcome` with a
	 * `FailureReason` and publishes it to `voice/profile-save.svelte.ts`, which
	 * `drawerNotices` reads. The quota sentence is `storage.quotaFull`.
	 *
	 * **THE PROFILE STAYS WHERE IT WAS.** It is not a song, it does not live in
	 * this vault (design §2.2 leaves `shane.profiles.v2` where it is), and
	 * moving it would be its own step with its own walk.
	 */
	async save(record: SongRecord, source?: SourceBytes | null): Promise<Outcome> {
		const stamped = { ...record, updatedAt: this.#now() };
		this.lastTriedAt = stamped.updatedAt;
		let outcome: Outcome;
		try {
			outcome = await this.#driver.save(stamped, source);
		} catch {
			return { ok: false, reason: 'write-failed' };
		}
		// Design §4: ask to be kept at the FIRST REAL SAVE, not at boot, so the
		// request is attached to the singer having actually made something. Never
		// awaited into the save path: a slow or refused request must not delay
		// or fail a write that already succeeded.
		if (outcome.ok && !this.#persistenceAsked) {
			this.#persistenceAsked = true;
			void this.#requestPersistence();
		}
		if (outcome.ok) this.#lastSavedAt = stamped.updatedAt;
		return outcome;
	}

	/** The bytes of the song's score file, or null where there are none. */
	async loadSource(songId: string): Promise<SourceBytes | null> {
		try {
			return await this.#driver.loadSource(songId);
		} catch {
			return null;
		}
	}

	/**
	 * Write a record back EXACTLY AS IT CAME, with no stamp and no rebuild.
	 *
	 * N.67 step 6, and the ONE write in this class that does not go through
	 * `save`. It exists for a single caller: an import carrying a song that
	 * failed validation in the origin it was exported from. Stamping `updatedAt`
	 * on a damaged record would edit the very thing being preserved, and
	 * rebuilding it through `recordFromFields` would launder the damage into a
	 * record that looks whole and is not.
	 *
	 * IT IS NOT SILENT. The outcome carries a reason like every other write, so
	 * N.27's prohibition holds here too.
	 *
	 * A value that cannot be a record at all is REFUSED rather than coerced: the
	 * songs store keys on `id`, so a value that is not an object, or whose `id`
	 * is not the string the caller asked for, would either fail the put or land
	 * under a key nothing can find again.
	 */
	async salvage(value: unknown, id: string, source?: SourceBytes | null): Promise<Outcome> {
		if (!isStringRecord(value) || value.id !== id) return { ok: false, reason: 'malformed' };
		try {
			return await this.#driver.save(value as unknown as SongRecord, source);
		} catch {
			return { ok: false, reason: 'write-failed' };
		}
	}

	/** The `updatedAt` of the last write this tab made. For the two-tab notice. */
	get lastSavedAt(): string | null {
		return this.#lastSavedAt;
	}
}

/* ── The save cadence ───────────────────────────────────────────── */

/**
 * Design §4.3: a trailing debounce, with a maximum wait so that continuous
 * activity still checkpoints, and an explicit flush for `pagehide`.
 *
 * Plain TypeScript with injected timers so the coalescing rule is tested
 * rather than asserted. The rule: a burst of changes writes ONCE, and a change
 * arriving during a write is never dropped, it schedules the next one.
 */
export const SAVE_DEBOUNCE_MS = 800;
export const SAVE_MAX_WAIT_MS = 5000;

export interface SaveScheduler {
	/** Something changed. */
	schedule(): void;
	/**
	 * Write now if anything is unwritten, and wait until nothing is: an edit made during a
	 * write is waited for too, and a write that was refused is tried once more.
	 */
	flush(): Promise<void>;
	/** Is there unwritten work, a refused write's included? The two-tab rule turns on this answer. */
	isPending(): boolean;
	/** Drop pending timers without writing. */
	dispose(): void;
}

export function createSaveScheduler(
	/** Writes. An answer of `false` means the write was refused, so the work is still unwritten. */
	run: () => Promise<unknown>,
	options: {
		delayMs?: number;
		maxWaitMs?: number;
		setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
		clearTimer?: (handle: ReturnType<typeof setTimeout>) => void;
	} = {},
): SaveScheduler {
	const delayMs = options.delayMs ?? SAVE_DEBOUNCE_MS;
	const maxWaitMs = options.maxWaitMs ?? SAVE_MAX_WAIT_MS;
	const setTimer = options.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
	const clearTimer = options.clearTimer ?? ((handle) => clearTimeout(handle));

	let trailing: ReturnType<typeof setTimeout> | null = null;
	let ceiling: ReturnType<typeof setTimeout> | null = null;
	let dirty = false;
	let refused = false;
	let running: Promise<unknown> | null = null;

	function clearTimers(): void {
		if (trailing !== null) clearTimer(trailing);
		if (ceiling !== null) clearTimer(ceiling);
		trailing = null;
		ceiling = null;
	}

	async function fire(): Promise<void> {
		clearTimers();
		if (!dirty) return;
		if (running) {
			// A write is in flight. Stay dirty; the tail below re-fires.
			await running;
			return;
		}
		dirty = false;
		running = run();
		try {
			refused = (await running) === false;
		} finally {
			running = null;
		}
		// Changed while that write was in flight: write again, or the last
		// edit of a burst would be the one edit that never landed.
		if (dirty) await fire();
	}

	return {
		schedule(): void {
			dirty = true;
			if (trailing !== null) clearTimer(trailing);
			trailing = setTimer(() => void fire(), delayMs);
			ceiling ??= setTimer(() => void fire(), maxWaitMs);
		},
		async flush(): Promise<void> {
			if (refused) dirty = true;
			while (dirty || running) await (running ?? fire());
		},
		isPending(): boolean {
			return dirty || refused || running !== null;
		},
		dispose(): void {
			clearTimers();
			dirty = refused = false;
		},
	};
}

/* ── The chimera warning (N.67 step 4a, Dann's ruling 2026-08-16) ── */

/**
 * Should an arriving score replace this song, or attach to it?
 *
 * BEFORE THIS EXISTED, a second score overwrote the song's title and its stored
 * file in place while the first song's placements survived onto music they were
 * never made for. Measured at `5c9c7f3`: two of five silently landed on notes
 * of the new piece, because event ids are positional. The record became a
 * chimera, and nothing said so.
 *
 * TWO CONDITIONS, BOTH REQUIRED.
 *
 * The fingerprint must differ, which means it is not the same music (§2.4).
 * And at least one stored placement must be orphaned, which is what separates a
 * different piece from a corrected note: correcting a pitch keeps every event's
 * measure and position, so its id survives and nothing is orphaned. That is
 * design §2.4's own promise, that "a singer correcting one wrong note ... is
 * fine", kept exactly.
 *
 * WHY NOT ALSO TEST PITCHES. A transposed edition changes every pitch while
 * keeping every position, and in vocal repertoire that is a common and entirely
 * legitimate re-upload where the placements must survive. A proportion-of-
 * pitches-changed rule fires on it at nearly 100%, indistinguishable from a
 * different piece. The hole this leaves, a different piece whose rhythm matches
 * the old one note for note across a whole score, is an artefact of small test
 * fixtures rather than of real music, and it is named in `STATE.md` rather than
 * closed by a musical rule invented inside a warning dialog.
 */
export function arrivalDecision(input: {
	storedFingerprint: string | null | undefined;
	incomingFingerprint: string;
	orphanCount: number;
}): 'attach' | 'ask' {
	// No stored fingerprint means this song has never had a score, so there is
	// nothing to be different from and nothing to lose.
	if (!input.storedFingerprint) return 'attach';
	if (input.storedFingerprint === input.incomingFingerprint) return 'attach';
	return input.orphanCount >= 1 ? 'ask' : 'attach';
}
