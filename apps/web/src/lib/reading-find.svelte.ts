/**
 * FIND, ACROSS THE GUIDE AND LEARN (2026-12-14). Lane 136 shows one screen at a time and hides the rest with
 * `hidden`, so the browser's own find no longer reaches most of the text, and only one of the two documents is ever
 * mounted. Dann ruled that Find searches both (2026-12-11), and its wording on 2026-12-14 at 01:02 UTC.
 *
 * The index is read from the documents as they render, not from their source: on first use each document is mounted
 * once into a detached element, in the reader's language, its text is walked, and it is unmounted at once. The text is
 * cut into UNITS, one per element that carries an id (a heading, an entry, a LEARN subsection), because an id is what a
 * result can open. A unit runs from its anchor to the next one, in document order.
 *
 * Matching ignores case, accents, stress marks, and the apostrophe's forms, and folds œ and æ, so that a French reader
 * who types « ecran » finds « écran » and a Russian word typed without its stress mark still matches. ⟨й⟩ stays ⟨й⟩:
 * folding it into ⟨и⟩ would answer a search for one letter with the other.
 */
import { flushSync, mount, unmount, type Component } from 'svelte';
import { calmScroll } from './calm-scroll';
import type { Language } from './i18n';
import type { ReadingDoc } from './reading-screens.svelte';

/** What the field holds, shared by every Find field (the drawer's and the phone opening's), so Back restores it. */
export const findState = $state({ query: '' });

/** At most this many results are listed; the true total is said. */
export const FIND_CAP = 40;

export interface FindUnit {
	doc: ReadingDoc;
	/** The anchor a result opens. */
	id: string;
	/** The screen's own title, then the nearest heading at or above the anchor (the same text when they coincide). */
	screen: string;
	heading: string;
	/** The unit's text as read, whitespace collapsed, and its folded twin with a map back. */
	text: string;
	folded: string;
	map: number[];
}

export interface FindResult {
	unit: FindUnit;
	/** Where the first match falls in `unit.text`, and how long it is there. */
	at: number;
	length: number;
	/** Did the match fall in the heading? Those rank first. */
	inHeading: boolean;
}

/* ── Folding ──────────────────────────────────────────── */

const SPACE = /[\s\u00A0\u202F\u2009]/;

/** One character's folded form: may be empty (a combining mark) or two letters (œ). */
function foldChar(c: string): string {
	if (SPACE.test(c)) return ' ';
	if (c === 'й' || c === 'Й') return 'й';
	if (c === '’' || c === '‘' || c === 'ʼ') return "'";
	const lower = c.toLowerCase();
	if (lower === 'œ') return 'oe';
	if (lower === 'æ') return 'ae';
	return lower.normalize('NFD').replace(/\p{M}/gu, '');
}

/** Fold a text, collapsing runs of space, and say for each folded character which source character it came from. */
export function fold(text: string): { folded: string; map: number[] } {
	let folded = '';
	const map: number[] = [];
	for (let i = 0; i < text.length; i++) {
		const f = foldChar(text[i]);
		for (const ch of f) {
			if (ch === ' ' && (folded.length === 0 || folded.endsWith(' '))) continue;
			folded += ch;
			map.push(i);
		}
	}
	return { folded, map };
}

