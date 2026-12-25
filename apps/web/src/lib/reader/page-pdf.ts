/**
 * page-pdf — a PDF becomes the same greyscale ink a photograph becomes.
 *
 * N.59 step 8, on Dann's ruling of 2026-08-16 approving `pdfjs-dist` 6.2.108
 * (Apache-2.0, zero runtime dependencies, pinned exactly rather than with a
 * caret because a rasterizer that drifts changes what the reader sees).
 *
 * THIS MODULE IS NEVER IMPORTED STATICALLY. `pdf.mjs` and `pdf.worker.mjs` are
 * 174 KB and 470 KB gzipped, more than the rest of the app put together, so the
 * caller reaches it through a dynamic `import()` on a real PDF and nobody else
 * ever pays. That is the same N.26 law that governs denigma and webmscore, and
 * denigma is heavier still at 1,039,849 bytes gzipped.
 *
 * 400 DPI, per Ruling E. The reader's one measured working point was s = 17.00
 * at 300 dpi, and the ratified retention rule floors s at 20. 400 dpi scales
 * this repertoire's s of about 17 to about 23, which clears the floor with
 * margin. The cost is real and is named rather than hidden: a letter page
 * rasterizes to roughly 3400 x 4400 pixels, and a ten-page PDF is tens of
 * megabytes of ink and about twenty seconds of reading.
 *
 * WHAT IS STORED IS THE PDF, NOT THE RASTERS. That follows Dann's own ruled
 * precedent for `.musx`, which is kept byte for byte and not as its conversion,
 * because "storing the conversion would freeze the song at today's converter".
 * Rasters are today's rasterizer's opinion; the PDF is what the singer had.
 *
 * KNOWN LIMITATION, named rather than discovered later: pdf.js is given no
 * `standardFontDataUrl`, so a PDF that relies on non-embedded standard fonts
 * may render its TEXT wrong. Engraved music embeds its notation fonts, and the
 * reader looks at noteheads and staff rules rather than at text, so this is
 * stated as a boundary and not as a fix.
 */

import { pdfLines, type PdfTextItem } from './pdf-lines';
import { greyscaleCanvasToPng, uprightGreyscalePng } from './page-image';
import { showsMusic } from './page-orientation';
import { undrawnFont } from './pdf-fonts-drawn';
import { printedWords, type PrintedWord, type TextItemLike } from './printed-words';

/** Thrown where the PDF cannot be opened or has no pages. */
export class PdfUnreadableError extends Error {
	readonly code = 'PDF_UNREADABLE';
}

/**
 * Thrown where pdf.js's own JBIG2 decoder silently gave up. N.96: a JBIG2
 * page comes back from `page.render()` with no thrown error and a fully
 * blank canvas, so this is caught after the fact rather than at the call
 * that failed. `hasJbig2Marker` and `canvasIsBlank` are the two tests that
 * together stand in for the error pdf.js never throws.
 */
export class PdfJbig2UndecodedError extends Error {
	readonly code = 'PDF_JBIG2_UNDECODED';
}

/** Thrown where a letter of the PDF's fonts could not be drawn. In a typeset score the clefs, rests, and noteheads are such letters, so the picture is not the page. */
export class PdfSignsUndrawnError extends Error {
	readonly code = 'PDF_SIGNS_UNDRAWN';
}

/** Ruling E's raster resolution. PDF user space is 72 units to the inch. */
const TARGET_DPI = 400;
const PDF_UNITS_PER_INCH = 72;

/**
 * No printed song page is larger than a sheet of tabloid paper (11 x 17 in).
 * A page that CLAIMS to be larger is a scan whose PDF declares the wrong
 * resolution (an A4 sheet scanned at 300 ppi but declared at 96 ppi claims to
 * be 25.8 x 36.5 in), not a bigger piece of paper. Rendered at 400 dpi it
 * would be about 10,333 x 14,611 px, and the reading engine fails on it with
 * no message (night 3, 2026-10-06). Such a page is rendered as if it were a
 * tabloid sheet instead: 4,400 x 6,800 px at the most, in the page's own
 * proportions. Every page that is a real size is untouched.
 */
