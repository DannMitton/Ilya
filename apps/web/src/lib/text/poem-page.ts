/**
 * Where a page read as a poem goes. A dropped file is routed by what it is, whichever view shows (Dann 2026-10-16): a page
 * with no staves, and a PDF whose text layer yields text, are a poem, and a poem goes to Poem, never to the sung text.
 *
 * The page hands in what it holds and the three things it can do. Where Poem already holds text, the page's one replace
 * dialog is asked first, safe answer last.
 */
import type { Landing } from './input-views.svelte';

export interface PoemPageDeps {
	/** The text the Poem field holds now. */
	held: string;
	/** Put the page's text in the Poem field and do what follows a Poem change. */
	put: (text: string) => void;
	/** Ask before replacing, and call `replace` only on the destructive answer. */
	ask: (replace: () => void) => void;
	/** Say where the content went. */
	land: (where: Landing) => void;
}

/** `where` is 'both' for the poem printed in a score whose words have gone to Lyrics. */
export function routePoemPage(text: string, deps: PoemPageDeps, where: Landing = 'poem'): void {
	const replace = () => {
		deps.put(text);
		deps.land(where);
	};
	if (deps.held.trim() === '') replace();
	else deps.ask(replace);
}
