/**
 * Lane 149: the gloss-end sigils, drawn as one SVG each (ring and mark together),
 * the same paths on the page, the word card, and the legend.
 *
 * The circled T marks a French gloss that Ilya machine-translated from the
 * English Wiktionary gloss (ruled by Dann 2026-12-14 05:59 UTC, option A, on
 * condition that the T is optically centred in its ring). The circled torso marks
 * the singer's own gloss (her song edit, or her glossary), the "Manual entry"
 * sigil the page already uses for a stress she set.
 *
 * CENTRING. The T is a traced path, not a font glyph, so its ink box is known
 * exactly: x 4.6 to 11.4 and y 4.4 to 11.6 in a 16-unit box, centred on the
 * ring's centre (8, 8) in both axes. The torso is the legend's own path
 * (`LegendItems.svelte`), whose ink box is x 2 to 14 and y 1 to 14, scaled by
 * 0.5625 (the legend's 9-in-16) and translated so that box is centred on (8, 8).
 * Measured in the rendered output at 2x: see the lane 149 report.
 */
import { dictionaryGloss, type CardWord } from '$lib/text/card-meanings';

export type GlossSigilKind = 'machine' | 'own';

export const SIGIL_VIEWBOX = '0 0 16 16';
/** The ring: centre (8, 8), radius 7.5 to the stroke's centre, stroke 1 unit. */
export const SIGIL_RING = { cx: 8, cy: 8, r: 7.5, stroke: 1 };
/** The T: crossbar 6.8 by 1.3 units, stem 1.4 wide; ink box 6.8 by 7.2, centred on (8, 8). */
export const SIGIL_T_PATH = 'M4.6 4.4H11.4V5.7H8.7V11.6H7.3V5.7H4.6Z';
export const SIGIL_T_INK = { x: 4.6, y: 4.4, width: 6.8, height: 7.2 };
/** The torso (head and shoulders), as `LegendItems.svelte` draws it. */
export const SIGIL_TORSO_PATH = 'M8 1a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 14s-1 0-1-1 1-5 6-5 6 4 6 5-1 1-1 1H3z';
const TORSO_SCALE = 0.5625;
/** Centre of the torso's ink box (x 2 to 14, y 1 to 14) moved to (8, 8). */
export const SIGIL_TORSO_TRANSFORM = `translate(${8 - TORSO_SCALE * 8} ${8 - TORSO_SCALE * 7.5}) scale(${TORSO_SCALE})`;

/** The inner SVG markup of a sigil (ring and mark), for `{@html}`. */
export function glossSigilInner(kind: GlossSigilKind): string {
	const { cx, cy, r, stroke } = SIGIL_RING;
	const ring = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${stroke}"/>`;
	const mark = kind === 'machine' ? `<path d="${SIGIL_T_PATH}" fill="currentColor"/>` : `<path d="${SIGIL_TORSO_PATH}" fill="currentColor" transform="${SIGIL_TORSO_TRANSFORM}"/>`;
	return ring + mark;
}

/**
 * Which gloss-end sigil a word's printed gloss carries, if any.
 * - `own`: the singer's song edit (non-empty) or her glossary supplies the gloss, in either language.
 * - `machine`: the dictionary supplies it, the page is French, and it is a machine translation.
 * A song edit that reads as one of the dictionary's own meanings was chosen in the word card (lane 183), so it is the
 * dictionary's: no torso, and the T where that meaning is a machine translation.
 */
export function glossSigilFor(
	word: Partial<CardWord>,
	language: string,
	override: { text: string; source: string } | undefined,
): GlossSigilKind | null {
	if (override) {
		if (override.source === 'glossary' && override.text) return 'own';
		if (override.source === 'song') {
			if (!override.text) return null;
			const chosen = dictionaryGloss(word, override.text, language === 'fr' ? 'fr' : 'en');
			return chosen ? (language === 'fr' && chosen.machine ? 'machine' : null) : 'own';
		}
	}
	if (language === 'fr' && word.glossMachine && word.gloss) return 'machine';
	return null;
}
