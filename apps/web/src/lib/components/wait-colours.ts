/** The colours the wait for the reader is drawn in on each document (`ReadingWait.svelte`, `WaitBar.svelte`). */
import type { TabId } from '$lib/destinations';

/** The tab's own wash (its band at 20 percent over white) and label ink (`app.css`), for the three documents; null elsewhere. */
export function waitColours(tab: TabId): { fill: string; ink: string } | null {
	switch (tab) {
		case 'text':
			return { fill: 'var(--sage-wash)', ink: 'var(--sage-ink)' };
		case 'markup':
			return { fill: 'var(--lavender-wash)', ink: 'var(--lavender-ink)' };
		case 'insights':
			return { fill: 'var(--rose-wash)', ink: 'var(--rose-ink)' };
		default:
			return null;
	}
}

/** The line's hue on each document, matching its squircle; sage on the drawer. */
export function waitTone(tab: TabId | null): 'sage' | 'lavender' | 'rose' {
	return tab === 'markup' ? 'lavender' : tab === 'insights' ? 'rose' : 'sage';
}
