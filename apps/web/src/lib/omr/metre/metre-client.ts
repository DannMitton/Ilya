/**
 * The page's side of the time-signature reader's Worker (`metre.worker.ts`),
 * on the shared client (`worker-client.ts`).
 *
 * A page the Worker cannot read answers null, with the reason in the console,
 * and the join then reads that page as it did before the reader existed. A
 * Worker that fails outright answers null for every page asked of it, and the
 * next read starts another.
 */
import type { MetreRequest, MetreResponse } from './metre.worker';
import type { StaffBoxLike } from '../staff-geometry';
import type { MetreSeen } from './metre-witness';
import { describeError } from '../words/underlay-reader';
import { workerClient } from '../worker-client';

/** One page's windows, read; or null where they could not be. */
export type ReadMetres = (image: Blob, musicXml: string, staves: readonly StaffBoxLike[]) => Promise<MetreSeen[] | null>;

const ask = workerClient<MetreRequest, MetreResponse>('the reader', () => new Worker(new URL('./metre.worker.ts', import.meta.url), { type: 'module' }));

/** Reads one page's windows in the Worker. Never rejects. */
export const readMetresInWorker: ReadMetres = async (image, musicXml, staves) => {
	try {
		const r = await ask({ image, musicXml, staves: staves.map((s) => ({ ...s })) });
		console.info(`[omr] metre: page read in ${(r.ms / 1000).toFixed(1)} s, ${r.seen.length} windows, ${r.seen.filter((s) => s.lab).length} stating a signature${r.unfound ? `, ${r.unfound} voice staves not found` : ''}${r.small ? `, ${r.small} small staves set aside` : ''}`);
		return r.seen;
	} catch (err) {
		console.warn(`[omr] metre: a page could not be read (${describeError(err)})`);
		return null;
	}
};
