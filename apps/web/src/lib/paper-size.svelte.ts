/**
 * THE PAPER SIZE IS THE SINGER'S (Dann 2026-11-21 22:26, docs/memory/OPEN.md; QUEUE row 203).
 *
 * One choice for TEXT, MELODY, INSIGHTS, and the vowel-space sheet, on screen and in print. It opens on the size her browser's
 * locale prints on, and it is remembered on this device once she chooses. `routes/+layout.svelte` writes the one `@page` rule.
 */
import { recall, remember } from './device-store';
import type { PageSize } from './types';

export const PAPER_SIZE_KEY = 'ilya:paperSize';

/** The territories that print on US letter: Unicode CLDR, supplemental `measurementData`, `paperSize` US-Letter. The rest of the world prints on A4. */
const LETTER_TERRITORIES: ReadonlySet<string> = new Set(['BZ', 'CA', 'CL', 'CO', 'CR', 'GT', 'MX', 'NI', 'PA', 'PH', 'PR', 'SV', 'US', 'VE']);

/** The territory a locale names, or none where it names no territory or is not a locale. */
function territory(tag: string, likely: boolean): string | undefined {
	try {
		const locale = new Intl.Locale(tag);
		return (likely ? locale.maximize() : locale).region;
	} catch {
		return undefined;
	}
}

/**
 * The size a browser with these languages opens on. The first language that names a territory decides ("fr-CA" is letter, "fr-FR" is A4).
 * Where none does, the first language's likeliest territory decides ("fr" is A4, "en" is letter).
 */
export function defaultPaperSize(languages: readonly string[]): PageSize {
	const named = languages.map((l) => territory(l, false)).find((r) => r !== undefined);
	const region = named ?? (languages[0] ? territory(languages[0], true) : undefined);
	return region === undefined || LETTER_TERRITORIES.has(region) ? 'letter' : 'a4';
}

function opening(): PageSize {
	if (typeof window === 'undefined') return 'letter';
	const saved = recall(PAPER_SIZE_KEY);
	if (saved === 'letter' || saved === 'a4') return saved;
	return defaultPaperSize(navigator.languages ?? [navigator.language]);
}

let current = $state<PageSize>(opening());

export const paperSize = {
	get current(): PageSize {
		return current;
	},
	choose(size: PageSize): void {
		current = size;
		remember(PAPER_SIZE_KEY, size);
	},
};

/** The sheet's CSS lengths. Exact, never px: 210 mm is 793.7 px, and a page rule in px would round. */
export const PAPER_CSS: Record<PageSize, { width: string; height: string }> = {
	letter: { width: '8.5in', height: '11in' },
	a4: { width: '210mm', height: '297mm' },
};

/**
 * Safari on a Mac alone (`app.css`, "ONE SHEET, WHOLE, FROM SAFARI ON A MAC"). It stands here, after the rule it replaces, and not in app.css:
 * measured in WebKit, a page margin that an earlier style sets, `!important` or not, still leaves the pages cut at the full height.
 */
const SAFARI_PAGE = '@supports (font: -apple-system-body) and (not (-webkit-touch-callout: none)) { @page { margin: 36pt 0; } }';

/** The one page rule a print follows, and the sheet's width for what is laid out in CSS alone (the vowel-space sheet). */
export function paperStyle(size: PageSize): string {
	const { width, height } = PAPER_CSS[size];
	return `@page { size: ${width} ${height}; margin: 0; } ${SAFARI_PAGE} :root { --sheet-width: ${width}; }`;
}
