/**
 * Two functions that pdf.js calls and its legacy build does not bring, for a browser without them. Each is written only where it is missing.
 *
 * `ArrayBuffer.prototype.transferToFixedLength` (Chrome 114, Firefox 122, Safari 17.4): the worker packs every font and every letter's
 * outline with it, and without it gives up on the whole page and paints what it had so far.
 * `Response.prototype.bytes` (Chrome 132, Firefox 128, Safari 18): the page fetches the JBIG2 and JPEG 2000 picture decoders with it.
 *
 * Imported before pdf.js, on the page (`page-pdf.ts`) and in the worker (`pdf-worker.ts`). `e2e/pdf-older-browser.test.ts` removes both.
 */
const define = (on: object, name: string, value: unknown) => {
	if (!(name in on)) Object.defineProperty(on, name, { value, writable: true, configurable: true });
};

define(ArrayBuffer.prototype, 'transferToFixedLength', function (this: ArrayBuffer, length: number = this.byteLength): ArrayBuffer {
	const out = new ArrayBuffer(length);
	new Uint8Array(out).set(new Uint8Array(this, 0, Math.min(length, this.byteLength)));
	return out;
});

define(Response.prototype, 'bytes', async function (this: Response): Promise<Uint8Array> {
	return new Uint8Array(await this.arrayBuffer());
});

export {};
