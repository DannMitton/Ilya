/**
 * The Guide's section anchors that N.174 D.3 (2026-09-27) and lane 132 (2026-12-10) renamed, and the
 * old id each one replaced. A singer may have saved a link carrying an old
 * anchor, so `+page.svelte`'s `handleHashNavigation` reads the old id through
 * `currentGuideAnchor` before it scrolls, and writes the new one to the
 * address bar. The same rule as `restoreSurface`: a stored id changes only
 * with a migration that reads both (ARCHITECTURE.md, invariant 10).
 */
const RENAMED: Readonly<Record<string, string>> = {
	'guide-fit-forecast': 'guide-markup-forecast',
	'guide-fit-characteristics': 'guide-markup-characteristics',
	'guide-fit-notation': 'guide-markup-notation',
	// Lane 132 (2026-12-10): the QuickStarts replace the Walkthrough, and the poem-and-lyrics paragraphs moved into
	// How do I…. Each retired anchor lands on the part of the new GUIDE that now does its work.
	'guide-walkthrough': 'guide-quickstarts',
	'guide-walk-interface': 'guide-start-map',
	'guide-walk-tabs': 'guide-start-map',
	'guide-walk-metadata': 'guide-qs-transcribe',
	'guide-walk-transcribe': 'guide-qs-transcribe',
	'guide-walk-analysis': 'guide-do-word-stack',
	'guide-walk-print': 'guide-do-print',
	'guide-witnesses': 'guide-do-poem-lyrics',
};

/** The retired ids and where each now lands (read by the tests). */
export const RENAMED_GUIDE_ANCHORS: Readonly<Record<string, string>> = RENAMED;

/** The id to scroll to for an anchor read from the address. */
export function currentGuideAnchor(id: string): string {
	return RENAMED[id] ?? id;
}
