/**
 * The bytes of the models a score read actually fetches (lane 147). homr-web's `models` stage counts against every model a page can need
 * (189,231,827 bytes), the three OCR models included, which a read with `ocr: false` never opens; so its total never arrives. A read opens three:
 * segnet, the encoder, and the decoder, and which files depends on the backend (`homr-web/internal`'s `MODEL_465_CATALOG` and `resolveRole`:
 * fp16 on WebGPU except the decoder, which stays fp32 on WebAssembly; fp32 everywhere else). The numbers are written here, not imported, so the
 * app's bundle does not carry the catalogue; `model-bytes.test.ts` checks them against it.
 */

/** WebGPU: segnet-308-fp16 + encoder-465-fp16 + decoder-465-fp32. */
export const WEBGPU_READ_BYTES = 28_667_207 + 26_466_256 + 47_309_835;
/** WebAssembly (with or without threads): segnet-308-fp32 + encoder-465-fp32 + decoder-465-fp32. */
export const WASM_READ_BYTES = 57_311_361 + 52_861_122 + 47_309_835;

/** The bytes a read on this backend fetches when nothing is cached. */
export function readBytesFor(backend: string): number {
	return backend === 'webgpu' ? WEBGPU_READ_BYTES : WASM_READ_BYTES;
}

/**
 * A `models` event is a download, not a cache hit, when its step up is smaller than this. homr-web reports a cached or verified model by setting
 * its whole size at once (the smallest a read opens is 26.5 MB); a download reports each chunk the network hands over, far below 16 MB.
 */
export const DOWNLOAD_STEP_MAX = 16 * 1024 * 1024;
