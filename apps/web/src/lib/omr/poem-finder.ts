/**
 * The poem printed in a scanned score, found and read (QUEUE row 112). `poem-region.ts` says where a poem may stand and what makes one;
 * this file opens the pages and runs the readers. In the browser only, imported when a scan has been read.
 *
 * It runs once homr has let go of its memory (`homr-reader.ts`, `releaseAfterPages`), one page open at a time, and each page is looked at
 * small (`LOOK_ROWS`). Only a block shaped like a poem is read: with the pre-1918 model the words under the notes were read with, which
 * is still held, and then, where the poem is in the modern spelling, once more with the stock model, as a photographed poem
 * is (`poem-picture.ts`). The first reader is ended before the second is made.
 *
 * Every poem found is kept, in the order of the pages, with a blank line between two. An edition of several songs may print one before each.
 */
import { isOldSpelling } from '$lib/score/ingestion/ocr-guard';
import type { StaffBoxLike } from './metre-windows';
import { clearEdges, leanOf, unlean } from './poem-level';
import { freeStrips, LOOK_ROWS, poemBlocks, poemText, type Block } from './poem-region';
import { levelPage } from './underlay-photo';
import { describeError } from './underlay-reader';

/** A block's place on its page, cut out as a picture. */
export interface PoemPicture extends Pick<Block, 'lines' | 'stanzas'> {
	image: Blob;
}

/** What the finder needs from the outside. Real in the app; fakes in `poem-finder.test.ts`. */
export interface FinderDeps {
	/** The blocks of a page that are shaped like a poem. */
	look(page: Blob, staves: readonly StaffBoxLike[] | null): Promise<PoemPicture[]>;
	/** Read a block with the pre-1918 model, and with the stock one. */
	old(image: Blob): Promise<string>;
	modern(image: Blob): Promise<string>;
	/** End the reader of each. */
	endOld(): Promise<void>;
	endModern(): Promise<void>;
	/** The dictionary, once it has loaded or failed. */
	knownWord(): Promise<(word: string) => boolean>;
}

/**
 * The poem of a scan, or '' where none is printed. `staves` is `OmrReadResult.pageStaves`: a page whose answer did not say where its staves
 * are is not looked at. Never rejects: a poem that cannot be read is not worth the score that was.
 */
export async function findPoem(
	pages: readonly Blob[],
	staves: readonly (readonly StaffBoxLike[] | null | undefined)[],
	deps: FinderDeps,
): Promise<string> {
	try {
		const blocks: PoemPicture[] = [];
		for (const [i, page] of pages.entries()) {
			const on = staves[i];
			if (on !== undefined) blocks.push(...(await deps.look(page, on)));
		}
		if (blocks.length === 0) return '';
		const first: string[] = [];
		for (const b of blocks) first.push(await deps.old(b.image));
		const isKnown = await deps.knownWord();
		const poems = blocks.map((b, i) => poemText(first[i], b, isKnown));
		const modern = blocks.flatMap((_, i) => (poems[i] !== null && !isOldSpelling(first[i], isKnown) ? [i] : []));
		if (modern.length > 0) {
			await deps.endOld();
			try {
				for (const i of modern) poems[i] = poemText(await deps.modern(blocks[i].image), blocks[i], isKnown) ?? poems[i];
			} finally {
				await deps.endModern();
			}
		}
		const found = poems.filter((p): p is string => p !== null);
		console.info(`[omr] poem: ${blocks.length} blocks shaped like one, ${found.length} read as Russian poems`);
		return found.join('\n\n');
	} catch (err) {
		console.info(`[omr] poem: not looked for (${describeError(err)})`);
		return '';
	}
}

/** The real `look`: the page drawn small, its blocks found, and each cut out of the page at its full size. */
export async function lookInBrowser(page: Blob, staves: readonly StaffBoxLike[] | null): Promise<PoemPicture[]> {
	const strips = freeStrips(staves);
	if (strips.length === 0) return [];
	const bitmap = await createImageBitmap(page);
	try {
		const scale = Math.min(1, LOOK_ROWS / bitmap.height);
		const small = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
		const { width, height } = small;
		const ctx = small.getContext('2d')!;
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(bitmap, 0, 0, width, height);
		const rgba = ctx.getImageData(0, 0, width, height).data;
		const data = new Uint8Array(width * height);
		for (let i = 0; i < data.length; i++) data[i] = rgba[i * 4];
		const out: PoemPicture[] = [];
		const level = clearEdges(levelPage({ width, height, data }, staves ?? []));
		for (const strip of strips) {
			const lean = leanOf(level, Math.floor(strip.y0 * height), Math.floor(strip.y1 * height));
			for (const b of poemBlocks(unlean(level, lean), strip)) {
				const [x, y, w, h] = [b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0].map((v) => Math.round(v / scale));
				const cut = new OffscreenCanvas(w, h);
				const on = cut.getContext('2d')!;
				// Each column is drawn as much higher as `unlean` took it lower, so a leaning line is cut level.
				on.setTransform(1, -lean, 0, 1, -x, lean * (bitmap.width / 2) - y);
				on.drawImage(bitmap, 0, 0);
				out.push({ image: await cut.convertToBlob({ type: 'image/png' }), lines: b.lines, stanzas: b.stanzas });
			}
		}
		return out;
	} finally {
		bitmap.close();
	}
}

/** `findPoem` with the browser's own parts. */
export async function findPoemInBrowser(
	pages: readonly Blob[],
	staves: readonly (readonly StaffBoxLike[] | null | undefined)[],
	knownWord: FinderDeps['knownWord'],
): Promise<string> {
	const { linesOf, photoWorkerArgs, recognizeRow } = await import('./underlay-recognize');
	const start = async () => {
		const worker = await (await import('tesseract.js')).createWorker(...photoWorkerArgs(location.origin, 'modern'));
		await worker.setParameters({ tessedit_pageseg_mode: '6' as never });
		return worker;
	};
	let stock: ReturnType<typeof start> | null = null;
	return findPoem(pages, staves, {
		look: lookInBrowser,
		old: recognizeRow.block,
		endOld: recognizeRow.end,
		modern: async (image) => linesOf((await (await (stock ??= start())).recognize(image, {}, { blocks: true })).data.blocks).join('\n'),
		endModern: async () => void (await stock?.then((w) => w.terminate())),
		knownWord,
	});
}
