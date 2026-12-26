/** The slurs of an MNX file (N.204, row f-D-delta2). MNX marks the start side only and names the event the slur ends on, as it does for ties. */
import type { ParseWarning, VocalLineEvent } from './types';

/** A slur as the file gives it: the event it starts on, and the file's own id for the event it ends on. */
export interface MnxSlurStart {
	eventId: string;
	target: string;
}

/** Writes each MNX slur on the two events it joins, partners named. True where any slur found both. */
export function pairMnxSlurs(vocalLine: VocalLineEvent[], eventIds: ReadonlyMap<string, string>, starts: readonly MnxSlurStart[], warnings: ParseWarning[]): boolean {
	const at = new Map(vocalLine.map((e, i) => [e.id, i] as const));
	let paired = false;
	starts.forEach((s, k) => {
		const from = at.get(s.eventId);
		const to = at.get(eventIds.get(s.target) ?? '');
		if (from === undefined || to === undefined || to <= from) {
			warnings.push({ code: 'slur-ends-unpaired', message: `Slur target '${s.target}' is not a later note of the vocal line; slur dropped.`, location: { eventId: s.eventId } });
			return;
		}
		// A number of its own for each slur, because MNX pairs by target and MusicXML by number.
		(vocalLine[from].slurs ??= []).push({ type: 'start', number: k + 1, partnerEventId: vocalLine[to].id });
		(vocalLine[to].slurs ??= []).push({ type: 'stop', number: k + 1, partnerEventId: vocalLine[from].id });
		paired = true;
	});
	return paired;
}
