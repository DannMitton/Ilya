/**
 * The time-signature reader's Worker (QUEUE row 57): one page in, every window
 * of its voice staves read, off the page's thread.
 *
 * The network runs on WebAssembly here, a third of a second or more for a window read in full, and a ninth of that where nothing stands
 * (run 2 of round 6: 8.6 to 33.8 seconds a song in the page's thread, which
 * the desk ruled must not block the page). The page image is decoded here
 * too. Each request is answered with the windows the join needs
 * (`metre-witness.ts`, `MetreSeen`), or with an error string.
 */
import { decodeGreyPage } from '../grey-page';
import { loadMetreNet, METRE_SETTINGS, readPageMetres } from './metre-model';
import { linesBeyond, type StaffBoxLike } from '../staff-geometry';
import type { MetreSeen } from './metre-witness';
import { describeError } from '../words/underlay-reader';
import { ALIVE } from '../worker-client';

export interface MetreRequest {
	id: number;
	image: Blob;
	musicXml: string;
	staves: StaffBoxLike[];
}

export type MetreResponse =
	| { id: number; ok: true; seen: MetreSeen[]; unfound: number; small: number; ms: number }
	| { id: number; ok: false; error: string };

const scope = self as unknown as { onmessage: ((e: MessageEvent<MetreRequest>) => void) | null; postMessage: (m: MetreResponse | typeof ALIVE) => void };

scope.onmessage = async (e) => {
	const { id, image, musicXml, staves } = e.data;
	try {
		const t0 = performance.now();
		const net = await loadMetreNet();
		const page = await decodeGreyPage(image);
		const { reads, unfound, small } = await readPageMetres(page, musicXml, staves, net, METRE_SETTINGS, () => scope.postMessage(ALIVE));
		const seen: MetreSeen[] = reads.map((r) => {
			const L = linesBeyond(r.window.staff, r.window.x0);
			return {
				x0: r.window.x0,
				top: L[0],
				bottom: L[4],
				space: r.window.staff.space,
				lab: r.verdict.lab,
				why: 'why' in r.verdict ? r.verdict.why : null,
				courtesy: r.courtesy,
				start: r.window.kind === 'start',
				...(r.prints ? { prints: r.prints } : {}),
			};
		});
		scope.postMessage({ id, ok: true, seen, unfound, small, ms: performance.now() - t0 });
	} catch (err) {
		scope.postMessage({ id, ok: false, error: describeError(err) });
	}
};
