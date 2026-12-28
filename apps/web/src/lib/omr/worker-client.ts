/**
 * The page's side of a Worker that answers one request with one reply (N.204, entry 32): one Worker, started on the first request and kept for
 * the session, and a promise per request. The time-signature reader and the underlay share it.
 *
 * Every request ends. A Worker that fails outright, or one that answers nothing for `SILENT_CHECKS` checks in a row while requests wait,
 * fails every request it holds, and the next request starts another Worker. Before N.204 a Worker that hung left the scan waiting for ever
 * (N204-k-D12).
 *
 * A Worker with a long answer to make says that it is at work (`ALIVE`), and the count starts again: a full page read on a slow phone can take
 * more than the five minutes, and is not a hang (2026-12-26).
 */

/** What a Worker posts between a request and its reply, to say that it is at work. */
export const ALIVE = 'alive';

/** How often a waiting client looks for an answer. */
export const CHECK_MS = 30_000;

/**
 * How many checks may pass with no answer: five minutes. A whole song's time signatures took 8.6 to 33.8 seconds when measured
 * (`metre.worker.ts`), and each answer or `ALIVE` starts the count again, so this ends a hang and leaves a slow phone its time. Checks are counted, not the clock, so a computer that slept for an hour has missed one check, not a hundred. DESK DEFAULT.
 */
export const SILENT_CHECKS = 10;

/** `reader` names the Worker in its errors: "the time-signature reader". `make` starts it (Vite must see `new Worker(new URL(…))` in the caller). */
export function workerClient<Request extends { id: number }, Reply extends { id: number; ok: true } | { id: number; ok: false; error: string }>(reader: string, make: () => Worker) {
	type Answer = Extract<Reply, { ok: true }>;
	let worker: Worker | null = null;
	let nextId = 0;
	let silent = 0;
	let timer: ReturnType<typeof setInterval> | undefined;
	const waiting = new Map<number, { resolve: (r: Answer) => void; reject: (e: Error) => void }>();

	const rest = (): void => {
		clearInterval(timer);
		timer = undefined;
	};

	/** Ends this Worker and fails what it holds. A Worker already replaced touches nothing. */
	const fail = (w: Worker, why: string): void => {
		if (worker !== w) return;
		worker = null;
		rest();
		w.terminate();
		const held = [...waiting.values()];
		waiting.clear();
		for (const { reject } of held) reject(new Error(why));
	};

	const start = (): Worker => {
		const w = make();
		w.onmessage = (e: MessageEvent<Reply | typeof ALIVE>) => {
			const r = e.data;
			if (r === ALIVE) {
				silent = 0;
				return;
			}
			const done = waiting.get(r.id);
			waiting.delete(r.id);
			silent = 0;
			if (waiting.size === 0) rest();
			if (r.ok) done?.resolve(r as Answer);
			else done?.reject(new Error((r as Extract<Reply, { ok: false }>).error));
		};
		w.onerror = (e) => fail(w, `${reader}'s Worker failed (${e.message})`);
		return w;
	};

	return function ask(request: Request extends unknown ? Omit<Request, 'id'> : never): Promise<Answer> {
		return new Promise((resolve, reject) => {
			const id = nextId++;
			try {
				const w = (worker ??= start());
				waiting.set(id, { resolve, reject });
				w.postMessage({ ...request, id });
				if (timer === undefined) {
					silent = 0;
					timer = setInterval(() => {
						if (++silent >= SILENT_CHECKS) fail(w, `${reader}'s Worker stopped answering`);
					}, CHECK_MS);
				}
			} catch (err) {
				waiting.delete(id);
				reject(err instanceof Error ? err : new Error(String(err)));
			}
		});
	};
}
