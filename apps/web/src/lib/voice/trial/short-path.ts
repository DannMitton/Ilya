/**
 * THE SHORTER VOWEL PATH, A TRIAL (2026-12-28, for Dann to try; nothing in it is ruled). It is on only with `?trial=vowels` in the address, so
 * without it every screen is the released one. This branch only: before any release, either the path is ruled and its words move to `i18n.ts`,
 * or this folder and its four call sites (`grep -rn shortPathOn`) come out.
 */
export function shortPathOn(search: string = typeof location === 'undefined' ? '' : location.search): boolean {
	return new URLSearchParams(search).get('trial') === 'vowels';
}

/** How long the trial's fry test listens. It ends at the first steady fry, so only a singer who has not found one waits this long. */
export const TRIAL_LISTEN_MS = 10_000;
