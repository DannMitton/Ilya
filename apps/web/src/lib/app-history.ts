/**
 * BACK STAYS INSIDE ILYA (phone fixes, lane 148, fix 5; Dann 2026-12-14). The rules for what Ilya writes into the
 * browser's history and what a Back or Forward means, as plain functions over `history.state`, so vitest reaches them.
 * The one popstate listener that acts on them is `reading-screens.svelte.ts`'s, extended rather than doubled.
 *
 * - GUIDE and LEARN: opening either from the studio pushes ONE entry, `{ destination }`, after writing the studio tab
 *   the singer left into the current entry (`{ destination: 'studio', tab }`). Back to that entry returns to the tab.
 *   A move between GUIDE and LEARN replaces the entry rather than stacking a second one.
 * - The drawer (where the pull exists): raising it pushes `{ drawer: true }` onto the current state, with no hash, so
 *   GUIDE anchors and QuickStart hashes keep their meaning. Any close consumes that entry with `history.back()`, and the
 *   popstate that back causes is ignored. Back while it is up closes it. A stale drawer entry (after a reload) does nothing.
 * - Tabs inside the studio stay out of history (next version).
 */
import type { Destination, TabId } from './destinations';

export interface AppState {
	destination?: Destination;
	/** The studio tab an entry returns to; written only on a studio entry. */
	tab?: TabId;
	/** The entry the raised drawer pushed. */
	drawer?: true;
}

/** Read whatever the browser holds as Ilya's state; anything else (null, another app's object) reads as empty. */
export function readState(raw: unknown): AppState {
	if (!raw || typeof raw !== 'object') return {};
	// SvelteKit keeps a shallow-routing entry's own state under this key (`$app/navigation`'s `pushState`).
	const inner = (raw as Record<string, unknown>)['sveltekit:states'];
	const s = (inner && typeof inner === 'object' ? inner : raw) as Record<string, unknown>;
	const out: AppState = {};
	if (s.destination === 'studio' || s.destination === 'guide' || s.destination === 'learn') out.destination = s.destination;
	if (typeof s.tab === 'string' && ['text', 'markup', 'insights', 'guide', 'learn'].includes(s.tab)) out.tab = s.tab as TabId;
	if (s.drawer === true) out.drawer = true;
	return out;
}

/** What a tab change writes. `push` adds an entry; `replace` rewrites the current one; `mark` rewrites it before a push. */
export type TabWrite =
	| { kind: 'none' }
	| { kind: 'replace'; state: AppState }
	| { kind: 'push'; mark: AppState; state: AppState };

/** Opening GUIDE or LEARN from the studio pushes once; GUIDE to LEARN replaces; anything else writes nothing. */
export function tabWrite(from: { destination: Destination; tab: TabId }, to: Destination, current: AppState): TabWrite {
	if (to === 'studio' || to === from.destination) return { kind: 'none' };
	if (from.destination === 'studio') {
		if (current.destination === to) return { kind: 'none' }; // never a duplicate
		return { kind: 'push', mark: { ...current, destination: 'studio', tab: from.tab }, state: { destination: to } };
	}
	return { kind: 'replace', state: { ...current, destination: to } };
}

/** A heading link inside GUIDE or LEARN: it carries the destination, and it replaces the drawer's entry rather than burying it. */
export function headingWrite(current: AppState): 'push' | 'replace' {
	return current.drawer ? 'replace' : 'push';
}

/** What a popstate asks of the app. */
export interface PopAction {
	/** Lower the drawer (Back while it was up). */
	lowerDrawer: boolean;
	/** Show this tab (Back to the studio, or Forward to GUIDE or LEARN). */
	showTab: TabId | null;
	/** Let the open reading screen follow the address (GUIDE and LEARN's own screens). */
	followHash: boolean;
}

export function onPop(state: AppState, now: { destination: Destination; drawerRaised: boolean }): PopAction {
	const lowerDrawer = now.drawerRaised && !state.drawer;
	let showTab: TabId | null = null;
	if (state.destination === 'studio' && now.destination !== 'studio') showTab = state.tab ?? 'text';
	else if ((state.destination === 'guide' || state.destination === 'learn') && now.destination !== state.destination) showTab = state.destination;
	const landing = showTab ? (showTab === 'guide' || showTab === 'learn' ? showTab : 'studio') : now.destination;
	// Back over the drawer's own entry lands on the same address, so the reading screen stays where it is.
	return { lowerDrawer, showTab, followHash: landing !== 'studio' && !showTab && !lowerDrawer };
}