const MAX_SHEET_LONG_INCHES = 17;
const MAX_SHEET_SHORT_INCHES = 11;

/**
 * The render scale for a page of `widthPt` x `heightPt` PDF units: the
 * 400 dpi scale of Ruling E, reduced only where the page would be larger than
 * a tabloid sheet (either orientation), and then by the one factor that makes
 * it fit. A real-size page returns exactly `TARGET_DPI / 72`, as before.
 */
export function renderScaleFor(widthPt: number, heightPt: number): number {
	const base = TARGET_DPI / PDF_UNITS_PER_INCH;
	const longIn = Math.max(widthPt, heightPt) / PDF_UNITS_PER_INCH;
	const shortIn = Math.min(widthPt, heightPt) / PDF_UNITS_PER_INCH;
	if (!(longIn > 0) || !(shortIn > 0)) return base;
	if (longIn <= MAX_SHEET_LONG_INCHES && shortIn <= MAX_SHEET_SHORT_INCHES) return base;
	return base * Math.min(MAX_SHEET_LONG_INCHES / longIn, MAX_SHEET_SHORT_INCHES / shortIn);
}

/**
 * A plain byte scan for the ASCII filter name `/JBIG2Decode` in the raw PDF.
 * This is a heuristic, not a parse: it will not find the marker if it sits
 * inside a compressed object stream (a `/ObjStm`), which some PDF writers
 * use. It is only ever consulted alongside a blank-canvas result from
 * `page.render()`, so a false negative here just means the blank page falls
 * through to the generic, less specific failure instead of this one -- it
 * cannot manufacture a false JBIG2 report on its own.
 */
function hasJbig2Marker(bytes: Uint8Array): boolean {
	const marker = '/JBIG2Decode';
	const n = marker.length;
	outer: for (let i = 0; i + n <= bytes.length; i++) {
		if (bytes[i] !== 0x2f /* '/' */) continue;
		for (let j = 1; j < n; j++) {
			if (bytes[i + j] !== marker.charCodeAt(j)) continue outer;
		}
		return true;
	}
	return false;
}

/**
 * True where EVERY pixel of the rendered page is at or above a near-white
 * threshold. Exhaustive rather than sampled: a page carrying one stray mark
 * is not blank, and a sample can miss it. A JBIG2 page that pdf.js failed to decode renders as
 * a plain white rectangle -- no thrown error, just nothing painted -- so this
 * is the only signal available after the fact.
 */
function canvasIsBlank(
	ctx: OffscreenCanvasRenderingContext2D,
	width: number,
	height: number
): boolean {
	const NEAR_WHITE = 250;
	const { data } = ctx.getImageData(0, 0, width, height);
	for (let i = 0; i < data.length; i += 4) {
		if (data[i] < NEAR_WHITE) return false;
	}
	return true;
}

type Pdfjs = typeof import('pdfjs-dist');
type PdfPage = import('pdfjs-dist').PDFPageProxy;

type PdfDocument = import('pdfjs-dist').PDFDocumentProxy;

/** A PDF opened by pdf.js in a worker of its own. `close` ends both. */
interface OpenPdf {
	pdfjs: Pdfjs;
	doc: PdfDocument;
	close: () => Promise<void>;
}

