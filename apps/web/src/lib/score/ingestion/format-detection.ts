/**
 * What format a score file is, from its name and its first bytes. Pure and synchronous. `ingest.ts` decides what happens next.
 *
 * The bytes win over the name wherever they can: MusicXML named `.txt` still goes through. ZIP files are the exception. `.mxl`, `.mscz`, and `.musx` are
 * all ZIP, so the name tells them apart, and a ZIP with none of those names is refused.
 *
 * Refused with words of their own: MIDI, and `.mus`, the closed format Finale used before 2014, which is known by its name alone.
 */

import { HEIF_BRANDS } from '../../reader/heif-brand';

/** Formats the dispatch layer can route today. */
export type ScoreFormat = 'mnx' | 'musicxml' | 'mxl' | 'mscz' | 'musx' | 'image' | 'pdf';

/**
 * Recognised-but-unroutable inputs. Each kind maps to distinct user-facing
 * copy in the uploader; none of these is a generic shrug.
 */
export type DetectionFailure =
	| { kind: 'pre-2014-finale' }
	| { kind: 'midi' }
	| { kind: 'json-not-mnx' }
	| { kind: 'xml-not-musicxml'; rootElement?: string }
	| { kind: 'zip-unrecognised' }
	| { kind: 'unrecognised' };

export type DetectionResult =
	| { ok: true; format: ScoreFormat }
	| { ok: false; failure: DetectionFailure };

/**
 * How many leading bytes detection sniffs. Enough for every verdict except
 * refusing JSON: that one parses the whole file first (`hasTopLevelMnx`).
 */
export const SNIFF_LENGTH = 2048;

// ── Magic numbers ────────────────────────────────────────────────

const startsWithBytes = (bytes: Uint8Array, sig: number[]): boolean =>
	sig.every((b, i) => bytes[i] === b);

const isZip = (b: Uint8Array) =>
	startsWithBytes(b, [0x50, 0x4b, 0x03, 0x04]) || // local file header
	startsWithBytes(b, [0x50, 0x4b, 0x05, 0x06]); // empty archive (EOCD only)

const isMidi = (b: Uint8Array) => startsWithBytes(b, [0x4d, 0x54, 0x68, 0x64]); // "MThd"

const isPdf = (b: Uint8Array) => startsWithBytes(b, [0x25, 0x50, 0x44, 0x46]); // "%PDF"

const hasBytesAt = (bytes: Uint8Array, offset: number, sig: number[]): boolean =>
	sig.every((b, i) => bytes[offset + i] === b);

/**
 * The brands of the still images that share the ISO-BMFF container: HEIC and HEIF, which iPhones make, and AVIF.
 *
 * Offset 0 holds the first box's size, which differs by file. `ftyp` stands at offset 4 and the brand at offset 8:
 *
 *     0000: 00 00 00 28  66 74 79 70  68 65 69 63   ...(  ftyp  heic
 *
 * The list is broad on purpose. A file taken in by mistake is refused by the page reader; one left out turns a singer's photograph away.
 */
const ISO_BMFF_IMAGE_BRANDS = [
	...HEIF_BRANDS, // HEIF: heic, heix, heim, heis, hevc, hevx, hevm, hevs, mif1, msf1
	'avif', 'avis', // AVIF, same container family
];

const FTYP = [0x66, 0x74, 0x79, 0x70]; // "ftyp"

const isIsoBmffImage = (b: Uint8Array): boolean => {
	if (!hasBytesAt(b, 4, FTYP)) return false;
	const brand = String.fromCharCode(b[8], b[9], b[10], b[11]).toLowerCase();
	return ISO_BMFF_IMAGE_BRANDS.includes(brand);
};

const isImage = (b: Uint8Array) =>
	startsWithBytes(b, [0x89, 0x50, 0x4e, 0x47]) || // PNG
	startsWithBytes(b, [0xff, 0xd8, 0xff]) || // JPEG
	startsWithBytes(b, [0x47, 0x49, 0x46, 0x38]) || // GIF
	startsWithBytes(b, [0x42, 0x4d]) || // BMP
	(startsWithBytes(b, [0x52, 0x49, 0x46, 0x46]) && // RIFF …
		b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) || // … WEBP
	isIsoBmffImage(b); // HEIC / HEIF / AVIF

// ── Text decoding ────────────────────────────────────────────────

/**
 * Decode score-file bytes as text, honouring a UTF-16 BOM if present
 * (MusicXML exporters vary). Falls back to UTF-8. Shared with the dispatch
 * layer, which decodes whole `.mxl` payloads and MNX/MusicXML uploads with
 * the same rules detection sniffs by.
 */
