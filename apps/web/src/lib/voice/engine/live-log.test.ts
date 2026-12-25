/** Audit i-F10: a singer's console says nothing about the microphone or the measurements, unless the address asks for the log. */
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	vi.resetModules();
});

/** What one run with no microphone writes, with this address: `fail()` is the first line of the log. */
async function logged(search: string): Promise<string[]> {
	vi.stubGlobal('location', { search });
	vi.stubGlobal('navigator', {});
	const info = vi.spyOn(console, 'info').mockImplementation(() => {});
	const { LiveCaptureSession } = await import('./live');
	const code = await new Promise((resolve) => {
		void new LiveCaptureSession().start('a', 'bass', { onError: (e: { code: string }) => resolve(e.code) } as never);
	});
	expect(code).toBeTruthy();
	return info.mock.calls.map((c) => String(c[0]));
}

describe('the capture log', () => {
	it('is silent for a singer, in every ordinary address', async () => {
		expect(await logged('')).toEqual([]);
		vi.resetModules();
		expect(await logged('?measure=open&voicelog=0')).toEqual([]);
	});
	it('speaks where the address asks for it', async () => {
		expect(await logged('?voicelog=1')).toContain('[voice-live]');
	});
});
