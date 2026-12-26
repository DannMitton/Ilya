/**
 * poem-join-lend.ts: what the page (`routes/+page.svelte`) lends the join of a poem to a scan's words (`poem-join.svelte.ts`).
 */
import { unreadBarsOf, type IngestedLend } from '$lib/score/bar-ranges';
import type { PairingMap } from '$lib/score/pairings';
import type { LineData } from '$lib/types';
import type { JoinDeps } from './poem-join.svelte';
import { poemQuestion } from './poem-question.svelte';

export interface JoinLend {
	doc: JoinDeps['doc'];
	setLyrics: JoinDeps['setLyrics'];
	ingested(): IngestedLend | null;
	scoreText(): string;
	lines(): readonly LineData[];
	pairings(): PairingMap;
	/** The dictionary has loaded. */
	ready(): boolean;
	/** The scan's kept reading is present (`loupePrint.hasScan()`): the join runs only on a song read from a scan. */
	hasScan(): boolean;
}

/** What the page lends the join: the state is null unless the score carries words, a scan's kept reading is present, and it is a scan, and while a question waits about the poem. */
export function joinDeps(l: JoinLend): JoinDeps {
	return {
		doc: l.doc,
		setLyrics: l.setLyrics,
		state: () => {
			const ingested = l.ingested();
			return ingested && !poemQuestion.open && l.scoreText() !== '' && l.hasScan()
				? { scanText: l.scoreText(), lines: l.lines(), events: ingested.result.score.vocalLine, pairings: l.pairings(), unreadBars: unreadBarsOf(ingested), ready: l.ready() }
				: null;
		},
	};
}
