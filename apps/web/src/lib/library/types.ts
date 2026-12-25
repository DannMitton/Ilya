/**
 * types.ts — the library's record shape.
 *
 * N.67 step 0, the socket. The record is Fable's design §2.2
 * (`docs/sessions/e52-fable-save-design_r1_2026-08-16.md`), schema 1, written
 * out here as types only. Step 0 stores it in today's six localStorage keys
 * through the legacy driver; step 1 puts the same record in IndexedDB.
 *
 * WHY THE DOCUMENT'S FIELD NAMES ARE NOT THE RECORD'S. The record is the
 * stored form and uses the design's names (`poem`, `fromScore`, `glosses`).
 * `SongDocument` keeps the page's own names (`inputText`, `fromScoreFields`,
 * `glossOverrides`, `glossAnchors`) so that step 0's rename inside
 * `+page.svelte` is mechanical and checkable: every touched identifier gains
 * a `doc.` and changes in no other way. The facade converts between the two,
 * in one place, and its conversion is where the tests are.
 */
import type { SongMetadata, SyllableOverride, UserStressOverride, YoToggle } from '$lib/types';
import type { MetadataField } from '$lib/metadata-provenance';
import type { PairingMap } from '$lib/score/pairings';
import type { CorrectionMap } from '$lib/score/correction';
import type { BarAnswers } from '$lib/score/bar-answers';
import type { KeyChoice, NoteBase } from '@ilya/score-parser';

/**
 * Row 48: the singer's own tempo for a song, the choice and never a derivation.
 * A positive finite bpm of a known beat unit, dots 0 to 2. The estimate is
 * derived from the score on every render and is never stored.
 */
export interface TempoChoice {
	bpm: number;
	beatUnit: NoteBase;
	beatUnitDots: number;
}

/**
 * Row 47 and row 127: the stored values of `SongRecord.octaveReading`; absent is "for your range",
 * which draws treble with an 8 below where the line is printed in treble. `'bass'` reads the
 * octave lower and draws it in bass clef. Row 144 adds `'ottava'`: the singer chose treble with
 * an 8 below (what each choice draws on each printed clef is `score/clef-choice.ts`'s table).
 */
export type OctaveReading = 'as-written' | 'bass' | 'ottava';

/**
 * One stored gloss: the word key, the gloss, and the word the gloss was
 * written for. Exactly today's serialized row, the object literal
 * `persistGlosses` passes to `doc.save` in `+page.svelte`, which is what keeps
 * step 0 byte-compatible.
 *
 * ROW 179: a fourth element names the language the singer typed it in. It is
 * ABSENT on every row written before then, and any value that is not `'en'` or
 * `'fr'` reads as absent, never as malformed; an absent one reads as English
 * (`text/gloss-edit.ts`). An older Ilya reads the row unchanged.
 */
export type GlossRow = [key: string, gloss: string, anchorWord: string, language?: 'en' | 'fr'];

/**
 * ROW 184 (WORD MARKS), THE INSPECTOR'S WORD MARKS ON THE SONG, RULED BY DANN 2026-11-09 20:44. One mark on one word:
 * `[key, kind, value, anchor]`. `key` is the word's `"lineIndex-wordIndex"` in the witness's own text (a ё
 * toggle adds `-charIndex`); `value` is the map's value as the page holds it (`spot`'s is the singer's CHOICE,
 * `true` reconstituted and `false` reduced, ruled 22:20, never an inversion of the device-wide setting); `anchor`
 * is the word's clean form, ё folded (`glossAnchorForm`), so a mark never lands on another word. `rhyme`'s value is `true`:
 * the singer set the word's -кий rhyme reading aside (rhyme lane 49); a word with no row keeps the reading the matcher finds.
 */
export type MarkKind = 'stress' | 'yo' | 'syllables' | 'spot' | 'rhyme';
export type MarkValue = UserStressOverride | YoToggle | SyllableOverride | boolean;
export type MarkRow = [key: string, kind: MarkKind, value: MarkValue, anchorWord: string];

/**
 * N.59 step 7, Ruling E: ONE additive field on the source record, carrying
 * everything a photographed page needs to come back without being re-read
 * wrongly or re-asked about.
 *
 * The clef, key, and octave are the singer's own answers (Ruling A). Re-asking
 * on every reload is the tool forgetting, which is the principle N.67 step 2's
 * restore already states.
 *
 * The original's name and hash are here because the RETENTION RULING requires
 * them "whether or not its bytes are kept", and for a photograph the bytes
 * kept are the GREYSCALE INK rather than the file the singer supplied.
 * `contentHash` above keeps its own contract and names the stored bytes; this
 * names what they came from, so the two facts never fight.
 */
