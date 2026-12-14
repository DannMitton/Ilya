/**
 * ONE SCREEN AT A TIME (GUIDE and LEARN style refresh, lane 136, 2026-12-11). Dann ruled that tapping a QuickStart
 * opens a screen holding only that QuickStart, with a clear way back, and the brief extends the pattern to every
 * top-level part of the GUIDE and to every LEARN section
 * (`/mnt/project-files/guide/style/brief-guide-learn-style-build_r2_2026-12-11.md`).
 *
 * Every section stays in the DOM. GuideContent.svelte and LearnContent.svelte wrap each screen in
 * `<section data-screen="…">` and hide all but the current one with `hidden`, so the outline tests still read every
 * id in order, server-side rendering still draws the whole text, print still shows everything, and the scroll-spy in
 * `+page.svelte` follows the current screen for free (a hidden heading never intersects).
 *
 * Every way of reaching an anchor already ends in `scrollToAnchor` (the table of contents, a deep link, an in-page
 * link, and Back), so this module plugs in there: `revealScreenOf` is called with the anchor's element before the
 * scroll, opens the screen that holds it, moves focus, and says what to scroll to.
 */
import { flushSync } from 'svelte';
import { pushState, replaceState } from '$app/navigation';
import type { Destination, TabId } from './destinations';
import { headingWrite, onPop, readState, tabWrite, type AppState } from './app-history';

/** The opening screen of each document: the id of its first section. */
export const OPENING = { guide: 'guide-start', learn: 'learn-title' } as const;
export type ReadingDoc = keyof typeof OPENING;

/** The screen each document shows now. Survives a trip to another tab, as the address's anchor does. */
export const readingScreens = $state<Record<ReadingDoc, string>>({ ...OPENING });

/**
 * Where the reader last arrived, for the table of contents to mark (2026-12-13). The page's scroll-spy reads a band a
 * quarter of the way down, which a screen opened from its row or card, or by Back, can leave empty, so the mark stayed
 * on the part just left. The GUIDE's opening is marked as QuickStarts, the entry that lands on it.
 */
export const readingArrival = $state<{ id: string | null }>({ id: null });

const docOf = (screen: string): ReadingDoc => (screen.startsWith('learn') ? 'learn' : 'guide');

