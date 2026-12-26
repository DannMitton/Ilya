/**
 * types.ts: the shape of a song as the library keeps it, version 1.
 *
 * "Design §" in this folder names a section of Fable's design,
 * `docs/sessions/e52-fable-save-design_r1_2026-08-16.md`; this is its §2.2.
 *
 * TWO SETS OF NAMES. The stored record uses the design's (`poem`, `fromScore`,
 * `glosses`); `SongDocument` keeps the page's (`inputText`, `fromScoreFields`,
 * `glossOverrides`, `glossAnchors`). `library.ts` converts between them, in one
 * place.
 */
import type { SongMetadata, SyllableOverride, UserStressOverride, YoToggle } from '$lib/types';
import type { MetadataField } from '$lib/metadata-provenance';
import type { PairingMap } from '$lib/score/pairings';
import type { CorrectionMap } from '$lib/score/correction';
import type { BarAnswers } from '$lib/score/bar-answers';
import type { FailureReason } from '$lib/storage-outcome';
import type { GlossRow } from '$lib/text/gloss-edit';
import type { PoemSource } from '$lib/text/poem-source';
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
 * N.59, Ruling E: ONE additive field on the source record, carrying
 * everything a photographed page needs to come back without being re-read
 * wrongly or re-asked about.
 *
 * The clef, key, and octave are the singer's own answers (Ruling A). Asked once
 * and kept, never asked again on a reload.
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

/** What is known of the song's score file (design §2.2); the bytes are in their own store. */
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

/**
 * One song, whole.
 *
 * EVERY OPTIONAL FIELD (`?`) is an addition: an older record has none and reads
 * as its comment says, and an older Ilya importing a newer binder drops it
 * (`validateRecord` copies only what it knows). So none of them moves
 * `RECORD_SCHEMA`. How each is read, written, and left out is in
 * `optional-fields.ts`.
 */
export interface SongRecord {
	schema: 1;
	id: string;
	/**
	 * The name REPERTOIRE shows. `backfillName` (`index.ts`) and `followName`
	 * (`songs.ts`) fill it from the song's own words; the singer may change it.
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
	 * A page read is rebuilt from the stored BYTES on reload, so
	 * anything the singer fixed by hand has to be a diff applied after the
	 * re-read or it does not survive one. `{}` on every record that predates
	 * this field, which is what `validateRecord` fills in.
	 */
	corrections: CorrectionMap;
	/**
	 * N.160: THE SEATED TEXT, the poem exactly as it was the last time
	 * the seats were re-seated against it. The re-seat diffs a new poem against
	 * this, so a Clear and a paste, a reload inside the typing pause, or an
	 * edit while the dictionary loads all re-seat instead of freezing
	 * (`memo-n160b-the-approach_r1_2026-09-21.md` s0 and s1).
	 *
	 * OPTIONAL, AND ABSENT MEANS "THE SAME AS `poem`". It is written only while
	 * it differs from the poem (`recordFromFields`), so a song whose seats
	 * describe its poem never carries it and its record does not change.
	 */
	seatedText?: string;
	/**
	 * N.94: THE KEY THE SINGER CHOSE on the Transposition ruler, as the two numbers that
	 * fix it (`KeyChoice`). Absent means as printed.
	 *
	 * THE CHOICE, NEVER THE TRANSPOSED SCORE (`CONTRACT.md` §8, do not store
	 * anything derived). The page engraves the new key from the printed score
	 * and this on every render, so the printed score is never altered, which
	 * is how "branch, do not mutate" (2026-08-07) is kept. On the song, beside
	 * `corrections`, because the key is a fact about this song as the singer
	 * sings it, and a switch of song must carry its own.
	 */
	transposition?: KeyChoice;
	/**
	 * ROW 47, 2026-10-15. THE SINGER'S CHOICE TO READ THIS SONG AS WRITTEN,
	 * where Ilya would otherwise read the voice line an octave down or up to
	 * fit the range they typed (`resolveVocalReadingOctave`). The one stored
	 * value is `'as-written'`; ABSENCE IS THE DEFAULT, "for your range", the
	 * reading Ilya makes when it is not told otherwise.
	 *
	 * THE CHOICE, NEVER THE SHIFT (`CONTRACT.md` §8, store nothing derived):
	 * the shift is worked out again from the typed range on every render, so a
	 * range typed later still applies. On the song because the preference is a
	 * fact about this song as this singer sings it.
	 */
	octaveReading?: OctaveReading;
	/**
	 * Row 144: the clef chip on MELODY's page 1 has been shown for this song. It speaks once, then the
	 * choice lives in the clef itself. Absent reads false.
	 */
	clefChipShown?: boolean;
	/** The singer brought back the chorus that follows the soloist's part (`score/ingestion/ingest.ts`, `IngestedScore.chorus`). Absent: it is left out. */
	keepChorus?: boolean;
	/**
	 * ROW 48, 2026-10-15. THE SINGER'S TEMPO for this song, set in the tempo
	 * control (`TempoChoice`). Absence means the singer set none and the score
	 * decides: a printed mark, a printed word, or Ilya's labelled estimate.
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
	 * that text as LYRICS, the sung words. So `poem` stays the sung
	 * text, because songs are stored under it, and THIS is the poet's. Named `publishedPoem` because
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
	 * too (`wordMarks`, row 184 (word marks)).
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
	 * changed the text.
	 */
	poemSource?: PoemSource;
	/**
	 * CORRECTIONS SLICE 3, 2026-11-05. WHAT THE SINGER ANSWERED ABOUT THE BARS
	 * THAT DO NOT ADD UP, kept with the song: per bar, "Matches my score" or
	 * changed, each with a fingerprint of the bar's events at the moment of the
	 * answer, so a bar whose notes have since changed is asked again
	 * (`score/bar-answers.ts`). Stored only while there is an answer, or the
	 * line is put away (NOT WIRED). Absent means none.
	 */
	barAnswers?: BarAnswers;
	/**
	 * ROW 184 (WORD MARKS), 2026-11-10. THE INSPECTOR'S PER-WORD MARKS (stress, ё, syllable boundaries, spot reconstitution)
	 * for both witnesses, Lyrics and Poem: `MarkRow`s, each with the word it was made on. Stored only while a
	 * witness has a row; absent means none. The poem join's scan-repair marks are not here: they
	 * stay session-only (Dann, 2026-11-09 20:32).
	 */
	wordMarks?: { lyrics?: MarkRow[]; poem?: MarkRow[] };
	/**
	 * WHO GAVE `name`, 2026-12-25: the singer, or Ilya, and then what Ilya built it from. A name Ilya gave goes on following those
	 * words as they are typed (`followName`), after a reload too; a name the singer chose is never touched. It holds the name it speaks
	 * of, so a name changed by an older Ilya, which carries this field unread, no longer matches it. Absent, or not matching, means
	 * nobody knows, and the name stays.
	 */
	namedBy?: NamedBy;
	source: SongSource | null;
}