/** A query long enough to search: two characters, or one that is not a Latin letter or digit (щ, ɨ). */
export function searchable(query: string): string | null {
	const q = fold(query).folded.trim();
	if (q.length >= 2) return q;
	if (q.length === 1 && !/[a-z0-9']/.test(q)) return q;
	return null;
}

/* ── Reading a rendered document into units ───────────── */

const SKIP = 'script, style, svg, .screen-back, .find-slot, .reading-find';
const HEADING = /^H[1-6]$/;
const BLOCK = 'p, li, td, th, dt, dd, h1, h2, h3, h4, h5, h6, div, figcaption, blockquote';

/** Walk one rendered document and cut it into units. Also used on the live page, to find the match on arrival. */
export function readUnits(root: ParentNode, doc: ReadingDoc): FindUnit[] {
	const units: FindUnit[] = [];
	let raw: { id: string; screen: string; heading: string; parts: string[] } | null = null;
	const close = () => {
		if (!raw) return;
		const text = raw.parts.join('').replace(/\s+/g, ' ').trim();
		const { folded, map } = fold(text);
		if (text) units.push({ doc, id: raw.id, screen: raw.screen, heading: raw.heading, text, folded, map });
		raw = null;
	};
	for (const section of root.querySelectorAll<HTMLElement>('[data-screen]')) {
		const screenHeading = section.querySelector<HTMLElement>(`#${CSS.escape(section.dataset.screen!)}`);
		const screen = clean(screenHeading?.textContent ?? '');
		let heading = screen;
		const walker = document.createTreeWalker(section, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
			acceptNode: (n) =>
				n instanceof Element && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
		});
		for (let n: Node | null = walker.currentNode; n; n = walker.nextNode()) {
			if (n instanceof Element) {
				if (n.id && n !== section) {
					close();
					if (HEADING.test(n.tagName)) heading = clean(n.textContent ?? '');
					raw = { id: n.id, screen, heading, parts: [] };
				}
				// A block boundary is a word boundary in the folded text.
				if (raw && /^(P|LI|TD|TH|DT|DD|H[1-6]|DIV|FIGCAPTION|BLOCKQUOTE|TR|BR)$/.test(n.tagName)) raw.parts.push(' ');
			} else if (raw) {
				raw.parts.push(n.nodeValue ?? '');
			}
		}
		close();
	}
	return units;
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/* ── The index, built once per language ───────────────── */

type Loader = () => Promise<{ default: Component<{ language: Language; whole: boolean }> }>;
const LOADERS: Record<ReadingDoc, Loader> = {
	guide: () => import('./components/Reading/GuideContent.svelte') as never,
	learn: () => import('./components/Reading/LearnContent.svelte') as never,
};

const built = new Map<Language, Promise<FindUnit[]>>();

async function readDocument(doc: ReadingDoc, language: Language): Promise<FindUnit[]> {
	const { default: Content } = await LOADERS[doc]();
	const host = document.createElement('div');
	const app = mount(Content, { target: host, props: { language, whole: true } });
	flushSync();
	try {
		return readUnits(host, doc);
	} finally {
		void unmount(app);
	}
}

/** Both documents' units in this language, read on first call and kept. */
export function findIndex(language: Language): Promise<FindUnit[]> {
	let p = built.get(language);
	if (!p) {
		p = Promise.all([readDocument('guide', language), readDocument('learn', language)]).then((a) => a.flat());
		p.catch(() => built.delete(language));
		built.set(language, p);
	}
	return p;
}

/* ── Searching ────────────────────────────────────────── */

/**
 * Every unit that holds the query, one result each: the current document's first, and within a document those whose
 * heading holds the query first, then the rest in reading order.
 */
export function search(units: FindUnit[], query: string, current: ReadingDoc): FindResult[] {
	const q = searchable(query);
	if (!q) return [];
	const results: FindResult[] = [];
	for (const unit of units) {
		const k = unit.folded.indexOf(q);
		if (k < 0) continue;
		const at = unit.map[k];
		const end = unit.map[k + q.length - 1] + 1;
		results.push({ unit, at, length: end - at, inHeading: fold(unit.heading).folded.includes(q) });
	}
	const rank = (r: FindResult) => (r.unit.doc === current ? 0 : 2) + (r.inHeading ? 0 : 1);
	return results
		.map((r, i) => ({ r, i }))
		.sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i)
		.map(({ r }) => r);
}

/** A short line around the match: the text before, the match, and the text after, cut at word edges. */
export function snippet(r: FindResult, room = 48): { before: string; match: string; after: string } {
	const { text } = r.unit;
	let from = Math.max(0, r.at - room);
	let to = Math.min(text.length, r.at + r.length + room * 1.6);
	if (from > 0) from = text.indexOf(' ', from) + 1 || from;
	if (to < text.length) to = text.lastIndexOf(' ', to) > r.at + r.length ? text.lastIndexOf(' ', to) : to;
	return {
		before: (from > 0 ? '…' : '') + text.slice(from, r.at),
		match: text.slice(r.at, r.at + r.length),
		after: text.slice(r.at + r.length, to) + (to < text.length ? '…' : ''),
	};
}

/* ── Opening a result ─────────────────────────────────── */

type Navigator = (doc: ReadingDoc, id: string) => void;
let navigator: Navigator | null = null;

/** The drawer, which can change tab, hands Find its way to open an anchor in either document. */
export function setFindNavigator(go: Navigator): () => void {
	navigator = go;
	return () => {
		if (navigator === go) navigator = null;
	};
}

/**
 * Open a result: its screen, through the same path as the table of contents (so Back returns), then, once the screen
 * has settled, bring the match itself into view, give its block focus, and mark the matched text.
 */
export function openResult(r: FindResult, query: string) {
	clearArrival();
	if (navigator) navigator(r.unit.doc, r.unit.id);
	else {
		history.pushState(null, '', `#${r.unit.id}`);
		void import('./scroll-to-anchor').then((m) => m.scrollToAnchor(r.unit.id));
	}
	const q = searchable(query);
	if (!q) return;
	let tries = 0;
	const wait = () => {
		const anchor = document.getElementById(r.unit.id);
		const section = anchor?.closest<HTMLElement>('[data-screen]');
		if (!anchor || !section || section.hidden) {
			if (tries++ < 120) requestAnimationFrame(wait);
			return;
		}
		// scrollToAnchor re-snaps to the anchor for 600 ms and after the fonts load; arrive at the match after that.
		const settle = 'fonts' in document ? document.fonts.ready : Promise.resolve();
		void settle.then(() => setTimeout(() => markMatch(section, r.unit.id, q, r.unit.doc), 650));
	};
	wait();
}

const ARRIVAL = { guide: 'find-arrival-guide', learn: 'find-arrival-learn' } as const;

function clearArrival() {
	if (typeof CSS !== 'undefined' && 'highlights' in CSS) Object.values(ARRIVAL).forEach((n) => CSS.highlights.delete(n));
	document.querySelectorAll('.find-arrived').forEach((el) => el.classList.remove('find-arrived'));
}

/** Find the match again on the live page, scroll its block into view, focus it, and mark it. */
function markMatch(section: HTMLElement, id: string, q: string, doc: ReadingDoc) {
	const anchor = document.getElementById(id);
	if (!anchor) return;
	// Walk from the anchor to the next element with an id, collecting text nodes, as readUnits cut the unit.
	const nodes: Text[] = [];
	const walker = document.createTreeWalker(section, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
		acceptNode: (n) => (n instanceof Element && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
	});
	walker.currentNode = anchor;
	for (let n: Node | null = anchor; n; n = walker.nextNode()) {
		if (n instanceof Element && n.id && n !== anchor) break;
		if (n instanceof Text) nodes.push(n);
	}
	// Fold the nodes' joined text, keeping where each folded character sits.
	const where: { node: Text; offset: number }[] = [];
	let folded = '';
	const blockOf = (node: Text | undefined) => node?.parentElement?.closest(BLOCK);
	for (const [n, node] of nodes.entries()) {
		const v = node.nodeValue ?? '';
		for (let i = 0; i < v.length; i++) {
			for (const ch of foldChar(v[i])) {
				if (ch === ' ' && (folded.length === 0 || folded.endsWith(' '))) continue;
				folded += ch;
				where.push({ node, offset: i });
			}
		}
		// A block boundary is a word boundary, as in `readUnits`. An inline one (an emphasis, a Russian span) is not: « ⟨ё⟩ » is one word.
		if (!folded.endsWith(' ') && folded.length && blockOf(node) !== blockOf(nodes[n + 1])) {
			folded += ' ';
			where.push({ node, offset: v.length });
		}
	}
	const k = folded.indexOf(q);
	if (k < 0) return;
	const start = where[k], last = where[k + q.length - 1];
	const range = document.createRange();
	range.setStart(start.node, start.offset);
	range.setEnd(last.node, Math.min(last.offset + 1, last.node.length));
	const block = (start.node.parentElement?.closest<HTMLElement>('p, li, td, th, dd, dt, h1, h2, h3, h4, h5, h6, figcaption, blockquote') ??
		anchor) as HTMLElement;
	const rect = range.getBoundingClientRect();
	if (rect.top < 80 || rect.bottom > window.innerHeight - 40) block.scrollIntoView({ behavior: calmScroll(), block: 'center' });
	if (!block.matches('a, button, input, select, textarea, [tabindex]')) block.setAttribute('tabindex', '-1');
	block.focus({ preventScroll: true });
	if (typeof CSS !== 'undefined' && 'highlights' in CSS) CSS.highlights.set(ARRIVAL[doc], new Highlight(range));
	else block.classList.add('find-arrived', `find-arrived-${doc}`);
}