export interface PageProvenance {
	clef: { sign: string; line: number };
	octaveChange: number;
	fifths: number;
	/** The file the singer supplied, which is not what is stored. */
	originalName: string;
	/** SHA-256 of the original's bytes. Empty where crypto.subtle was absent. */
	originalHash: string;
	/** Staff-line spacing measured after detection, per page. The floor is 20. */
	staffSpace: number[];
}

/** Design §2.2. `null` until step 2 stores the score's bytes. */
export interface SongSource {
	fileName: string;
	byteLength: number;
	importedAt: string;
	/** SHA-256 of the bytes. A name for immutable bytes, design §2.2. */
	contentHash: string;
	/** SHA-256 of the canonical vocal line, design §2.4. */
	fingerprint: string;
	/** N.59: present only where the score was read off a picture. */
	page?: PageProvenance | null;
}

export interface SongRecord {
	schema: 1;
	id: string;
	/**
	 * Display name. Auto-naming is design §2.3 layer 3 and ships with the
	 * library door, step 4; nothing displays this yet, so nothing fills it.
	 */
	name: string;
	createdAt: string;
	updatedAt: string;
	poem: string;
	metadata: SongMetadata;
	fromScore: MetadataField[];
	glosses: GlossRow[];
	openSyllabification: boolean;
	pairings: PairingMap;
	/**
	 * N.92: the singer's hand corrections to a page read, keyed by event id.
	 *
	 * ADDITIVE, and the same shape as `pairings` beside it, for the same
	 * reason. A page read is rebuilt from the stored BYTES on reload, so
	 * anything the singer fixed by hand has to be a diff applied after the
	 * re-read or it does not survive one. `{}` on every record that predates
	 * this field, which is what `validateRecord` fills in.
	 */
	corrections: CorrectionMap;
	/**
	 * N.160 step 3: THE SEATED TEXT, the poem exactly as it was the last time
	 * the seats were re-seated against it. The re-seat diffs a new poem against
	 * this, so a Clear and a paste, a reload inside the typing pause, or an
	 * edit while the dictionary loads all re-seat instead of freezing
	 * (`memo-n160b-the-approach_r1_2026-09-21.md` s0 and s1).
	 *
	 * OPTIONAL, AND ABSENT MEANS "THE SAME AS `poem`". It is written only while
	 * it differs from the poem (`recordFromFields`), so a song whose seats
	 * describe its poem never carries it and its record does not change. An
	 * older record has none, which reads the same way, and an older Ilya
	 * importing a newer binder drops it (`validateRecord` copies only what it
	 * knows), so no schema bump.
	 */
	seatedText?: string;
	/**
	 * N.94: THE KEY THE SINGER CHOSE on the Transposition ruler, as the two numbers that
	 * fix it (`KeyChoice`). Absent means as printed.
	 *
	 * THE CHOICE, NEVER THE TRANSPOSED SCORE (`CONTRACT.md` §6, do not store
	 * anything derived). The page engraves the new key from the printed score
	 * and this on every render, so the printed score is never altered, which
	 * is how "branch, do not mutate" (2026-08-07) is kept. On the song, beside
	 * `corrections`, because the key is a fact about this song as the singer
	 * sings it, and a switch of song must carry its own.
	 *
	 * OPTIONAL AND ADDITIVE, `seatedText`'s pattern: an older record has none
	 * and reads as printed, and an older Ilya importing a newer binder drops it
	 * (`validateRecord` copies only what it knows), so no schema bump.
	 */
	transposition?: KeyChoice;
	/**
	 * ROW 47, 2026-10-15. THE SINGER'S CHOICE TO READ THIS SONG AS WRITTEN,
	 * where Ilya would otherwise read the voice line an octave down or up to
	 * fit the range they typed (`resolveVocalReadingOctave`). The one stored
	 * value is `'as-written'`; ABSENCE IS THE DEFAULT, "for your range", the
	 * reading Ilya makes when it is not told otherwise.
	 *
	 * THE CHOICE, NEVER THE SHIFT (`CONTRACT.md` §6, store nothing derived):
	 * the shift is worked out again from the typed range on every render, so a
	 * range typed later still applies. On the song because the preference is a
	 * fact about this song as this singer sings it.
	 *
	 * OPTIONAL AND ADDITIVE, `transposition`'s pattern: an older record has
	 * none and reads for the range, and an older Ilya importing a newer binder
	 * drops it (`validateRecord` copies only what it knows), so no schema bump.
	 */
	octaveReading?: OctaveReading;
	/**
	 * Row 144: the clef chip on Markup's page 1 has been shown for this song. It speaks once, then the
	 * choice lives in the clef itself. Absent reads false, and an older Ilya drops it (additive, like
	 * `octaveReading`).
	 */
	clefChipShown?: boolean;
	/**
	 * ROW 48, 2026-10-15. THE SINGER'S TEMPO for this song, set in the tempo
	 * control (`TempoChoice`). Absence means the singer set none and the score
	 * decides: a printed mark, a printed word, or Ilya's labelled estimate.
	 * OPTIONAL AND ADDITIVE, `transposition`'s pattern: an older record reads as
	 * having none, and an older Ilya importing a newer binder drops it
	 * (`validateRecord` copies only what it knows).
	 */
	tempo?: TempoChoice;
	/**
	 * N.135 STAGE 3, 2026-10-16. THE POET'S PUBLISHED TEXT, which the singer
	 * sees as the POEM view of Input (`IntakePanel`). Absent means no poem has
	 * been given; it is stored only while it is not empty, and nothing derives
	 * it from a score (Dann 2026-10-16 00:38: a reconstructed poem would offer
	 * itself as the authoritative origin text).
	 *
	 * THE ENGLISH WORDS ARE INVERTED AGAINST THE FIELDS, ON PURPOSE. `poem`
	 * above is the text that SEATS: it loads into `doc.inputText`, feeds the
	 * transcription, and is diffed against `seatedText`. The singer now sees
	 * that text as LYRICS, the sung words. Renaming it would have inverted the
	 * field under every reader that exists and lost the seating on an older
	 * import; adding a field costs one optional string. So `poem` stays the sung
	 * text and THIS is the poet's.
	 *
	 * OPTIONAL AND ADDITIVE, `tempo`'s pattern: an older Ilya importing a newer
	 * binder drops it (`validateRecord` copies only what it knows) and keeps
	 * `poem` and the seats, so no schema bump. Named `publishedPoem` because
	 * `origin` is already a pairing's slot and an arrival's source.
	 */
	publishedPoem?: string;
	/**
	 * ROW 109, 2026-10-18. THE GLOSSES THE SINGER SET ON THE POEM'S OWN WORDS,
	 * as `glosses` holds them for the sung text: `[key, gloss, anchor]` with the
	 * key the POEM's `"lineIndex-wordIndex"`. Text can show the poem as its
	 * transcription (`publishedPoem`), and a gloss on it must survive a reload
	 * and a binder, as one on Lyrics does. Stored only while not empty; absent
	 * means none. The poem's stress, ё, syllable, and spot marks are on the song
	 * too (`wordMarks`, row 184 (word marks)). OPTIONAL AND
	 * ADDITIVE, `publishedPoem`'s pattern: an older Ilya drops it.
	 */
	publishedGlosses?: GlossRow[];
	/**
	 * POEM LIBRARY, BUILD 1, 2026-11-03. WHERE THE POEM ON THIS SONG CAME FROM,
	 * stored only while `publishedPoem` is a library poem (or was, before the
	 * singer edited it). Absent means the singer's own. `id` and `work` name the
	 * entry and the work in the poem file named `poemHash`; `start` and `end` are
	 * the stanza cut in that entry's `textModern` (`text/poem-source.ts`). THE
	 * TITLE AND THE AUTHOR ARE NOT STORED: they are looked up by `work`, so a
	 * corrected library corrects every song. `answered` is that the singer has
	 * answered the card (kept it, or edited the poem); `edited` is that she has
	 * changed the text. OPTIONAL AND ADDITIVE, `publishedPoem`'s pattern: an
	 * older Ilya drops it and keeps the poem. `RECORD_SCHEMA` stays 1.
	 */
	poemSource?: PoemSource;
	/**
	 * CORRECTIONS SLICE 3, 2026-11-05. WHAT THE SINGER ANSWERED ABOUT THE BARS
	 * THAT DO NOT ADD UP, kept with the song: per bar, "Matches my score" or
	 * changed, each with a fingerprint of the bar's events at the moment of the
	 * answer, so a bar whose notes have since changed is asked again
	 * (`score/bar-answers.ts`). Stored only while there is an answer, or the
	 * line is put away (NOT WIRED). Absent means none. OPTIONAL AND ADDITIVE,
	 * `publishedGlosses`' pattern: an older Ilya drops it and keeps the song.
	 * `RECORD_SCHEMA` stays 1.
	 */
	barAnswers?: BarAnswers;
	/**
	 * ROW 184 (WORD MARKS), 2026-11-10. THE INSPECTOR'S PER-WORD MARKS (stress, ё, syllable boundaries, spot reconstitution)
	 * for both witnesses, Lyrics and Poem: `MarkRow`s, each with the word it was made on. Stored only while a
	 * witness has a row; absent means none. OPTIONAL AND ADDITIVE, `publishedGlosses`' pattern: an older Ilya
	 * drops it and keeps the song. `RECORD_SCHEMA` stays 1. The poem join's scan-repair marks are not here: they
	 * stay session-only (Dann, 2026-11-09 20:32).
	 */
	wordMarks?: { lyrics?: MarkRow[]; poem?: MarkRow[] };
	/**
	 * WHO GAVE `name`, 2026-12-25: the singer, or Ilya, and then what Ilya built it from. A name Ilya gave goes on following those
	 * words as they are typed (`followName`), after a reload too; a name the singer chose is never touched. It holds the name it speaks
	 * of, so a name changed by an older Ilya, which carries this field unread, no longer matches it. Absent, or not matching, means
	 * nobody knows, and the name stays. OPTIONAL AND ADDITIVE. `RECORD_SCHEMA` stays 1.
	 */
	namedBy?: NamedBy;
	source: SongSource | null;
}

