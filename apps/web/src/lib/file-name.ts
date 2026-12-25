/** A name a file system accepts, and what a file's own name says of the song inside it. A page's name, a song's, and a backup file's are all made here. */
import { GLUED_MARK } from './text/break-glue';

/**
 * A file name a filesystem will accept, on every platform the singer might use.
 *
 * Windows refuses `\\ / : * ? " < > |`, macOS refuses `:` in the Finder, and
 * every platform dislikes a leading dot or a trailing space. Cyrillic, accents,
 * and spaces are all KEPT: they are the singer's own words, and every modern
 * filesystem takes them. Length is capped well under the 255-byte limit that
 * most enforce, counting BYTES rather than characters because Cyrillic is two
 * apiece.
 */
export function sanitizeFileName(name: string): string {
	return name
		.replace(/[\\/:*?"<>|]/g, ' ')
		// Control characters would be legal on some systems and awful on all.
		.replace(/[\u0000-\u001f\u007f]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/^\.+/, '')
		.trim();
}

/** The byte cap: 180, well under the 255 most filesystems enforce. Trims from the END. */
export function capFileNameBytes(safe: string): string {
	const encoder = new TextEncoder();
	while (encoder.encode(safe).length > 180) safe = safe.slice(0, -1).trim();
	return safe;
}

/** Both together: what a name becomes before it is a file name, empty allowed. Row 137 shares this with the page name. */
export function safeFileName(name: string): string {
	return capFileNameBytes(sanitizeFileName(name));
}

/**
 * The tail of `proposeName`'s chain, as its own function so a page's name (row 137, `page-name.ts`) draws on the same
 * rule and not a copy: the source file's base name, then the poem's first four words, or the empty string.
 */
export function nameTail(fileName: string, publishedPoem: string, poem: string): string {
	const fromFile = fileBaseName(fileName);
	if (fromFile) return fromFile;
	// N.135 stage 3, DESK DEFAULT: the poet's text names an unnamed song before the sung words do.
	// Row 139: Poem is not ruled for a typed #, so a title ignores it as it ignores punctuation.
	return (publishedPoem.trim() ? publishedPoem : poem).replace(GLUED_MARK, '').trim().split(/\s+/).filter(Boolean).slice(0, 4).join(' ').replace(LEADS_ON, '');
}

/** What leads on to words the name does not have: a comma, a semicolon, a colon, or a dash at its end. A «?», a «!», and an ellipsis stay. */
const LEADS_ON = /[\s,;:\u2010-\u2015-]+$/u;

/**
 * A file name with its last extension removed and whitespace trimmed, or the
 * empty string when nothing usable remains.
 *
 * Only the LAST extension is stripped, so `Op. 45 no. 2.musicxml` loses only
 * `.musicxml`. No allowlist of extensions: a score arrives as one of the
 * formats Ilya reads today, and a future format needs no change here.
 */
export function fileBaseName(fileName: string): string {
	const trimmed = fileName.trim();
	const dot = trimmed.lastIndexOf('.');
	const base = dot > 0 ? trimmed.slice(0, dot) : trimmed;
	return base.trim();
}

