import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** A browser with a worker, on a connection that can be changed. */
function browser(link: Record<string, unknown> | undefined, hostname = 'ilya.test') {
	const said: { type: string; all?: boolean }[] = [];
	const register = vi.fn(async () => new EventTarget());
	const active = { postMessage: (m: { type: string }) => said.push(m) };
	const connection = link && Object.assign(new EventTarget(), link);
	vi.stubGlobal('navigator', { connection, serviceWorker: { ready: Promise.resolve({ waiting: null, active }), register } });
	vi.stubGlobal('location', { hostname });
	vi.stubGlobal('window', new EventTarget());
	return { said, register, connection };
}
const soon = () => new Promise((r) => setTimeout(r, 0));
const KEEP = { type: 'keep-offline-files', all: true };
const PAUSE = { type: 'pause-offline-files' };

let mod: typeof import('./keep-offline');
beforeEach(async () => {
	vi.resetModules();
	mod = await import('./keep-offline');
});
afterEach(() => vi.unstubAllGlobals());

describe('the download for offline use waits its turn', () => {
	it('asks for nothing until the dictionary, its meanings, and the poems have arrived', async () => {
		const { said, register } = browser(undefined);
		let arrive!: () => void;
		void mod.keepOffline(new Promise<void>((r) => (arrive = r)));
		await soon();
		expect(register).not.toHaveBeenCalled();
		expect(said).toEqual([]);
		arrive();
		await soon();
		expect(register).toHaveBeenCalledOnce();
		expect(said).toEqual([KEEP]);
	});

	it('goes ahead when the dictionary failed: an open tab may still be somebody’s only visit', async () => {
		const { said } = browser(undefined);
		await mod.keepOffline(Promise.reject(new Error('no dictionary')));
		await soon();
		expect(said).toEqual([KEEP]);
	});

	it('stops while files are being read, and goes on after the last of them, even one that failed', async () => {
		const { said } = browser(undefined);
		await mod.keepOffline(Promise.resolve());
		let end!: () => void;
		const long = mod.whileReading(() => new Promise<void>((r) => (end = r)));
		await expect(mod.whileReading(() => Promise.reject(new Error('unreadable')))).rejects.toThrow('unreadable');
		await soon();
		expect(said).toEqual([KEEP, PAUSE]);
		end();
		await long;
		await soon();
		expect(said).toEqual([KEEP, PAUSE, KEEP]);
	});

	it('does not begin beside a reading that started first', async () => {
		const { said, register } = browser(undefined);
		let end!: () => void;
		const read = mod.whileReading(() => new Promise<void>((r) => (end = r)));
		await mod.keepOffline(Promise.resolve());
		expect(register).not.toHaveBeenCalled();
		end();
		await read;
		await soon();
		expect(register).toHaveBeenCalledOnce();
		expect(said).toEqual([KEEP]);
	});

	it('leaves a developer’s localhost alone', async () => {
		const { said, register } = browser(undefined, 'localhost');
		await mod.keepOffline(Promise.resolve());
		expect(await mod.whileReading(async () => 'read')).toBe('read');
		await soon();
		expect(register).not.toHaveBeenCalled();
		expect(said).toEqual([]);
	});
});

describe('where data is dear', () => {
	it.each([[{ saveData: true, type: 'wifi' }], [{ type: 'cellular', effectiveType: '4g' }], [{ effectiveType: '2g' }], [{ effectiveType: 'slow-2g' }]])('%o asks for the little that Ilya needs', async (link) => {
		const { said } = browser(link);
		await mod.keepOffline(Promise.resolve());
		await soon();
		expect(said).toEqual([{ ...KEEP, all: false }]);
	});

	it.each([[undefined], [{ type: 'wifi', effectiveType: '4g', saveData: false }], [{ effectiveType: '4g' }]])('%o is a connection for everything', async (link) => {
		const { said } = browser(link);
		await mod.keepOffline(Promise.resolve());
		await soon();
		expect(said).toEqual([KEEP]);
	});

	it('the rest is asked for as soon as the connection changes to wifi, and stops when it changes back', async () => {
		const { said, connection } = browser({ type: 'cellular' });
		await mod.keepOffline(Promise.resolve());
		for (const type of ['wifi', 'cellular']) {
			Object.assign(connection!, { type });
			connection!.dispatchEvent(new Event('change'));
		}
		await soon();
		expect(said.map((m) => m.all)).toEqual([false, true, false]);
	});
});