export function decodeScoreText(bytes: Uint8Array): string {
	if (bytes[0] === 0xff && bytes[1] === 0xfe) {
		return new TextDecoder('utf-16le').decode(bytes.subarray(2));
	}
	if (bytes[0] === 0xfe && bytes[1] === 0xff) {
		return new TextDecoder('utf-16be').decode(bytes.subarray(2));
	}
	// TextDecoder('utf-8') strips a UTF-8 BOM itself.
	return new TextDecoder('utf-8').decode(bytes);
}

/** Decoded sniff window with leading whitespace stripped. */
const decodeHead = (bytes: Uint8Array): string => decodeScoreText(bytes).replace(/^\s+/, '');

/**
 * First element name in an XML head, skipping the prolog, comments, and any
 * DOCTYPE. Undefined when no element opens inside the sniff window.
 */
function xmlRootElement(head: string): string | undefined {
	const match = head.match(/<(?!\?|!)([A-Za-z_][\w.:-]*)/);
	return match?.[1];
}

/** True when the bytes parse as JSON whose top level holds an `mnx` object. */
function hasTopLevelMnx(bytes: Uint8Array): boolean {
	try {
		const doc: unknown = JSON.parse(decodeScoreText(bytes));
		if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) return false;
		const mnx = (doc as Record<string, unknown>).mnx;
		return typeof mnx === 'object' && mnx !== null && !Array.isArray(mnx);
	} catch {
		return false;
	}
}

const extensionOf = (fileName: string): string => {
	const dot = fileName.lastIndexOf('.');
	return dot === -1 ? '' : fileName.slice(dot + 1).toLowerCase();
};

// ── Detection ────────────────────────────────────────────────────

/**
 * Detect the score format of an uploaded file.
 *
 * @param fileName The file's name as uploaded (extension disambiguates
 *   ZIP containers and names the closed `.mus` case).
 * @param bytes Leading bytes of the file; `SNIFF_LENGTH` is enough for
 *   every format but one. A JSON file whose head lacks the `"mnx"` key is
 *   parsed in full before it is refused, so pass the whole file when the
 *   verdict decides whether a score is accepted.
 */
export function detectScoreFormat(fileName: string, bytes: Uint8Array): DetectionResult {
	const ext = extensionOf(fileName);

	// The closed format first: never sniffed, refused by name alone.
	if (ext === 'mus') return { ok: false, failure: { kind: 'pre-2014-finale' } };

	// Binary magics.
	if (isZip(bytes)) {
		if (ext === 'mxl') return { ok: true, format: 'mxl' };
		if (ext === 'mscz') return { ok: true, format: 'mscz' };
		if (ext === 'musx') return { ok: true, format: 'musx' };
		return { ok: false, failure: { kind: 'zip-unrecognised' } };
	}
	if (isMidi(bytes)) return { ok: false, failure: { kind: 'midi' } };
	if (isPdf(bytes)) return { ok: true, format: 'pdf' };
	if (isImage(bytes)) return { ok: true, format: 'image' };

	// Text-based formats: judge by content, not extension.
	const head = decodeHead(bytes.subarray(0, SNIFF_LENGTH));

	if (head.startsWith('{')) {
		// MNX is a JSON document whose top level carries an "mnx" metadata
		// object (the parser re-validates in full; this is only a sniff).
		// The head may be a truncated window, so look for the key rather
		// than parsing.
		if (/"mnx"\s*:/.test(head)) return { ok: true, format: 'mnx' };
		// The key can sit past the window: a file written with its keys in
		// alphabetical order puts `global` and `layouts` first, and Dann's
		// `Sharp Excerpt.fin27.mnx` opens `"mnx"` at byte 7,702 (walk finding
		// 2026-09-24). So before refusing, read the top level of whatever
		// bytes the caller passed. Dispatch passes the whole file; a caller
		// that passed only the head gets a parse failure and the same refusal.
		if (hasTopLevelMnx(bytes)) return { ok: true, format: 'mnx' };
		return { ok: false, failure: { kind: 'json-not-mnx' } };
	}

	if (head.startsWith('<')) {
		const root = xmlRootElement(head);
		if (root === 'score-partwise' || root === 'score-timewise') {
			return { ok: true, format: 'musicxml' };
		}
		return { ok: false, failure: { kind: 'xml-not-musicxml', rootElement: root } };
	}

	// Content told us nothing; fall back to the extension for the two
	// text formats whose head we could not read (empty file, exotic
	// encoding). A bare `.musx`/`.mscz`/`.mxl` that is NOT a ZIP is
	// corrupt or misnamed, so it lands in `unrecognised` here.
	if (ext === 'mnx') return { ok: true, format: 'mnx' };
	if (ext === 'xml' || ext === 'musicxml') return { ok: true, format: 'musicxml' };

	return { ok: false, failure: { kind: 'unrecognised' } };
}
