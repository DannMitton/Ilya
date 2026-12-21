/**
 * choosePath and probeAdapter: which path the score reader is asked for.
 * No browser: the adapter and `navigator.gpu` are stood in for by plain
 * objects, which is what `AdapterLike` and `GpuLike` are for.
 */
import { describe, expect, it } from 'vitest';
import { choosePath, choosePathFor, probeAdapter, FP16_FEATURE, WEBKIT_REASON, type AdapterLike } from './path-choice';

const adapter = (...features: string[]): AdapterLike => ({ features: new Set(features) });

describe('choosePath', () => {
	it('asks for WebGPU, with no reason, where the adapter has shader-f16', () => {
		expect(choosePath({ hasGpu: true, adapter: adapter('timestamp-query', FP16_FEATURE) })).toEqual({
			prefer: 'webgpu',
			reason: null,
		});
	});

	it('asks for WebAssembly where the adapter lacks shader-f16, and says so', () => {
		const choice = choosePath({ hasGpu: true, adapter: adapter('timestamp-query', 'subgroups') });
		expect(choice.prefer).toBe('wasm-threads');
		expect(choice.reason).toContain('lacks shader-f16');
	});

	it('asks for WebAssembly where the browser granted no adapter, and says so', () => {
		const choice = choosePath({ hasGpu: true, adapter: null });
		expect(choice.prefer).toBe('wasm-threads');
		expect(choice.reason).toContain('no WebGPU adapter');
	});

	it('names the error where requestAdapter threw', () => {
		const choice = choosePath({ hasGpu: true, adapter: null, error: 'boom' });
		expect(choice.prefer).toBe('wasm-threads');
		expect(choice.reason).toContain('requestAdapter threw: boom');
	});

	it('asks for WebAssembly where the browser has no navigator.gpu, and says so', () => {
		const choice = choosePath({ hasGpu: false, adapter: null });
		expect(choice.prefer).toBe('wasm-threads');
		expect(choice.reason).toContain('no WebGPU in this browser');
	});
});

describe('probeAdapter', () => {
	it('reports no gpu for undefined and for null', async () => {
		expect(await probeAdapter(undefined)).toEqual({ hasGpu: false, adapter: null });
		expect(await probeAdapter(null)).toEqual({ hasGpu: false, adapter: null });
	});

	it('hands back the adapter the browser granted', async () => {
		const a = adapter(FP16_FEATURE);
		expect(await probeAdapter({ requestAdapter: async () => a })).toEqual({ hasGpu: true, adapter: a });
	});

	it('reports a null adapter as no adapter', async () => {
		expect(await probeAdapter({ requestAdapter: async () => null })).toEqual({ hasGpu: true, adapter: null });
	});

	it('never rejects: a throw from requestAdapter is carried as an error', async () => {
		const probe = await probeAdapter({
			requestAdapter: async () => {
				throw new Error('denied');
			},
		});
		expect(probe).toEqual({ hasGpu: true, adapter: null, error: 'denied' });
	});
});

describe('choosePathFor', () => {
	it('runs the whole decision from navigator.gpu to a choice', async () => {
		expect((await choosePathFor({ requestAdapter: async () => adapter(FP16_FEATURE) })).prefer).toBe('webgpu');
		expect((await choosePathFor({ requestAdapter: async () => adapter() })).prefer).toBe('wasm-threads');
		expect((await choosePathFor(undefined)).prefer).toBe('wasm-threads');
	});

	it('reads on WebAssembly in Safari and every iOS browser, without asking for an adapter', async () => {
		let asked = 0;
		const gpu = { requestAdapter: async () => (asked++, adapter(FP16_FEATURE)) };
		for (const ua of [IPHONE_SAFARI, IPAD_SAFARI, MAC_SAFARI, IPHONE_CHROME, IPHONE_FIREFOX]) {
			expect(await choosePathFor(gpu, ua)).toEqual({ prefer: 'wasm-threads', reason: WEBKIT_REASON });
		}
		expect(asked).toBe(0);
	});

	it('keeps WebGPU for Blink browsers and Firefox on the desktop and Android', async () => {
		const gpu = { requestAdapter: async () => adapter(FP16_FEATURE) };
		for (const ua of [MAC_CHROME, WIN_EDGE, ANDROID_CHROME, MAC_FIREFOX, undefined]) {
			expect((await choosePathFor(gpu, ua)).prefer).toBe('webgpu');
		}
	});
});

const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
/** iPadOS asks for desktop sites by default and calls itself a Mac. */
const IPAD_SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
const MAC_SAFARI = IPAD_SAFARI;
const IPHONE_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1';
const IPHONE_FIREFOX = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/146.0 Mobile/15E148 Safari/605.1.15';
const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const WIN_EDGE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0';
const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const MAC_FIREFOX = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0';
