/**
 * The colours the page's own notation is drawn in, by name (consolidation
 * entry 27). The markup carries the value itself and not a CSS variable,
 * because a saved or printed SVG travels without the app's stylesheet.
 */

/** Notes, stems, slurs, and the Cyrillic: `--ink-primary` in `app.css`. `ink.test.ts` holds each name to its token. */
export const INK = '#1a1612';
/** The stave's own furniture: lines, barlines, clef, key, metre, and rests, a step lighter than the notes: `--ink-stave`. */
export const STAVE_INK = '#3a352f';
/** The IPA line, lighter again than the words it transcribes: `--ink-tertiary`. */
export const IPA_INK = '#6a655f';