/**
 * Opens a PDF with pdf.js's LEGACY build, on the page and in the worker.
 *
 * The modern build calls functions that browsers gained only lately, and carries nothing for a browser without them. The one that
 * matters most is `Math.sumPrecise` (Chrome and Edge 147, Firefox 137, Safari 26.2). Without it, the worker fails on every embedded
 * font, catches its own error, and paints nothing for that font: in a typeset score that is every clef, sharp, rest, notehead, and
 * flag, with no error thrown. The desk found this in Chromium 145, 2026-12-24. The legacy build brings its own copy of each such
 * function but two, and `pdf-shims.ts` brings those.
 *
 * The worker is a module of ours (`pdf-worker.ts`), so the shims stand in it before pdf.js does. pdf.js does not watch a worker it was
 * handed, so a worker that does not load is watched here.
 *
 * `disableFontFace`: the letters of an embedded font are drawn from the outlines in the PDF, and the browser is never handed the font,
 * unless `browserDraws` asks for the browser's own letters (`browserLetters`).
 * `fontExtraProperties`: the outlines stay in reach after the page is drawn, so `undrawnFont` can see that none is missing.
 * `stopAtErrors`, for a page that is drawn: one that pdf.js would leave half drawn, with a line in the console, is an error instead.
 * `cMapUrl`: the character tables a PDF may name and not carry (`scripts/copy-pdfjs-wasm.mjs`); without them such a PDF is refused.
 * `useSystemFonts` is pdf.js's own default for a browser, which `disableFontFace` would turn off.
 */
async function openPdf(bytes: Uint8Array, stopAtErrors: boolean, browserDraws = false): Promise<OpenPdf> {
	let pdfjs: Pdfjs;
	try {
		await import('./pdf-shims');
		pdfjs = await (import('pdfjs-dist/legacy/build/pdf.mjs') as Promise<Pdfjs>);
	} catch (err) {
		throw new PdfUnreadableError(`the PDF reader could not be loaded: ${messageOf(err)}`);
	}
	const port = new Worker(new URL('./pdf-worker.ts', import.meta.url), { type: 'module' });
	const lost = new Promise<never>((_, reject) => (port.onerror = (e) => reject(new Error(`the PDF worker did not load: ${e.message ?? ''}`))));
	const worker = new pdfjs.PDFWorker({ port } as unknown as ConstructorParameters<Pdfjs['PDFWorker']>[0]); // its own types say `null`
	const task = pdfjs.getDocument({ data: bytes, worker, wasmUrl: '/pdfjs-wasm/', cMapUrl: '/pdfjs-cmaps/', disableFontFace: !browserDraws, fontExtraProperties: true, stopAtErrors, useSystemFonts: true });
	const end = () => {
		worker.destroy();
		port.terminate();
	};
	try {
		const doc = await Promise.race([task.promise, lost]);
		return { pdfjs, doc, close: () => task.destroy().finally(end) };
	} catch (err) {
		end();
		throw new PdfUnreadableError(messageOf(err));
	}
}

const messageOf = (err: unknown): string => (err instanceof Error ? err.message : String(err));

/**
 * The page's text items. pdf.js's own `getTextContent` walks its stream with `for await`, which Safari learned only in version 27,
 * and the legacy build does not fill that gap; a reader of the same stream works in every browser Ilya runs in.
 */
async function textItems(page: PdfPage): Promise<Awaited<ReturnType<PdfPage['getTextContent']>>['items']> {
	const reader = page.streamTextContent().getReader();
	const items: Awaited<ReturnType<PdfPage['getTextContent']>>['items'] = [];
	for (;;) {
		const { done, value } = await reader.read();
		if (done) return items;
		items.push(...value.items);
	}
}

/**
 * What was drawn on a page. `pictured`: a picture. `lettered`: letters of a font that can be seen, which a scan with a hidden text layer
 * has not. `hidden`: such a layer. All false where the page cannot say.
 */
interface DrawnOnPage {
	pictured: boolean;
	lettered: boolean;
	hidden: boolean;
}