/** Who gave a song its name (`SongRecord.namedBy`). */
export interface NamedBy {
	name: string;
	by: 'singer' | 'piece' | 'file' | 'poem';
}

/** Where a library poem on a song came from (`SongRecord.poemSource`). */
export interface PoemSource {
	id: string;
	work: string;
	poemHash: string;
	start: number;
	end: number;
	answered: boolean;
	edited: boolean;
}

/**
 * Why a save or a load did not do what it was asked to.
 *
 * `quota-exceeded` and `write-failed` are `savePairings`' own two reasons
 * (in `pairings.ts`), kept verbatim so the drawer's existing quota
 * branch, `handleExport` in `+page.svelte`, keeps working unchanged.
 */
export type FailureReason =
	| 'no-storage'
	| 'quota-exceeded'
	| 'write-failed'
	| 'read-failed'
	| 'malformed'
	| 'newer-schema';

/**
 * Why a stored song may NOT BE WRITTEN TO, or false where a write is allowed.
 *
 * One rule for every place that could save: the document's autosave, a rename, and
 * the boot's auto-name. In all three states the record in memory is a stand-in for
 * something the vault still holds, so writing it would destroy the singer's song.
 * `read-failed` is the browser refusing the read (2026-12-23, Dann's Chrome); the
 * other two were read and could not be used whole (N.67 step 6, design §4).
 */
