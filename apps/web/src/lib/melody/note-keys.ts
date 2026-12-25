/**
 * note-keys.ts: MELODY's notes from the keyboard (freeze scope review, must-fix 6, 2026-12-14; WCAG pass of
 * 2026-11-22, barriers 1 and 2, `docs/sessions/report-sonnet-wcag-pass_r1_2026-11-22.md`).
 *
 * The notes are `data-hit` rectangles inside an SVG the pane injects as a string, so they answered a mouse
 * click only, and a keyboard user could never open the Loupe. This module makes them one composite widget
 * with a roving tabindex, the pattern the app's tablists already use:
 *
 * - Tab reaches the score once, on the first note or the note last moved to, and leaves it on the next Tab.
 * - ArrowRight and ArrowLeft move between notes, Home and End to the first and last. Each note is a
 *   `role="button"` named by its bar and its pitch, in ratified words (`loupe.measureTagShort`,
 *   `spokenPitchLabel`, `loupe.rest`).
 * - Enter or Space takes the note and opens the Loupe, as a tap does, and focus moves into the Loupe.
 * - When the Loupe closes, Escape included, focus comes back to the note the Loupe last held.
 * - A screen reader's press (a click with no pointer, lane 178) counts as Enter.
 *
 * ArrowUp and ArrowDown are not claimed: with a note taken they change its pitch (`correction-keys.ts`),
 * and they must keep doing that wherever focus stands. ArrowLeft and ArrowRight on a focused note stop
 * here, so they move focus and not the Loupe's cursor.
 *
 * Strings and plain DOM, no state of its own beyond the note to return to, so `MarkupPane.svelte` and the page stay
 * under their line ceilings (`scripts/ratchets.json`).
 */

import type { ParsedScore } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { spokenPitchLabel } from '$lib/voice/note-picker';
import { sayIpa } from '$lib/spoken-ipa.js';

/** The selector for a note's rectangle on a MELODY page. A later pass's copy (`data-verse-hit`) picks its source note, so it is left to the pointer. */
export const NOTE_HIT = '.score-page [data-hit]';

export interface NoteKeysDeps {
	/** Takes the note; `open` asks the page to raise the Loupe on it. */
	pick: (id: string, open: boolean) => void;
}

const idOf = (el: Element) => el.getAttribute('data-hit') ?? '';

/**
 * Each note's accessible name, by id: its bar, in a later pass its verse, and its pitch, or Rest. `score` is
 * the score MELODY draws, so a later pass's derived ids (`~v2`) are found too.
 */
export function noteNames(score: ParsedScore | null, language: Language): Map<string, string> {
	const names = new Map<string, string>();
	for (const ev of score?.vocalLine ?? []) {
		const bar = t('loupe.measureTagShort', language).replace('%m', score!.measures[ev.measureIndex]?.number ?? String(ev.measureIndex + 1));
		const verse = /~v(\d+)/.exec(ev.id);
		const where = verse ? t('markup.verseTag', language).replace('%m', bar).replace('%v', verse[1]) : bar;
		names.set(ev.id, `${where}, ${ev.pitch ? spokenPitchLabel(ev.pitch, language) : t('loupe.rest', language)}`);
	}
	return names;
}

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Seats the notes in a page's SVG string, before `{@html}` draws it: each note's rectangle becomes a named
 * button out of the Tab order, and the first note of the first page is the score's one Tab stop. Written
 * into the string, not set on the drawn page afterwards, so a redraw is one change to the page and a page
 * drawn twice from one score is the same page (`e2e/insights-key-lines.test.ts`).
 */
export function seatNotes(svg: string, names: ReadonlyMap<string, string>, firstPage: boolean, language: Language): string {
	let first = firstPage;
	return sayUnderlay(hideGlyphs(svg), language).replace(/<rect data-hit="([^"]+)"/g, (whole, id: string) => {
		const name = names.get(id.replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
		if (!name) return whole;
		const stop = first ? '0' : '-1';
		first = false;
		return `${whole} role="button" aria-label="${attr(name)}" tabindex="${stop}"`;
	});
}

const CYRILLIC = /[\u0400-\u04FF]/;

/** A music-font glyph: a code point in the Private Use Area (SMuFL), written raw or as a character reference. */
const GLYPH = /[\uE000-\uF8FF]|&#x[Ee][0-9A-Fa-f]{3};|&#x[Ff][0-8][0-9A-Fa-f]{2};/;

/**
 * Lane 172 (screen-reader pass): a `<text>` that draws only notation glyphs (clefs, noteheads, flags, rests,
 * accidentals) is hidden from assistive technology. A screen reader has nothing to say for a private-use
 * code point, so it read blanks or "unknown" between the named notes. Lyrics and bar numbers stay readable.
 */
