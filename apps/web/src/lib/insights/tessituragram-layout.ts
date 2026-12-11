/**
 * tessituragram-layout.ts: the few shapes the compass stave still shares.
 *
 * The tessituragram, the histogram this file once laid out, was removed in
 * lane 123 (N.204; Dann, 2026-12-09, "Sigh. Yes."). `PitchSeconds.svelte`
 * superseded it (Dann, 2026-10-11). What survives is what the compass stave
 * (`compass-stave.ts`, `CompassStave.svelte`) imports: the text-measuring and
 * glyph-box types, and the pitch of each stave line. The file keeps its name
 * so those imports stay where they are.
 */

/** Width in px of `text` at `size` px and `weight`. */
export type Measure = (text: string, size: number, weight: number) => number;
/** A music-font glyph's box in staff spaces, y up from the baseline; null before the font arrives. */
export type GlyphBox = { widthSp: number; top: number; bottom: number };
export type GlyphOf = (name: string) => GlyphBox | null;

/** The MIDI pitch of each of a stave's five lines, bottom to top. */
export const STAVE_LINES: Record<'treble' | 'bass', number[]> = {
	bass: [18, 20, 22, 24, 26], // G2 B2 D3 F3 A3
	treble: [30, 32, 34, 36, 38], // E4 G4 B4 D5 F5
};