/** Focus without scrolling: the scroll is `scrollToAnchor`'s job. A heading takes focus only by script. */
function focusQuietly(el: HTMLElement) {
	if (!el.matches('a, button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
	el.focus({ preventScroll: true });
}

/**
 * Open the screen that holds `el`, move focus, and return the element to scroll to, and whether the screen changed
 * (a new screen is shown at once, never scrolled to smoothly from the old one's position).
 *
 * - Arriving at a screen's own heading scrolls to the screen's top (its back link), and focus goes to the heading;
 *   or, when the screen holds a link back to the screen just left (the QuickStart row, the LEARN card), to that link,
 *   so that Back, ours or the browser's, returns focus to the row that opened the screen.
 * - Arriving at an anchor inside a screen (an entry, a LEARN subsection) scrolls to it and focuses it.
 * - An element outside every screen is returned untouched.
 */
export function revealScreenOf(el: HTMLElement): { target: HTMLElement; switched: boolean } {
	const section = el.closest<HTMLElement>('[data-screen]');
	if (!section) return { target: el, switched: false };
	const next = section.dataset.screen!;
	readingArrival.id = el.id === OPENING.guide ? 'guide-quickstarts' : el.id;
	const doc = docOf(next);
	const previous = readingScreens[doc];
	const switched = previous !== next;
	if (switched) {
		readingScreens[doc] = next;
		flushSync();
	}
	const top = el.id === next || el.dataset.screenTop !== undefined;
	if (!top) {
		focusQuietly(el);
		return { target: el, switched };
	}
	const row = previous !== next ? section.querySelector<HTMLElement>(`a[href="#${previous}"]:not(.screen-back)`) : null;
	if (row) {
		focusQuietly(row);
		// A row far down the opening (the fifth QuickStart on a phone) is scrolled to; a near one keeps the top.
		const below = row.getBoundingClientRect().top - section.getBoundingClientRect().top;
		return { target: below > window.innerHeight * 0.5 ? row : section, switched };
	}
	const heading = section.querySelector<HTMLElement>(`#${CSS.escape(next)}`) ?? el;
	// A visually hidden heading (the openings') hands focus to the block that holds it, which shows a ring.
	focusQuietly(heading.classList.contains('visually-hidden') ? (heading.closest<HTMLElement>('.chapter-band') ?? heading) : heading);
	return { target: section, switched };
}

/**
 * The browser's Back and Forward, ONE listener for the whole app (lane 148 fix 5 extended it; it was GUIDE and LEARN's
 * alone). Each screen change pushes a history entry (the table of contents and the in-page links already do), so a
 * popstate inside GUIDE or LEARN is a screen change: an empty address returns to the opening. The page attaches the
 * rest with `attachAppHistory`: Back to the studio entry returns to the tab the singer left, and Back with the drawer
 * up lowers it (`app-history.ts` holds the rules).
 */
/* Every write goes through SvelteKit's shallow routing (`$app/navigation`), which keeps its own index in each entry; Ilya's
   part sits under `sveltekit:states`, where `readState` looks for it. */
const readers: Partial<Record<ReadingDoc, (id: string) => void>> = {};
export interface AppHistoryDeps {
	destination: () => Destination;
	drawerRaised: () => boolean;
	lowerDrawer: () => void;
	showTab: (tab: TabId) => void;
}
let app: AppHistoryDeps | null = null;
/** The popstate our own `history.back()` causes when a close consumes the drawer's entry: it is ours, so it is ignored. */
let ownBack = false;
let listening = false;

function onPopstate() {
	if (ownBack) {
		ownBack = false;
		return;
	}
	const hash = decodeURIComponent(window.location.hash.slice(1));
	if (!app) {
		for (const doc of Object.keys(readers) as ReadingDoc[]) readers[doc]?.(hash || OPENING[doc]);
		return;
	}
	const act = onPop(readState(history.state), { destination: app.destination(), drawerRaised: app.drawerRaised() });
	if (act.lowerDrawer) app.lowerDrawer();
	if (act.showTab) app.showTab(act.showTab);
	const doc = app.destination();
	if (act.followHash && doc !== 'studio') readers[doc]?.(hash || OPENING[doc]);
}
function listen() {
	if (listening) return;
	listening = true;
	window.addEventListener('popstate', onPopstate);
}

export function onReadingPopstate(doc: ReadingDoc, go: (id: string) => void): () => void {
	readers[doc] = go;
	listen();
	return () => {
		if (readers[doc] === go) delete readers[doc];
	};
}

/** The page's half of the one listener. Returns a detach for the page's own teardown. */
export function attachAppHistory(deps: AppHistoryDeps): () => void {
	app = deps;
	listen();
	return () => {
		app = null;
	};
}

/** A tab change: GUIDE or LEARN opened from the studio pushes one entry (`tabWrite`). */
export function writeTab(from: { destination: Destination; tab: TabId }, to: Destination): void {
	const w = tabWrite(from, to, readState(history.state));
	if (w.kind === 'replace') replaceState('', w.state);
	else if (w.kind === 'push') {
		replaceState('', w.mark);
		pushState('', w.state);
	}
}

/** A heading link in GUIDE or LEARN: the entry carries the destination, and replaces a drawer entry rather than burying it. */
export function writeHeading(destination: Destination, id: string): void {
	const current = readState(history.state);
	const state: AppState = { destination };
	if (headingWrite(current) === 'replace') replaceState(`#${id}`, state);
	else pushState(`#${id}`, state);
}

/** The drawer rose: one entry, no hash, never a duplicate. */
export function pushDrawerEntry(): void {
	const current = readState(history.state);
	if (current.drawer) return;
	pushState('', { ...current, drawer: true });
}

/** The drawer closed by any means but Back: consume its entry, if the current one is it. */
export function consumeDrawerEntry(): void {
	if (!readState(history.state).drawer) return;
	ownBack = true;
	history.back();
}

/** Is this screen hidden now? Read in the two content components' markup. */
export function screenHidden(screen: string): boolean {
	return readingScreens[docOf(screen)] !== screen;
}
