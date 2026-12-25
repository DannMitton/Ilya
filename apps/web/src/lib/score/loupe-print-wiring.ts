/**
 * loupe-print-wiring.ts: what the page (`routes/+page.svelte`) lends the singer's print in the Loupe (`loupe-print.svelte.ts`): the stored scan, the bars
 * worth checking, and the way to open the Loupe on one of them.
 */
import type { KeptSystem } from '$lib/library/kept-reading';
import { barsOf, unreadBarsOf, type IngestedLend } from './bar-ranges';
import { barsOfMeasures, firstNoteOfBar, printScan, type PrintDeps } from './loupe-print.svelte';

export interface PrintLend {
	songId(): string;
	ingested(): IngestedLend | null;
	/** The stored scan of the open song: its kept bands, bytes, and file name; null where there is none. */
	stored(): { reading?: { bands?: readonly KeptSystem[] } | null; bytes: ArrayBuffer; fileName: string } | null;
	/** The note ids of the corrected line, in order, for finding a bar's first note. */
	line(): readonly { id: string; type: string; measureIndex: number }[];
	/** The printed bar's number for the Loupe's own, once a bar was divided or joined (`BarLayer.readingLabelOfLabel`). */
	readingLabel?(songLabel: string): string;
	/** The Markup wall is open (`INCLUDE_MARKUP_INSIGHTS`). */
	markupOn: boolean;
	/** The page's three effects, in the order that holds on a phone: MELODY forward, the drawer lowered, the cursor on the note, the Loupe open. */
	show(id: string): void;
}

/** What the page lends the print in the Loupe. */
export function printDeps(l: PrintLend): PrintDeps {
	return {
		songId: l.songId,
		scan: () => {
			const s = l.stored();
			return s?.reading?.bands ? printScan(new File([s.bytes], s.fileName), s.reading.bands) : null;
		},
		toCheck: () => barsOf(unreadBarsOf(l.ingested())),
		bars: () => barsOfMeasures(l.ingested()?.result.score.measures ?? []),
		...(l.readingLabel ? { readingLabel: l.readingLabel } : {}),
		openAt: (bar) => {
			const id = firstNoteOfBar(l.ingested()?.result.score.measures ?? [], l.line(), bar);
			if (!l.markupOn || !id) return;
			l.show(id);
		},
	};
}
