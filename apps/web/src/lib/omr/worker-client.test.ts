/** N.204, entry 32: the two Workers that read a scan share one client, and every request ends. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALIVE, CHECK_MS, SILENT_CHECKS, workerClient } from './worker-client';

type Req = { id: number; page: string };
type Res = { id: number; ok: true; read: string } | { id: number; ok: false; error: string };

class FakeWorker {
	onmessage: ((e: { data: Res | typeof ALIVE }) => void) | null = null;
	onerror: ((e: { message: string }) => void) | null = null;
	asked: Req[] = [];
	ended = false;
	postMessage(r: Req): void {
		this.asked.push(r);
	}
	terminate(): void {
		this.ended = true;
	}
	answer(i: number, r: Partial<Res>): void {
		this.onmessage!({ data: { id: this.asked[i].id, ...r } as Res });
	}
}

const made: FakeWorker[] = [];
const client = () =>
	workerClient<Req, Res>('the test', () => {
		made.push(new FakeWorker());
		return made[made.length - 1] as unknown as Worker;
	});

beforeEach(() => {
	made.length = 0;
	vi.useFakeTimers();
});
afterEach(() => void vi.useRealTimers());

describe('workerClient', () => {
	it('keeps one Worker, and gives each request its own answer, in any order', async () => {
		const ask = client();
		const a = ask({ page: 'a' });
		const b = ask({ page: 'b' });
		made[0].answer(1, { ok: true, read: 'B' });
		made[0].answer(0, { ok: true, read: 'A' });
		expect([(await a).read, (await b).read]).toEqual(['A', 'B']);
		expect(made).toHaveLength(1);
	});

	it('fails one request where the Worker says so, and keeps the Worker', async () => {
		const ask = client();
		const a = ask({ page: 'a' });
		made[0].answer(0, { ok: false, error: 'no staff' });
		await expect(a).rejects.toThrow('no staff');
		void ask({ page: 'b' });
		expect(made).toHaveLength(1);
	});

	it('fails every request where the Worker fails, and starts another for the next', async () => {
		const ask = client();
		const held = [ask({ page: 'a' }), ask({ page: 'b' })];
		made[0].onerror!({ message: 'boom' });
		for (const h of held) await expect(h).rejects.toThrow("the test's Worker failed (boom)");
		expect(made[0].ended).toBe(true);
		void ask({ page: 'c' });
		expect(made).toHaveLength(2);
	});

	it('ends a request whose Worker never answers', async () => {
		const a = client()({ page: 'a' });
		const said = expect(a).rejects.toThrow("the test's Worker stopped answering");
		vi.advanceTimersByTime(CHECK_MS * SILENT_CHECKS);
		await said;
		expect(made[0].ended).toBe(true);
	});

	it('waits past the limit for a Worker that says it is at work, and ends it once it falls silent', async () => {
		const a = client()({ page: 'a' });
		const said = expect(a).rejects.toThrow("the test's Worker stopped answering");
		for (let i = 0; i < 4; i++) {
			vi.advanceTimersByTime(CHECK_MS * (SILENT_CHECKS - 1));
			made[0].onmessage!({ data: ALIVE });
		}
		expect(made[0].ended).toBe(false);
		vi.advanceTimersByTime(CHECK_MS * SILENT_CHECKS);
		await said;
		expect(made[0].ended).toBe(true);
	});

	it('counts the silence from the last answer, and stops counting when nothing waits', async () => {
		const ask = client();
		const a = ask({ page: 'a' });
		const b = ask({ page: 'b' });
		vi.advanceTimersByTime(CHECK_MS * (SILENT_CHECKS - 1));
		made[0].answer(0, { ok: true, read: 'A' });
		vi.advanceTimersByTime(CHECK_MS * (SILENT_CHECKS - 1));
		made[0].answer(1, { ok: true, read: 'B' });
		expect([(await a).read, (await b).read]).toEqual(['A', 'B']);
		expect(vi.getTimerCount()).toBe(0);
		vi.advanceTimersByTime(CHECK_MS * SILENT_CHECKS * 2);
		expect(made[0].ended).toBe(false);
	});
});