async function drawnOnPage(pdfjs: Pdfjs, page: PdfPage): Promise<DrawnOnPage> {
	try {
		const { OPS } = pdfjs;
		const ops = await page.getOperatorList();
		const pictures = new Set<number>([OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject, OPS.paintImageXObjectRepeat, OPS.paintImageMaskXObjectGroup, OPS.paintImageMaskXObjectRepeat, OPS.paintInlineImageXObjectGroup]);
		const INVISIBLE = 3;
		const hidden = ops.fnArray.some((fn, i) => fn === OPS.setTextRenderingMode && ops.argsArray[i]?.[0] === INVISIBLE);
		return {
			pictured: ops.fnArray.some((fn) => pictures.has(fn)),
			lettered: !hidden && ops.fnArray.some((fn) => fn === OPS.showText || fn === OPS.showSpacedText),
			hidden,
		};
	} catch (err) {
		console.info(`[omr] what the PDF's page holds was not read: ${messageOf(err)}`);
		return { pictured: false, lettered: false, hidden: false };
	}
}

/** The page's words as the PDF's own text, in the picture's pixels; none where the page holds a picture or invisible text, or cannot say. */
async function textOnPage(page: PdfPage, viewport: ReturnType<PdfPage['getViewport']>, drawn: DrawnOnPage): Promise<PrintedWord[]> {
	if (drawn.pictured || drawn.hidden) return [];
	try {
		const items = await textItems(page);
		return printedWords(items.filter((i) => 'str' in i) as TextItemLike[], (x, y) => viewport.convertToViewportPoint(x, y) as number[]);
	} catch (err) {
		console.info(`[omr] the PDF's own text was not read: ${messageOf(err)}`);
		return [];
	}
}

/** A white sheet the size the page is drawn at, and the page's own view onto it. */
function sheetFor(page: PdfPage) {
	const unit = page.getViewport({ scale: 1 });
	const viewport = page.getViewport({ scale: renderScaleFor(unit.width, unit.height) });
	const canvas = new OffscreenCanvas(
		Math.max(1, Math.round(viewport.width)),
		Math.max(1, Math.round(viewport.height))
	);
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) throw new PdfUnreadableError('no 2d context for the page canvas');
	// A PDF page is transparent where nothing is drawn, and the reader
	// binarises on `img < 128`, so an unpainted background would read as
	// ink over the whole page. Paint the paper white first.
	ctx.fillStyle = '#FFFFFF';
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	return { viewport, canvas, ctx };
}

/**
 * The sheet as a picture. Its pixels, about 60 MB at 400 dpi, are given back at once, so that a page drawn twice never holds two sheets.
 *
 * `upright` sets the page upright from its staff lines, as a photograph dropped alone is (`page-image.ts`). A PDF made on a phone from
 * photographs holds them as the camera had them, and the reader found no music on a page that lay on its side (IMG_6488, 2026-12-25).
 * It is asked for only where the page is a picture and nothing else, and made only where the page shows music (`showsMusic`); a page that stands upright comes back as it was drawn.
 */
async function pictureOf(canvas: OffscreenCanvas, ctx: OffscreenCanvasRenderingContext2D, upright = false): Promise<ArrayBuffer> {
	const png = await (upright ? uprightGreyscalePng(canvas, ctx, showsMusic) : greyscaleCanvasToPng(canvas, ctx));
	canvas.width = canvas.height = 0;
	return png;
}

/**
 * The same page drawn with the browser's own letters, for the reader of the words. The outlines land a fraction of a pixel from them,
 * and each reader does better on one: in «Не пой, красавица» homr lost three sharps and half a bar on the browser's letters, and the
 * word reader read «Өе-рег» for «бе-рег» on the outlines (both measured 2026-12-25). The PDF is opened a second time for this, once a
 * page with letters on it comes, because pdf.js draws all of a document one way. Null where it cannot be drawn: the first picture serves.
 */
