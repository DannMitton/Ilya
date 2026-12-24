/**
 * The name a saved or printed page takes (QUEUE row 137), and the browser tab's title that carries it.
 *
 * A browser proposes `document.title` as the file name of a page she saves or prints. Before this row nothing set it,
 * so MELODY, TEXT, and INSIGHTS all proposed `Ilya — Russian Lyric Diction`. The name is built here, in a pure
 * function, because `routes/+page.svelte` sits at its ratchet ceiling (`scripts/ratchets.json`).
 *
 * `<song part> - <page name>`, for example `Mussorgsky - Sunless 1 - MELODY`, and in French
 * `Moussorgski - Sunless 1 - CHANT`. Ruled by Dann 2026-11-26 23:07 (the default, in mixed case, surname only, spaced
 * hyphen) and 2026-12-03 00:36 (the composer is spelt in the page's language; no French user is to see an English
 * file name). The song's own title is the score's words and is never translated. No student name is part of it
 * (struck 2026-12-03 00:40). The page name is the tab's own word, so no French is coined here.
 *
 * On LEARN and GUIDE the title stays the static one (`app.html`), DESK DEFAULT.
 */
import { COMPOSERS, formatNameForPaper } from './composers-poets';
import { t, type Language } from './i18n';
import { nameTail } from './library/songs';
import { inCapitals } from './names';

/**
 * Lane 178 (Dann's VoiceOver walk, 2026-12-21): WITH NOTHING AT ALL, THE APP'S NAME STANDS IN. The chain used to end at
 * the list's placeholder, so a screen reader opened the empty app on "Untitled, 2026-12-21 - TEXT", a song that does
 * not exist. The page name still follows, so the three documents keep three names. The app's name is never translated.
 */
const APP_NAME = 'Ilya';
import { safeFileName } from './library/binder';
import { extractSurnameCased } from './page-config';

/** The three documents a name is built for, which are the tab ids Studio shows. */
export type NamedPage = 'text' | 'markup' | 'insights';

/** The tab's own word for each document (`i18n.ts`, ratified in both languages), so the French needs no new string. */
const PAGE_KEY: Record<NamedPage, string> = {
	text: 'tab.text',
	markup: 'tab.markedScore',
	insights: 'tab.insights',
};

/** What a name is built from: plain strings, so a test needs no document. */
export interface PageNameInput {
	composer: string;
	title: string;
	/** The score's file name, or '' for none. */
	fileName: string;
	publishedPoem: string;
	poem: string;
	/** The song's creation time, ISO. No longer read by the chain (lane 178); kept so callers need no change. */
	createdAt: string;
	page: NamedPage;
	language: Language;
}

/** A trailing separator the byte cap can leave behind when it cuts right after the joining hyphen. */
const TRAILING_JOIN = /\s+-$/;

/**
 * The name for one document, never empty and never carrying a character a file system refuses.
 *
 * Each part is sanitized BEFORE the chain tests it for empty, because a title of `///` sanitizes to nothing. The song
 * part is capped alone and the page name is appended after it, because the cap trims from the end: capping the whole
 * would eat ` - MELODY` first and put all three documents back on one name.
 */
export function pageName(input: PageNameInput): string {
	const { language } = input;
	const surname = safeFileName(extractSurnameCased(formatNameForPaper(input.composer, COMPOSERS, language)));
	const title = safeFileName(input.title);
	const song =
		surname && title
			? `${surname} - ${title}`
			: title ||
				surname ||
				safeFileName(nameTail(input.fileName, input.publishedPoem, input.poem)) ||
				APP_NAME;
	return `${safeFileName(song).replace(TRAILING_JOIN, '')} - ${inCapitals(t(PAGE_KEY[input.page], language), language)}`;
}

/* ── The tab's title ───────────────────────────────────────────── */

let staticTitle: string | null = null;
let studioName: string | null = null;
let holds = 0;

/** The title the page was served with, captured once before anything here writes it. `document` is guarded as
 * `print-sheet.ts` guards it, since `routes/+layout.ts` sets `prerender = true`. */
/** The held sheet's name, or null where the static title stands. */
let heldName: string | null = null;

function captured(): string {
	if (staticTitle === null) staticTitle = document.title;
	return staticTitle;
}

function write(): void {
	document.title = holds > 0 ? (heldName ?? captured()) : (studioName ?? captured());
}

/** The page's name on the studio, or null off it, where the static title stands. */
export function applyPageTitle(name: string | null): void {
	if (typeof document === 'undefined') return;
	captured();
	studioName = name;
	write();
}

/**
 * Called by the studio page. Reads the song's fields where it is called, inside the page's effect, so the tab's title
 * follows the metadata, the poem, the language, and the tab without a reload.
 */
export function syncPageTitle(
	doc: {
		metadata: { composer: string; title: string };
		source: { fileName: string } | null;
		publishedPoem: string;
		/** The poem the singer typed or pasted: the page's own name for the record's `poem` (`inputText`). */
		inputText: string;
		createdAt: string;
	},
	tab: string,
	language: Language,
): void {
	const page = tab === 'text' || tab === 'markup' || tab === 'insights' ? tab : null;
	applyPageTitle(
		page === null
			? null
			: pageName({
					composer: doc.metadata.composer,
					title: doc.metadata.title,
					fileName: doc.source?.fileName ?? '',
					publishedPoem: doc.publishedPoem,
					poem: doc.inputText,
					createdAt: doc.createdAt,
					page,
					language,
				}),
	);
}

/** The vowel-space sheet's file name: the app, then the sheet's own heading. Her voice's name is no part of it (struck 2026-12-03 00:40). */
export function sheetName(language: Language): string {
	return safeFileName(`Ilya - ${t('sheet.title', language)}`);
}

/**
 * The vowel-space sheet is about her voice and not about a song, so while it prints the title is the sheet's own (`sheetName`),
 * or the static one when no name is given. Chrome saves the static title's colon as an underscore (Dann's save window, 2026-12-13).
 * Counted, not flagged: a second press before the first dialogue closes must not read the static title as the
 * song's, and must not release the first press's hold.
 */
export function holdStaticTitle(name: string | null = null): void {
	if (typeof document === 'undefined') return;
	captured();
	heldName = name;
	holds += 1;
	write();
}

/** Ends one hold. The song's name is back once the last is released. */
export function releaseStaticTitle(): void {
	if (typeof document === 'undefined') return;
	holds = Math.max(0, holds - 1);
	if (holds === 0) heldName = null;
	write();
}