export function mustNotWrite(
	reason: FailureReason | null | undefined,
): reason is 'read-failed' | 'malformed' | 'newer-schema' {
	return reason === 'read-failed' || reason === 'malformed' || reason === 'newer-schema';
}

/**
 * The record's own format version, which is what `schema` counts.
 *
 * N.67 step 6. NOTHING READ `schema` BEFORE THIS STEP. `validateRecord`
 * rebuilt every field from `emptySongRecord`, whose `schema` is the literal 1,
 * so a record written by a future Ilya was silently DOWNGRADED to 1 and then
 * written back at that number: design §4's "a version from the future" was
 * designed and never built. Only the binder's manifest schema was checked
 * (`binder.ts`), and that is a different number about a different object.
 */
export const RECORD_SCHEMA = 1;

export type Outcome = { ok: true } | { ok: false; reason: FailureReason };

/**
 * A load always yields a usable record. A failure is REPORTED beside it, never
 * thrown and never swallowed: that is `loadPairings`' contract
 * (in `pairings.ts`) applied to the whole song.
 */
export interface LoadResult {
	record: SongRecord;
	reason?: FailureReason;
	/**
	 * The stored value EXACTLY AS IT WAS FOUND, carried only when `reason` is
	 * `malformed` or `newer-schema`.
	 *
	 * N.67 step 6, design §4's salvage path. `record` above is what the page can
	 * run on, rebuilt field by field, and it is NOT what the singer has: a
	 * record that failed validation has already lost something by the time it
	 * reaches `record`. This is the thing that still holds it, and it is what an
	 * export writes into a binder. Absent on a clean load, so the ordinary path
	 * carries no second copy of every song.
	 */
	raw?: unknown;
}

/** The six metadata fields, all empty. Matches `+page.svelte:256-263`. */
export function emptyMetadata(): SongMetadata {
	return { title: '', composer: '', poet: '', translator: '', opus: '', transcriber: '' };
}

/**
 * A song with nothing in it. Every default here is the page's own default, so
 * that a first visit through the document is indistinguishable from a first
 * visit through today's code.
 */
export function emptySongRecord(id: string, now: string): SongRecord {
	return {
		schema: 1,
		id,
		name: '',
		createdAt: now,
		updatedAt: now,
		poem: '',
		metadata: emptyMetadata(),
		fromScore: [],
		glosses: [],
		openSyllabification: false,
		pairings: {},
		corrections: {},
		source: null,
	};
}
