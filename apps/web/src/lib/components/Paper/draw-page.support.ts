/** For the tests that look at a drawn page: a component's HTML as the server draws it, without Svelte's own marks. No effect runs, so nothing is measured. */
import type { Component, ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import InsightsPane from '$lib/insights/InsightsPane.svelte';
import MarkupPane from '$lib/melody/MarkupPane.svelte';
import type { NotationPreferences } from '@ilya/phonology';
import type { Language } from '$lib/i18n';
import SubsequentPage from './SubsequentPage.svelte';
import TitlePage from './TitlePage.svelte';

export const html = <C extends Component<any>>(component: C, props: ComponentProps<C>): string =>
	render(component as Component<Record<string, unknown>>, { props: props as Record<string, unknown> })
		.body.replace(/<!--.*?-->/g, '')
		.replace(/ svelte-[a-z0-9]+/g, '');

const notationPrefs: NotationPreferences = { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false };

const sheet = (language: Language) => ({
	lines: [], language, drawing: { notationPrefs }, pageSize: 'letter' as const, totalPages: 2, legendItems: [], contentTop: 100, contentBottom: 80, rowGap: 4,
});
const frame = { top: 1, bottom: 2, left: 3, right: 4 };
const metadata = { title: 'Песня', composer: '', poet: '', translator: '', opus: '', transcriber: '' };

/** Text's first page with no words; `over` sets what the blank state is handed. */
export const firstTextPage = (language: Language, over: Partial<ComponentProps<typeof TitlePage>> = {}) => html(TitlePage, { ...sheet(language), metadata, frame, ...over });

/** Each document's first page, with no score and no voice. */
export const firstPages = {
	TEXT: (language: Language) => firstTextPage(language),
	MELODY: (language: Language) => html(MarkupPane, { formants: {}, language, notationPrefs }),
	INSIGHTS: (language: Language) => html(InsightsPane, { formants: {}, language }),
};

/** A Text page after the first. */
export const laterTextPage = (language: Language, runningHeader: string) => html(SubsequentPage, { ...sheet(language), pageNumber: 2, runningHeader });