function browserLetters(file: File) {
	let opened: Promise<OpenPdf> | null = null;
	return {
		async draw(n: number): Promise<ArrayBuffer | null> {
			try {
				opened ??= file.arrayBuffer().then((b) => openPdf(new Uint8Array(b), true, true));
				const page = await (await opened).doc.getPage(n);
				try {
					const { viewport, canvas, ctx } = sheetFor(page);
					await page.render({ canvas: canvas as unknown as HTMLCanvasElement, canvasContext: ctx as unknown as CanvasRenderingContext2D, viewport }).promise;
					return await pictureOf(canvas, ctx);
				} finally {
					page.cleanup();
				}
			} catch (err) {
				console.info(`[omr] page ${n} was not drawn a second time for its words: ${messageOf(err)}`);
				return null;
			}
		},
		close: async () => void (await opened?.then((pdf) => pdf.close()).catch(() => {})),
	};
}

/**
 * Rasterize a PDF to greyscale PNG ink, in page order.
 *
 * The pages come back as an array because `envelope.run` is ctx-chained across
 * them, which is what makes measure numbering continuous over a whole piece
 * rather than restarting at each page.
 *
 * `maxPages` stops after that many, and exists for N.97's clef-and-key probe,
 * which asks about the FIRST page and would otherwise pay to rasterize a ten-
 * page score twice. Omitted, every page is rendered, which is what the read
 * itself always asks for.
 *
 * `stop`, when given, sees each page's ink as it is rendered and returns true
 * to end the render there (that page is the last one returned). It lets the
 * cover-page search (`score/ingestion/first-staved-page.ts`) look at one page
 * at a time without opening the PDF again for each, and without rendering
 * pages after the one it wanted.
 *
 * `forWords`, when given, is told what the reader of the words needs of each page: the words it holds as text (`printed-words.ts`), and
 * the picture to read them from where that is another one (`browserLetters`). A scan has neither.
 */
export async function rasterizePdf(
	file: File,
	maxPages?: number,
	stop?: (ink: ArrayBuffer, page: number) => boolean | Promise<boolean>,
	forWords?: (page: number, words: PrintedWord[], picture: ArrayBuffer | null) => void
): Promise<ArrayBuffer[]> {
	const bytes = new Uint8Array(await file.arrayBuffer());


	// SCANNED BEFORE `getDocument`, AND THE ORDER IS THE WHOLE POINT. pdf.js
	// TRANSFERS this buffer to its worker, which DETACHES it: after that call
	// `bytes.length` is 0 and any scan of it finds nothing. Reading the marker
	// afterwards reported every PDF as carrying no JBIG2, so the named failure
	// further down could never fire at all. Found 2026-08-24 by a browser
	// negative control that served `/pdfjs-wasm/` as 404: the page came back
	// blank, as it should, under the generic message rather than the JBIG2 one.
	const hasJbig2 = hasJbig2Marker(bytes);

	// Teardown lives on the LOADING TASK, not on the document proxy, which has
	// only `cleanup()`. Holding the task is the only way to release the worker.
	//
	// wasmUrl per N.96: pdf.js's own JBIG2 and JPEG 2000 decoders are WASM
	// modules it fetches lazily from this directory, which
	// `scripts/copy-pdfjs-wasm.mjs` fills at dev and build. Without the option
	// pdf.js builds the literal URL `"null" + "jbig2.wasm"`, fails that fetch,
	// fails the fallback `import()` too, and paints NOTHING: a correctly sized,
	// entirely white page with no error thrown anywhere the app can see it. The
	// trailing slash is required, because pdf.js appends filenames directly.
	const { pdfjs, doc, close } = await openPdf(bytes, true);
	const second = browserLetters(file);

	try {
		if (doc.numPages < 1) throw new PdfUnreadableError('this PDF has no pages');
		const pages: ArrayBuffer[] = [];
		const last = maxPages === undefined ? doc.numPages : Math.min(doc.numPages, maxPages);
		for (let n = 1; n <= last; n++) {
			const page = await doc.getPage(n);
			try {
				const { viewport, canvas, ctx } = sheetFor(page);
				try {
					await page.render({
						canvas: canvas as unknown as HTMLCanvasElement,
						canvasContext: ctx as unknown as CanvasRenderingContext2D,
						viewport,
					}).promise;
				} catch (err) {
					if (hasJbig2) throw new PdfJbig2UndecodedError(`page ${n}: ${messageOf(err)}`);
					throw new PdfSignsUndrawnError(`page ${n} was not drawn whole: ${messageOf(err)}`);
				}
				// N.96: pdf.js's JBIG2 decoder can fail without throwing, leaving
				// the page blank. Caught here, not at the render call, because
				// blank-and-silent is the only symptom -- there is no error to
				// catch. Gated on the byte-scan too, so an ordinary blank page
				// (a real title page, a rest) is not misreported as this.
				if (hasJbig2 && canvasIsBlank(ctx, canvas.width, canvas.height)) {
					// Message here is dev-facing only. What the user sees is the
					// approved bilingual string in i18n.ts, reached by `code`
					// through `rasterizeFirstPage`'s catch in `ScoreUploader` --
					// the same path `PdfUnreadableError` already takes.
					throw new PdfJbig2UndecodedError(
						`page ${n} rendered blank and this PDF contains a /JBIG2Decode stream`
					);
				}
				const undrawn = undrawnFont(page.commonObjs);
				if (undrawn) throw new PdfSignsUndrawnError(`page ${n}: ${undrawn}`);
				const drawn = await drawnOnPage(pdfjs, page);
				pages.push(await pictureOf(canvas, ctx, drawn.pictured && !drawn.lettered));
				if (forWords) {
					const words = await textOnPage(page, viewport, drawn);
					forWords(n, words, drawn.lettered ? await second.draw(n) : null);
				}
				if (stop && (await stop(pages[pages.length - 1], n))) return pages;
			} finally {
				page.cleanup();
			}
		}
		return pages;
	} finally {
		await second.close();
		await close();
	}
}

