/** Two pieces of text under one note: how each format says so, and what the pair is (moved from the two parsers, N.204). */
import type { SyllableSegment } from './types';

/** The pair's place in its word is the piece's that has one: in «в‿тре-» «в» is a whole word, and «тре» begins «третий» (N204-b-B1). */
export function placeInWord(segs: readonly SyllableSegment[]): SyllableSegment['type'] {
	const placed = segs.filter((s) => s.type !== 'whole');
	return placed.length === 1 ? placed[0].type : segs[0].type;
}

/**
 * Conservative heuristic elision split for a combined lyric token (Kimi's
 * parser contract + guardrail, 2026-07-12). MNX's stable subset carries no
 * elision markup, so a composer's two-syllables-on-one-note arrives as one
 * token; this splits it ONLY on unambiguous signals — the Unicode undertie
 * (U+203F) or a hard internal space (U+0020) — and deliberately NOT on a
 * soft hyphen (U+00AD), a hyphen, or a lyric extender. When the signal is
 * absent, it does not split and the caller does not set `parseFlag`,
 * because a false split silently corrupts the lyric-to-note alignment,
 * whereas a missed elision is caught by the singer in the correction UI.
 * Each part is typed `'whole'`, since the combined token carries no
 * per-part syllabic role.
 */
export function splitElision(text: string): SyllableSegment[] | undefined {
	const parts = text.split(/[‿ ]+/).filter((p) => p.length > 0);
	if (parts.length <= 1) return undefined;
	return parts.map((p) => ({ text: p, type: 'whole' as const }));
}
