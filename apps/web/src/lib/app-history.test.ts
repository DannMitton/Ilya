import { describe, expect, it } from 'vitest';
import { headingWrite, onPop, readState, tabWrite } from './app-history';

describe('Back stays inside Ilya (lane 148 fix 5)', () => {
	it('reads Ilya’s state from SvelteKit’s shallow-routing slot, and ignores anything else', () => {
		expect(readState(null)).toEqual({});
		expect(readState({ 'sveltekit:history': 3, 'sveltekit:states': { destination: 'guide', drawer: true } })).toEqual({ destination: 'guide', drawer: true });
		expect(readState({ destination: 'studio', tab: 'markup' })).toEqual({ destination: 'studio', tab: 'markup' });
		expect(readState({ destination: 'elsewhere', tab: 'x', drawer: 'yes' })).toEqual({});
	});
	it('opening GUIDE or LEARN from the studio pushes once, marking the tab left', () => {
		expect(tabWrite({ destination: 'studio', tab: 'insights' }, 'guide', {})).toEqual({ kind: 'push', mark: { destination: 'studio', tab: 'insights' }, state: { destination: 'guide' } });
		expect(tabWrite({ destination: 'studio', tab: 'text' }, 'guide', { destination: 'guide' })).toEqual({ kind: 'none' });
		expect(tabWrite({ destination: 'guide', tab: 'guide' }, 'learn', { destination: 'guide' })).toEqual({ kind: 'replace', state: { destination: 'learn' } });
		expect(tabWrite({ destination: 'studio', tab: 'text' }, 'studio', {})).toEqual({ kind: 'none' });
		expect(tabWrite({ destination: 'guide', tab: 'guide' }, 'studio', {})).toEqual({ kind: 'none' });
	});
	it('a heading link replaces the drawer’s entry rather than burying it', () => {
		expect(headingWrite({ drawer: true })).toBe('replace');
		expect(headingWrite({ destination: 'guide' })).toBe('push');
	});
	it('Back lowers the drawer, returns to the tab left, and lets a reading screen follow the address', () => {
		expect(onPop({}, { destination: 'studio', drawerRaised: true })).toEqual({ lowerDrawer: true, showTab: null, followHash: false });
		expect(onPop({ destination: 'studio', tab: 'markup' }, { destination: 'guide', drawerRaised: false })).toEqual({ lowerDrawer: false, showTab: 'markup', followHash: false });
		expect(onPop({ destination: 'guide' }, { destination: 'studio', drawerRaised: false })).toEqual({ lowerDrawer: false, showTab: 'guide', followHash: false });
		expect(onPop({}, { destination: 'guide', drawerRaised: false })).toEqual({ lowerDrawer: false, showTab: null, followHash: true });
		expect(onPop({ destination: 'guide' }, { destination: 'guide', drawerRaised: true })).toEqual({ lowerDrawer: true, showTab: null, followHash: false });
		// A stale drawer entry after a reload does nothing.
		expect(onPop({ drawer: true }, { destination: 'studio', drawerRaised: false })).toEqual({ lowerDrawer: false, showTab: null, followHash: false });
	});
});
