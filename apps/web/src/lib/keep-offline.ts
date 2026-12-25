/**
 * WHEN the rest of Ilya is downloaded for use offline. `static/sw.js` does the downloading; this says when it may.
 *
 * AFTER THE SINGER'S OWN WORK, NEVER BESIDE IT. The worker starts once the dictionary, its full meanings, and the poems have arrived
 * (`loader.ts`), and it stops while a score or a poem is being read.
 *
 * NOT ON DATA THE SINGER PAYS FOR. The whole of it is about 23 MB. Where the browser says that it is saving data, or that the connection
 * is cellular or very slow, the worker keeps Ilya itself and whatever this browser has already downloaded, and the rest waits for a better
 * connection. Chrome says so on Android. Safari and Firefox never do. On a phone or a tablet, silence counts as cellular: each part is
 * kept once the singer has used it, and no singer pays for what they never asked for. On a computer the download goes ahead.
 */
interface Connection extends EventTarget {
	saveData?: boolean;
	type?: string;
	effectiveType?: string;
}
const connection = (): Connection | undefined => (navigator as Navigator & { connection?: Connection }).connection;

/** A phone or a tablet. An iPad calls itself a Macintosh, and no Macintosh has a touch screen. */
const isHandheld = (): boolean =>
	/Android|iPhone|iPad|iPod|Mobile|Tablet/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** True where the browser says that data is dear, or where a phone or a tablet does not say what it is connected to. */
export const dataIsDear = (c: Connection | undefined = connection()): boolean =>
	c?.saveData === true ||
	c?.type === 'cellular' ||
	c?.effectiveType === '2g' ||
	c?.effectiveType === 'slow-2g' ||
	((!c?.type || c.type === 'unknown') && isHandheld());

/** `localhost` is a developer's, and has no worker (`app.html`). */
const hasWorker = (): boolean =>
	typeof navigator !== 'undefined' && 'serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname);

/** Everything Ilya needs on its first open has arrived, or has failed to. */
let free = false;
let registered = false;
/** Files being read now. */
let reads = 0;

/** A waiting worker is told first: it is the next one to serve. */
function tell(message: { type: 'keep-offline-files'; all: boolean; used: string[] } | { type: 'pause-offline-files' }): void {
	navigator.serviceWorker.ready.then((r) => (r.waiting ?? r.active)?.postMessage(message)).catch(() => {});
}
function register(): void {
	registered = true;
	navigator.serviceWorker
		.register('/sw.js')
		.then((r) =>
			r.addEventListener('updatefound', () => {
				const next = r.installing;
				next?.addEventListener('statechange', () => next.state === 'installed' && keep());
			}),
		)
		.catch(() => {});
}
/** What this page has loaded, as the worker's list names it: a part the singer has used is worth keeping anywhere. */
const used = (): string[] =>
	performance.getEntriesByType('resource').map((e) => new URL(e.name)).filter((u) => u.origin === location.origin).map((u) => u.pathname);
function keep(): void {
	if (!free || reads > 0) return;
	if (!registered) register();
	tell({ type: 'keep-offline-files', all: !dataIsDear(), used: used() });
}

/** Called once, by the layout. `loaded` settles when everything Ilya needs on its first open has arrived, or has failed to. */
export async function keepOffline(loaded: Promise<unknown>): Promise<void> {
	if (!hasWorker()) return;
	await loaded.catch(() => {});
	free = true;
	keep();
	window.addEventListener('online', keep);
	connection()?.addEventListener?.('change', keep);
}

/** A score or a poem is being read: the download waits until the last one is done. */
export async function whileReading<T>(read: () => Promise<T>): Promise<T> {
	if (reads++ === 0 && registered) tell({ type: 'pause-offline-files' });
	try {
		return await read();
	} finally {
		reads--;
		keep();
	}
}