/** Who gave a song its name (`SongRecord.namedBy`). */
export interface NamedBy {
	name: string;
	by: 'singer' | 'piece' | 'file' | 'poem';
}

/**
 * Why a stored song may NOT BE WRITTEN TO, or false where a write is allowed.
 *
 * One rule for every place that could save: the document's autosave, a rename, and
 * the boot's auto-name. In all three states the record in memory is a stand-in for
 * something the vault still holds, so writing it would destroy the singer's song.
 * `read-failed` is the browser refusing the read (2026-12-23, Dann's Chrome); the
 * other two were read and could not be used whole (design §4).
 */
export function mustNotWrite(
	reason: FailureReason | null | undefined,
): reason is 'read-failed' | 'malformed' | 'newer-schema' {
	return reason === 'read-failed' || reason === 'malformed' || reason === 'newer-schema';
}

/**
 * The id of the one song the localStorage fallback holds: its keys have no room
 * for a second. The move into the library gives the song its own id (design §3).
 */
export const LEGACY_SONG_ID = 'legacy-single-song';

/**
 * The record's own format version, which is what `schema` counts.
 *
 * `validateRecord` refuses a record whose number is higher, so that a song a
 * later Ilya wrote is never written back as this one's. The binder's manifest
 * has a schema number of its own (`binder.ts`).
 */
export const RECORD_SCHEMA = 1;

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
	 * Design §4's salvage path. `record` above is what the page can
	 * run on, rebuilt field by field, and it is NOT what the singer has: a
	 * record that failed validation has already lost something by the time it
	 * reaches `record`. This is the thing that still holds it, and it is what an
	 * export writes into a binder. Absent on a clean load, so the ordinary path
	 * carries no second copy of every song.
	 */
	raw?: unknown;
}

/** The six metadata fields, all empty. Matches `+page.svelte`. */
export function emptyMetadata(): SongMetadata {
	return { title: '', composer: '', poet: '', translator: '', opus: '', transcriber: '' };
}

/**
 * A song with nothing in it. Every default here is the page's own default, so
 * that a first visit looks the same with a song and without one.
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
