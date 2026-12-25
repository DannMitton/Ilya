/**
 * A slur inside a slur, where homr could write one end for two (lane 195).
 *
 * homr gives a note one slur mark: a start, a stop, or a stop and a start. Two slurs that end on one note share one stop,
 * and two that begin on one note share one start, so one of the two had an end with no partner and was not drawn. The
 * voice staff's slurs are read again here with that in mind, inside one bar:
 *
 * 1. **A second start before the first has stopped**: both end at the next stop. Mussorgsky, «Где ты, звёздочка?», bars 6
 *    and 24.
 * 2. **A stop with nothing open, on the note straight after a slur's end**: a longer slur from that slur's own first note.
 *    The same song, bars 8 and 10.
 * 3. **A stop with nothing open, after two notes joined by a tie**: homr-web writes a slur between two notes of one pitch
 *    as a tie, so the start they share went to the tie, and the slur begins on the tie's first note. Glazunov op. 27 no. 2,
 *    bars 4, 6, and 15.
 *
 * Measured on 11 songs: these seven, each as the page prints it, and no other bar. A stop with nothing open anywhere else
 * is a start homr did not see (Sunless 3, bars 33, 35, and 36), and one after a slur from a grace note belongs to a slur
 * from further back (Gurilyov, «Раскаяние», bar 25): both stay as homr wrote them. The second slur is number 2, which
 * MusicXML gives to slurs that overlap and homr gives only to the piano's lower staff.
 */

import { isGrace } from './note-kinds';

const NOTE = /<note[\s>][\s\S]*?<\/note>/g;

/** The note with an end of slur 2 added. */
function withSecondSlur(note: string, type: 'start' | 'stop'): string {
	const slur = `<slur number="2" type="${type}" />`;
	if (/<notations>/.test(note)) return note.replace('<notations>', `<notations>${slur}`);
	if (/<notations\s*\/>/.test(note)) return note.replace(/<notations\s*\/>/, `<notations>${slur}</notations>`);
	return note.replace('</note>', `<notations>${slur}</notations></note>`);
}

/** The bars with every shared slur end written for both slurs that share it. */
export function nestSlurs(measures: readonly string[]): string[] {
	/** Whether a slur from an earlier bar is still open: its stop is not this bar's to pair. */
	let carried = false;
	return measures.map((measure) => {
		const notes = measure.match(NOTE) ?? [];
		if (/<backup[\s>]|<chord\s*\/>/.test(measure)) {
			carried = false;
			return measure;
		}
		const out = [...notes];
		/** The starts still open in this bar, by their note. */
		let open: number[] = [];
		/** The last arc closed in this bar with nothing left open. */
		let last: { from: number; to: number; tie: boolean } | null = null;
		let tieFrom = -1;
		notes.forEach((note, i) => {
			const ties = [...note.matchAll(/<tied[^>]*type="(start|stop)"/g)].map((m) => m[1]);
			if (ties.includes('stop') && tieFrom >= 0 && open.length === 0 && !carried) last = { from: tieFrom, to: i, tie: true };
			if (!ties.includes('stop')) tieFrom = -1;
			if (ties.includes('start') && tieFrom < 0) tieFrom = i;
			for (const [, type] of note.matchAll(/<slur[^>]*type="(start|stop)"/g)) {
				if (type === 'start') {
					// A start while an earlier bar's slur is open says nothing about where that one ends.
					carried = false;
					open.push(i);
				} else if (open.length > 0) {
					const [from, inner] = [open[0], open.length === 2 ? open[1] : -1];
					if (inner > from && inner < i && !isGrace(notes[from])) {
						out[from] = withSecondSlur(out[from].replace(/<slur[^>]*type="start"[^>]*>/, ''), 'start');
						out[i] = withSecondSlur(out[i], 'stop');
					}
					last = { from: inner >= 0 ? inner : from, to: i, tie: false };
					open = [];
				} else if (carried) carried = false;
				else if (last && last.to < i && !isGrace(notes[last.from]) && (last.tie || last.to === i - 1)) {
					out[last.from] = withSecondSlur(out[last.from], 'start');
					out[i] = withSecondSlur(out[i].replace(/<slur[^>]*type="stop"[^>]*>/, ''), 'stop');
					last = null;
				}
			}
		});
		if (open.length > 0) carried = true;
		let k = 0;
		return measure.replace(NOTE, () => out[k++]);
	});
}