/**
 * The text a PDF already carries, as the poem.
 *
 * N.108 increment 2. The one intake takes one field, and every dropped file
 * is sniffed into a kind. A PDF is the ONE kind the bytes cannot settle: a
 * born-digital PDF of a poem and a scan of a page of music open with the same
 * four bytes, so the intake asks the singer which it is rather than guessing.
 * This is the answer "the poem".
 *
 * IT IS AN EXTRACTION, NOT AN OCR. pdf.js hands back the text OBJECTS a PDF
 * was written with, so a PDF that was typed has words here and a PDF that was
 * photographed has none. The empty return is therefore a real answer and not a
 * failure, and the caller says so in the singer's own words rather than
 * throwing: a scan answered "the poem" by mistake is a mis-answer, not a
 * broken file.
 *
 * THE LINE BREAKS ARE THE PDF'S OWN. pdf.js marks the end of a laid-out line
 * with `hasEOL`, which is what a poem needs: a line of verse is a line, and
 * joining on spaces would hand the transcription one long paragraph. Items
 * inside a line are joined with nothing, because their own `str` values carry
 * the spacing a PDF writer emitted.
 *
 * The blank lines between stanzas are read from the gaps on the page (`pdf-lines.ts`).
 *
 * It stays lenient where `rasterizePdf` is strict (`stopAtErrors`): a flaw in a page's drawing leaves its words readable.
 */
export async function extractPdfText(file: File): Promise<string> {
	const bytes = new Uint8Array(await file.arrayBuffer());


	const { doc, close } = await openPdf(bytes, false);

	try {
		if (doc.numPages < 1) throw new PdfUnreadableError('this PDF has no pages');
		const pages: string[] = [];
		for (let n = 1; n <= doc.numPages; n++) {
			const page = await doc.getPage(n);
			try {
				pages.push(pdfLines((await textItems(page)).filter((item) => 'str' in item) as PdfTextItem[]).join('\n'));
			} finally {
				page.cleanup();
			}
		}
		// A blank page between two pages of verse is the PDF's own paragraph
		// break and is kept; leading and trailing blank lines are not, because
		// they would arrive in the field as an empty first line.
		return pages.join('\n\n').replace(/^\s+|\s+$/g, '');
	} finally {
		await close();
	}
}
