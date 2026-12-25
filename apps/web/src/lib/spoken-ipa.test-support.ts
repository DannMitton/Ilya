/** Rendered markup as the eye reads it: a symbol's words for a screen reader (`spoken-ipa.js`) and Svelte's hydration comments taken off. */
export const drawn = (html: string): string =>
	html.replace(/<!--[\s\S]*?-->/g, '').replace(/<span data-said="[^"]*"><span aria-hidden="true">([^<]*)<\/span><\/span>/g, '$1');
