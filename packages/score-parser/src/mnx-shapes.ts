/** The parts of an MNX file that the parser reads, as they arrive, and the walk over them (`mnx-parser.ts`). */

// ── Loose raw shapes for the incoming JSON ─────────────────────────
// These deliberately model only what the parser reads. Every access is
// still guarded at runtime; the shapes exist so the reading code is
// typed without a cast at each property.

export interface MnxDocument {
	mnx?: { version?: unknown };
	global?: {
		measures?: MnxGlobalMeasure[];
		lyrics?: {
			lineOrder?: unknown;
			lineMetadata?: Record<string, { label?: unknown }>;
		};
	};
	parts?: MnxPart[];
}

export interface MnxGlobalMeasure {
	id?: unknown;
	key?: { fifths?: unknown; mode?: unknown };
	time?: { count?: unknown; unit?: unknown };
	tempos?: Array<{ bpm?: unknown; value?: { base?: unknown; dots?: unknown }; location?: { fraction?: unknown } }>;
	// ── Control flow (W3C MNX global-measure objects) ──────────────────
	// Verified against the MNX reference (w3c-cg.github.io/mnx, 2026-07-17):
	// `repeatStart`/`repeatEnd` are objects (empty for a bare barline; the
	// backward repeat carries an optional `times`); `ending` declares a volta
	// on ONE measure with a bar-count `duration` and a `numbers` pass array;
	// `segno`/`fine` are marker objects with a `location`; `jump` carries a
	// `type` whose enum is exactly `'segno'` and `'dsalfine'` (no Da Capo, no
	// coda family: the MNX format ceiling, §A.78). The `location` of a jump
	// or a marker is not read here, matching the MusicXML parser's measure-level capture.
	repeatStart?: unknown;
	repeatEnd?: { times?: unknown } | unknown;
	ending?: { numbers?: unknown; duration?: unknown; open?: unknown } | unknown;
	segno?: unknown;
	fine?: unknown;
	jump?: { type?: unknown; location?: unknown } | unknown;
}

export interface MnxPart {
	id?: unknown;
	name?: unknown;
	measures?: Array<{
		clefs?: Array<{ clef?: MnxClef; staff?: unknown }>;
		sequences?: Array<{ content?: MnxContentItem[] }>;
	}>;
}

/**
 * Raw MNX clef, as observed in real denigma output (Sharp Excerpt,
 * verified 2026-07-13): `{glyph, sign, staffPosition}`, where
 * `staffPosition` counts staff steps from the MIDDLE line (G clef −2,
 * F clef +2). `octave` is read guardedly for octave-displaced clefs.
 */
export interface MnxClef {
	sign?: unknown;
	staffPosition?: unknown;
	octave?: unknown;
}

export interface MnxContentItem {
	type?: unknown;
	id?: unknown;
	duration?: unknown;
	rest?: unknown;
	notes?: MnxNote[];
	lyrics?: { lines?: Record<string, { text?: unknown; type?: unknown }> };
	markings?: Record<string, unknown>;
	/** Slurs that start here: the start side only, as ties are (MNX schema, `event.slurs`). */
	slurs?: Array<{ target?: unknown }>;
	// Tuplet-shaped items (MNX v17):
	inner?: { duration?: { base?: unknown; dots?: unknown }; multiple?: unknown };
	outer?: { duration?: { base?: unknown; dots?: unknown }; multiple?: unknown };
	content?: MnxContentItem[];
}

export interface MnxNote {
	id?: unknown;
	pitch?: { step?: unknown; octave?: unknown; alter?: unknown };
	ties?: Array<{ target?: unknown }>;
}

/** True when any event in any measure of the part carries lyric lines. */
export function partHasLyrics(part: MnxPart): boolean {
	let found = false;
	forEachEvent(part, (item) => {
		const lines = item.lyrics?.lines;
		if (lines && typeof lines === 'object' && Object.keys(lines).length > 0) found = true;
	});
	return found;
}

/** Visit every content item in a part, recursing into tuplet groups. */
export function forEachEvent(part: MnxPart, visit: (item: MnxContentItem) => void): void {
	const walk = (items: MnxContentItem[] | undefined): void => {
		if (!Array.isArray(items)) return;
		for (const item of items) {
			if (!item || typeof item !== 'object') continue;
			visit(item);
			if (Array.isArray(item.content)) walk(item.content);
		}
	};
	for (const m of part.measures ?? []) {
		for (const seq of m?.sequences ?? []) {
			walk(seq?.content);
		}
	}
}
