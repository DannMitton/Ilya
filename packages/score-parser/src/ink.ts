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

/**
 * Turning-pitch layer colour: the lavender JEWEL step, `--lavender-jewel` in
 * app.css (ratified 2026-10-30, row 165). Baked as hex because this module is
 * pure and DOM-free; keep in sync with the app token. LAVENDER CODES MUSIC AND
 * VOICE, and the turning pitches are formant-derived VOICE DATA (it was sage
 * until 2026-08-27). The jewel and not the band, so a head stands apart from
 * the black notes: 6.82:1 on white and 2.64:1 against the notation ink.
 */
export const TURNING_COLOUR = '#6C4D8C';
