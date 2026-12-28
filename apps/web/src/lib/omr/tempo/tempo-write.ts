/**
 * Tempo marks written into a page's MusicXML as directions, which is how a typeset file carries them (N.178), so the tempo station, the
 * score, and the tempo in force read a scan's marks as they read a file's (`musicxml-directions.ts`).
 *
 * They are written before the pages are joined, into the first part, before the note each goes with. `joinPages` keeps every child of a bar
 * it does not change, so a direction rides with its bar, and no note's text is touched. Pure.
 */
import { firstPartSpan } from '../first-part';
import { MEASURES, NOTES } from '../score-xml';
import type { TempoMark } from './tempo-marks';

const direction = (text: string): string => `<direction placement="above"><direction-type><words>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</words></direction-type></direction>`;

/** The page's MusicXML with the marks in it. A page without marks comes back as it was. */
export function writeTempo(musicXml: string, marks: readonly TempoMark[]): string {
	const span = firstPartSpan(musicXml);
	if (!span || marks.length === 0) return musicXml;
	let bar = -1;
	const part = musicXml.slice(span.from, span.to).replace(MEASURES, (measure) => {
		bar++;
		const mine = marks.filter((m) => m.bar === bar);
		if (mine.length === 0) return measure;
		const before = (note: number | null) => mine.filter((m) => m.note === note).map((m) => direction(m.text)).join('');
		let i = -1;
		const placed = measure.replace(NOTES, (note) => before(++i) + note);
		const alone = before(null);
		return alone ? placed.replace(/<\/measure>$/, () => `${alone}</measure>`) : placed;
	});
	return musicXml.slice(0, span.from) + part + musicXml.slice(span.to);
}
