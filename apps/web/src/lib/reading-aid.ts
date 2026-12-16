/**
 * The reading aid's verse arithmetic (N.73 portrait C, ruled by Dann
 * 2026-08-18, ruling 5: "line rules at poem breaks, an end-of-verse mark").
 *
 * Plain TypeScript rather than a rune, for the reason the library door's
 * decisions are: runes are inert under vitest, so a rule written inside a
 * component is a rule no gate can reach.
 *
 * WHERE A POEM BREAKS. Nothing in the tree recorded it before this item.
 * `processText` drops blank lines at its first step, so by the time the
 * document exists as `LineData[]` the singer's stanza breaks are gone. The
 * pipeline now carries one flag across, `endsStanza`, set from the singer's
 * own blank lines and from nothing else. This groups on that flag.
 */
import type { LineData } from './types';

/**
 * Group a document's lines into verses at the singer's blank lines.
 *
 * A document with no blank lines is one verse, which is why every document
 * closes with an end mark. A trailing blank line adds no empty verse: the
 * flag on the last line has nothing after it to open.
 */
export function groupIntoVerses(lines: LineData[]): LineData[][] {
	const verses: LineData[][] = [];
	let current: LineData[] = [];

	for (const line of lines) {
		current.push(line);
		if (line.endsStanza) {
			verses.push(current);
			current = [];
		}
	}

	if (current.length > 0) verses.push(current);

	return verses;
}

/**
 * Which view TEXT opens in on the non-desk layout (lane 148 fix 2; Dann 2026-12-14). A phone held upright opens in the
 * reading view once there is text; with no text it stays on the page, whose empty state says what to do (the reading
 * view is not drawn then). Every other layout opens on the page, as before.
 */
export function readingViewDefault(phonePortrait: boolean, hasText: boolean): 'page' | 'aid' {
	return phonePortrait && hasText ? 'aid' : 'page';
}

/** The singer's own choice of view on a phone held upright, kept across visits (lane 158; Dann 2026-12-15). */
export const READING_VIEW_KEY = 'ilya:readingView';

/** A stored choice, or null for anything else (nothing stored, an old or damaged value). */
export function storedReadingView(stored: string | null): 'page' | 'aid' | null {
	return stored === 'page' || stored === 'aid' ? stored : null;
}

/**
 * Which view TEXT shows on the non-desk layout (lane 158). With no text, the page. On a phone held upright, the singer's
 * remembered choice, else the reading view. Anywhere else (a phone turned sideways, a tablet), the choice made since the
 * device last turned, else the page: turning a phone sideways shows the formatted page, as the reading view's notice says,
 * and turning it back upright returns to the remembered choice.
 */
export function readingViewFor(o: {
	phonePortrait: boolean;
	hasText: boolean;
	remembered: 'page' | 'aid' | null;
	sinceTurn: 'page' | 'aid' | null;
}): 'page' | 'aid' {
	if (!o.hasText) return 'page';
	if (o.phonePortrait) return o.remembered ?? readingViewDefault(true, true);
	return o.sinceTurn ?? readingViewDefault(false, true);
}
