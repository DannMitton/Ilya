/** The PDF's own outlines draw its letters: a browser's font engine is never asked (lane 195). */
import { describe, expect, it, vi } from 'vitest';

const getDocument = vi.fn((_: unknown) => ({ promise: Promise.resolve({ numPages: 0 }), destroy: async () => {} }));
vi.mock('pdfjs-dist', () => ({ getDocument, GlobalWorkerOptions: {} }));
vi.mock('pdfjs-dist/build/pdf.worker.mjs?url', () => ({ default: 'worker.mjs' }));

describe('rasterizePdf', () => {
	it('opens the PDF with the browser\'s fonts out of it', async () => {
		const { rasterizePdf } = await import('./page-pdf');
		await expect(rasterizePdf(new File(['%PDF'], 'a.pdf'))).rejects.toThrow('no pages');
		expect(getDocument.mock.calls[0][0]).toMatchObject({ disableFontFace: true });
	});
});
