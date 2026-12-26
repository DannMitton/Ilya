import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ScoreReaderResponse } from './score-reader.worker';
import { WorkerScoreReader } from './score-reader';

/** A Worker that answers its start as `starts` says, in turn, and reads every file it is sent. */
class FakeWorker {
	static starts: ('load-error' | 'crash' | 'ready')[] = [];
	static made = 0;
	onmessage: ((e: { data: ScoreReaderResponse }) => void) | null = null;
	onerror: (() => void) | null = null;
	constructor() {
		const start = FakeWorker.starts[FakeWorker.made++] ?? 'crash';
		queueMicrotask(() => {
			if (start === 'crash') this.onerror?.();
			else if (start === 'ready') this.onmessage?.({ data: { type: 'ready' } as ScoreReaderResponse });
			else this.onmessage?.({ data: { type: 'load-error', error: { code: 'WASM_LOAD_FAILED', message: 'no network' } } as unknown as ScoreReaderResponse });
		});
	}
	postMessage(m: { id: number }) {
		queueMicrotask(() => this.onmessage?.({ data: { type: 'result', id: m.id, mnx: '{}' } as ScoreReaderResponse }));
	}
	terminate() {}
}

const file = new File(['x'], 'song.musx');

describe('the Finale reader after a lost connection (N.204 unit n, D5)', () => {
	afterEach(() => vi.unstubAllGlobals());

	it.each(['load-error', 'crash'] as const)('starts again for the next file when its first start ended in a %s', async (first) => {
		vi.stubGlobal('Worker', FakeWorker);
		FakeWorker.starts = [first, 'ready'];
		FakeWorker.made = 0;
		const reader = new WorkerScoreReader();
		await expect(reader.convert(file)).rejects.toMatchObject({ code: 'WASM_LOAD_FAILED' });
		expect(FakeWorker.made).toBe(1);
		await expect(reader.convert(file)).resolves.toBe('{}');
	});
});
