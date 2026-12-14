/**
 * Lane 147: the download total names only the models a read opens (segnet, encoder, decoder), per backend, and matches homr-web's own catalogue.
 */
import { describe, expect, it } from 'vitest';
import { MODEL_465_CATALOG, resolveRole } from 'homr-web/internal';
import { readBytesFor, WASM_READ_BYTES, WEBGPU_READ_BYTES } from './model-bytes';

const sum = (artifactsFor: 'webgpu' | 'wasm-threads') =>
	(['segnet', 'encoder', 'decoder'] as const)
		.map((role) => resolveRole(MODEL_465_CATALOG, role, { artifactsFor, provider: artifactsFor === 'webgpu' ? 'webgpu' : 'wasm' }).artifact.bytes)
		.reduce((a, b) => a + b, 0);

describe('the bytes a score read fetches', () => {
	it('matches the catalogue on WebGPU and on WebAssembly', () => {
		expect(WEBGPU_READ_BYTES).toBe(sum('webgpu'));
		expect(WASM_READ_BYTES).toBe(sum('wasm-threads'));
		expect(WASM_READ_BYTES).toBe(157_482_318);
	});
	it('leaves out the OCR models a read with ocr off never opens', () => {
		expect(WASM_READ_BYTES).toBeLessThan(189_231_827);
		expect(readBytesFor('wasm')).toBe(WASM_READ_BYTES);
		expect(readBytesFor('webgpu')).toBe(WEBGPU_READ_BYTES);
	});
});
