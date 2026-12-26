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

export async function fetchDocument(doc: ReadingDoc): Promise<Content> {
	const { default: content } = await (doc === 'learn' ? import('./LearnContent.svelte') : import('./GuideContent.svelte'));
	return (here[doc] = content as Content);
}
