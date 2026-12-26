/**
 * The page's side of the underlay's Worker (`underlay.worker.ts`), on the
 * shared client (`worker-client.ts`).
 *
 * `homr-reader.ts` imports this file with a dynamic `import()`, so that nothing is
 * fetched where the browser has no Worker.
 */
import type { StaffBoxLike } from '../staff-geometry';
import type { PaleRow } from './underlay-choose';
import type { PageLayout, ReadUnderlay } from './underlay-page';
import { makeUnderlayReader, type UnderlayParts } from './underlay-reader';
import { recognizeRow } from './underlay-recognize';
import { extenderArm, looksOn } from './underlay-switch';
import type { LookRows, UnderlayRequest, UnderlayResponse } from './underlay.worker';
import type { Look } from './underlay-looks';
import { printedWordsOf, wordPictureOf } from '../../reader/printed-words';
import { workerClient } from '../worker-client';

const ask = workerClient<UnderlayRequest, UnderlayResponse>('the underlay', () => new Worker(new URL('./underlay.worker.ts', import.meta.url), { type: 'module' }));

async function prepareInWorker(image: Blob, musicXml: string, staves: readonly StaffBoxLike[]): Promise<{ layout: PageLayout; rows: Blob[]; pale: PaleRow<Blob>[]; ms: number }> {
	const r = await ask({ image: wordPictureOf(image), musicXml, staves: staves.map((s) => ({ ...s })) });
	if (!('layout' in r)) throw new Error("the underlay's Worker answered the page with looks");
	return { layout: r.layout, rows: r.rows, pale: r.pale, ms: r.ms };
}

/** The second looks (row 181): the Worker decodes the page again and cuts each wanted system as each look says. */
async function looksInWorker(image: Blob, musicXml: string, staves: readonly StaffBoxLike[], wants: { system: number; looks: Look[] }[]): Promise<LookRows[]> {
	const r = await ask({ image: wordPictureOf(image), musicXml, staves: staves.map((s) => ({ ...s })), wants });
	if (!('looks' in r)) throw new Error("the underlay's Worker answered the looks with a page");
	return r.looks;
}

/** The dictionary and the engine, as the page has them; imported only now. */
const seams: UnderlayParts<Blob>['seams'] = () => import('../../underlay-seams').then(({ loadSeams }) => loadSeams());

/** Reads one page's underlay: the Worker, the reader, the seating. Never rejects. */
export const readUnderlayInWorker: ReadUnderlay = makeUnderlayReader<Blob>({
	prepare: prepareInWorker,
	looks: looksInWorker,
	recognize: recognizeRow,
	printed: printedWordsOf,
	seams,
	arm: () => extenderArm(),
	looksOn: () => looksOn(),
});
