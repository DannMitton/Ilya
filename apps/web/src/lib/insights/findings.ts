/**
 * The watch list's entries grouped into the findings page one prints, weighed by
 * how much singing each one covers.
 */
import { soundingFromNotation, fractionToNumber, type ParsedScore, type Pitch, type VocalLineEvent } from '@ilya/score-parser';
import { barNamer, type BarName } from './bar-name';
import type { WatchEntry, WatchKind, WatchList, WatchTransposition } from '$lib/analysis/watchlist';
import type { SecondsFigure } from './seconds';

/** One hazard, anchored by its weightiest instance. */
export interface Finding {
	/** The hazard's identity: the watch kind, split by direction where the copy splits. */
	key: string;
	kind: WatchKind;
	rangeDirection?: 'above' | 'below';
	timbreDirection?: 'open-to-close' | 'close-to-open';
	/** The anchor's printed measure number. */
	measure: string;
	/** The anchor's sung pitch, as spelled in the score. */
	pitch: Pitch;
	/** The anchor's sung vowel, IPA verbatim from the resolver. */
	vowel: string;
	word?: string;
	/** Every instance of this hazard in the watch list, the anchor included. */
	instances: number;
	/** Summed phonation over every instance, in quaver-equivalents, repeats counted. */
	massQuavers: number;
	/** `massQuavers` in seconds, N.123. Absent when the score states no tempo. */
	seconds?: SecondsFigure;
	/**
	 * A range finding's song-level transposition, the watch entry's own
	 * (`WatchEntry.transposition`), which "Try this key" opens the ruler on
	 * (N.94 slice 2). Absent when the watch list found no improving key.
	 */
	transposition?: WatchTransposition;
}

function hazardKey(e: WatchEntry): string {
	const kind = e.kinds[0];
	return kind === 'range' ? `range-${e.rangeDirection ?? 'above'}` : kind;
}

/**
 * One entry per hazard, anchored by its weightiest instance, heaviest first
 * (curation criteria 4 and 5, ruled by Dann 2026-09-11 as a living list).
 *
 * A hazard is a watch entry's headline kind, the kind `watchEntryLine` names
 * it by, with range split by direction because rising above and dropping
 * below are two different findings. Weight is phonation mass: a note's
 * sounding length in quavers, summed over every time the performance order
 * sings it. The anchor is the heaviest instance; a tie keeps the watch list's
 * own severity order. Hazards sort by their summed mass, and a tie keeps the
 * order of their first appearance in the watch list.
 */
export function groupFindings(watchList: WatchList | null, analysisScore: ParsedScore, barName: BarName = barNamer(analysisScore)): Finding[] {
	if (!watchList || watchList.entries.length === 0) return [];

	const massById = new Map<string, number>();
	const eventById = new Map<string, VocalLineEvent>();
	for (const ev of analysisScore.vocalLine) {
		if (ev.type !== 'note' || !ev.pitch) continue;
		eventById.set(ev.id, ev);
		const q = fractionToNumber(soundingFromNotation(ev.duration)) * 8;
		massById.set(ev.id, (massById.get(ev.id) ?? 0) + q);
	}

	const groups = new Map<string, WatchEntry[]>();
	for (const e of watchList.entries) {
		const key = hazardKey(e);
		const g = groups.get(key);
		if (g) g.push(e);
		else groups.set(key, [e]);
	}

	const findings: Finding[] = [];
	for (const [key, entries] of groups) {
		let anchor = entries[0];
		let mass = 0;
		for (const e of entries) {
			const m = massById.get(e.eventId) ?? 0;
			mass += m;
			if (m > (massById.get(anchor.eventId) ?? 0)) anchor = e;
		}
		const ev = eventById.get(anchor.eventId);
		if (!ev?.pitch) continue;
		findings.push({
			key,
			kind: anchor.kinds[0],
			...(anchor.rangeDirection ? { rangeDirection: anchor.rangeDirection } : {}),
			...(anchor.timbreDirection ? { timbreDirection: anchor.timbreDirection } : {}),
			measure: barName(ev.measureIndex),
			pitch: ev.pitch,
			vowel: anchor.vowel,
			...(anchor.word ? { word: anchor.word } : {}),
			instances: entries.length,
			massQuavers: mass,
			...(anchor.transposition ? { transposition: anchor.transposition } : {}),
		});
	}

	// Array.prototype.sort is stable, so equal masses keep first-appearance order.
	return findings.sort((a, b) => b.massQuavers - a.massQuavers);
}

/** The bars of the watch list's passaggio entries, each once, in bar order. */
export function barsNearPassaggio(watchList: WatchList | null): string[] {
	const bars = new Set((watchList?.entries ?? []).filter((e) => e.kinds.includes('passaggio')).map((e) => e.bar));
	const n = (b: string) => (Number.isFinite(parseFloat(b)) ? parseFloat(b) : Infinity);
	return [...bars].sort((a, b) => n(a) - n(b) || a.localeCompare(b));
}
