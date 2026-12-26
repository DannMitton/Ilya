/**
 * GUIDE and LEARN, fetched when one is wanted and kept from then on, so that a document that is already here is drawn at once.
 */
import type { Component } from 'svelte';
import type { Language } from '$lib/i18n';

export type ReadingDoc = 'guide' | 'learn';
type Content = Component<{ language: Language; onready?: () => void }>;

const here: Partial<Record<ReadingDoc, Content>> = {};

/** The document, where it has already arrived. */
export const arrived = (doc: ReadingDoc): Content | undefined => here[doc];

/** One download for all who ask while it is on its way. */
const coming: Partial<Record<ReadingDoc, Promise<Content>>> = {};

/**
 * A DOWNLOAD THAT FAILED IS KEPT until `forgetFailure`, so that the page hears of it and says so. Asked a second time, the browser gives the document
 * without the stylesheet that failed: the press on GUIDE took the failure, and the page then drew GUIDE unstyled, with no word to the reader.
 */
export function fetchDocument(doc: ReadingDoc): Promise<Content> {
	return (coming[doc] ??= (doc === 'learn' ? import('./LearnContent.svelte') : import('./GuideContent.svelte')).then(
		({ default: content }) => (here[doc] = content as unknown as Content)
	));
}

/** The page has said that the document did not arrive. The next visit tries again. */
export function forgetFailure(doc: ReadingDoc): void {
	delete coming[doc];
}
