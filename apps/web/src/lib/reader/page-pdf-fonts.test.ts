/** The PDF's own outlines draw its letters: the notes' picture never asks a browser's font engine, and a page left half drawn is an error (lane 195). */
import { afterAll, describe, expect, it, vi } from 'vitest';

const getDocument = vi.fn((_: unknown) => ({ promise: Promise.resolve({ numPages: 0 }), destroy: async () => {} }));
vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => ({ getDocument, PDFWorker: class { destroy() {} } }));
const ended = vi.fn();
vi.stubGlobal('Worker', class { terminate = ended; });
afterAll(() => vi.unstubAllGlobals());

describe('opening a PDF', () => {
	it('to draw it: the outlines draw the letters and stay in reach, an error stops it, and its worker is ended', async () => {
		const { rasterizePdf } = await import('./page-pdf');
		await expect(rasterizePdf(new File(['%PDF'], 'a.pdf'))).rejects.toThrow('no pages');
		expect(getDocument.mock.calls[0][0]).toMatchObject({ disableFontFace: true, fontExtraProperties: true, stopAtErrors: true, useSystemFonts: true });
		expect(ended).toHaveBeenCalledTimes(1);
	});
	it('for its words: a flaw in the drawing leaves them readable', async () => {
		const { extractPdfText } = await import('./page-pdf');
		await expect(extractPdfText(new File(['%PDF'], 'a.pdf'))).rejects.toThrow('no pages');
		expect(getDocument.mock.calls[1][0]).toMatchObject({ stopAtErrors: false });
	});
});