export function hideGlyphs(svg: string): string {
	return svg.replace(/<text(?![^>]*aria-hidden)([^>]*)>([^<]*)<\/text>/g, (whole, attrs: string, body: string) => {
		const glyphsOnly = body.trim() !== '' && [...body.replace(/&#[^;]+;/g, (e) => (GLYPH.test(e) ? '' : e))].every((c) => GLYPH.test(c) || /\s/.test(c));
		if (glyphsOnly) return `<text aria-hidden="true"${attrs}>${body}</text>`;
		// Lane 192: a sung syllable is Russian, so a screen reader changes voice for it.
		return CYRILLIC.test(body) && !/\slang=/.test(attrs) ? `<text lang="ru"${attrs}>${body}</text>` : whole;
	});
}

/**
 * Lane 215: a syllable's IPA under its note is said in words. SVG text takes no generated content, so here the words are the
 * text's own label, and `role="img"` lets the label stand in place of the symbols.
 */
function sayUnderlay(svg: string, language: Language): string {
	return svg.replace(/<text data-ipa-of=([^>]*)>([^<]*)<\/text>/g, (whole, attrs: string, ipa: string) => {
		const words = sayIpa(ipa, language);
		return words ? `<text role="img" aria-label="${words}" data-ipa-of=${attrs}>${ipa}</text>` : whole;
	});
}

/** Moves the roving stop to `to` and focuses it. */
function rove(hits: Element[], to: Element): void {
	for (const el of hits) el.setAttribute('tabindex', el === to ? '0' : '-1');
	(to as HTMLElement | SVGElement).focus();
}

/** Focuses the Loupe once it has drawn, for a few frames at most: it rises a frame or two after the pick. */
function focusLoupe(tries = 6): void {
	const loupe = document.querySelector<HTMLElement>('.loupe');
	if (loupe) loupe.focus({ preventScroll: true });
	else if (tries > 0) requestAnimationFrame(() => focusLoupe(tries - 1));
}

/**
 * The keyboard on the score, and the way back from the Loupe. Returns the listener's removal. `returnTo`
 * is the note to come back to; the pane calls `back` when the selection clears.
 */
export function createNoteKeys(root: HTMLElement, d: NoteKeysDeps) {
	let returnTo: string | null = null;
	const onKey = (e: KeyboardEvent) => {
		const el = (e.target as Element | null)?.closest?.('[data-hit]');
		if (!el || !root.contains(el) || e.metaKey || e.ctrlKey || e.altKey) return;
		const hits = [...root.querySelectorAll(NOTE_HIT)].filter((h) => h.hasAttribute('role'));
		const at = hits.indexOf(el);
		if (at < 0) return;
		let to: Element | undefined;
		switch (e.key) {
			case 'ArrowRight':
				to = hits[Math.min(at + 1, hits.length - 1)];
				break;
			case 'ArrowLeft':
				to = hits[Math.max(at - 1, 0)];
				break;
			case 'Home':
				to = hits[0];
				break;
			case 'End':
				to = hits[hits.length - 1];
				break;
			case 'Enter':
			case ' ':
				returnTo = idOf(el);
				d.pick(returnTo, true);
				focusLoupe();
				break;
			default:
				return;
		}
		if (to) rove(hits, to);
		e.preventDefault();
		e.stopPropagation();
	};
	/* Lane 178 (Dann's VoiceOver walk, 2026-12-21): VoiceOver presses a note with VO + Space, which arrives as a
	   click and never as Enter, so the Loupe opened with no note to come back to and Escape left focus on the window.
	   A click with no pointer behind it (`detail` 0: a screen reader's press, or a keyboard's) is the keyboard's way
	   in too: it takes the note, opens the Loupe, and moves focus into it, as Enter does. A pointer's click changes nothing. */
	const onClick = (e: MouseEvent) => {
		if (e.detail !== 0) return;
		const el = (e.target as Element | null)?.closest?.('[data-hit]');
		if (!el || !root.contains(el) || !el.hasAttribute('role')) return;
		returnTo = idOf(el);
		d.pick(returnTo, true);
		focusLoupe();
	};
	root.addEventListener('keydown', onKey);
	root.addEventListener('click', onClick);
	return {
		/** The Loupe now holds `id` (the singer moved its cursor): Escape comes back there. */
		follow(id: string | null): void {
			if (id && returnTo) returnTo = id;
		},
		/** The selection cleared: if the keyboard opened the Loupe and focus has nowhere to stand, it comes back to the note. */
		back(): void {
			const id = returnTo;
			returnTo = null;
			if (!id) return;
			const active = document.activeElement;
			if (active && active !== document.body && active.isConnected && !active.closest('.loupe')) return;
			requestAnimationFrame(() => {
				const hits = [...root.querySelectorAll(NOTE_HIT)];
				const to = hits.find((h) => idOf(h) === id);
				if (to) rove(hits, to);
			});
		},
		destroy(): void {
			root.removeEventListener('keydown', onKey);
			root.removeEventListener('click', onClick);
		},
	};
}
