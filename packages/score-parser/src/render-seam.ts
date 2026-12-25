/**
 * The seam between a rendered system and the page (strophic lane A, brief r5, D6
 * and D7).
 *
 * `paginateScore` takes it as one optional option and calls it after each system
 * is rendered (both calls: the packed width and the last system again at its
 * natural width) and for the wrapper attribute. With the option absent,
 * `paginateScore`'s output is byte-identical (D8 tests that).
 *
 * D6: every element drawn for a later-pass event names it with a derived id
 * (`<id>~v<k>`). Here the four attributes the page and the Loupe look events up
 * by (`data-hit`, `data-event-id`, `data-of-event`, `data-ipa-of`) are renamed
 * with a `data-verse-` prefix on such an element, and the element gains
 * `data-verse="k"`, so every lookup by id sees verse 1 only. A system that holds
 * a bar that is not a later-pass bar keeps `data-system`, its value the first and
 * last SOURCE index of those bars (the Loupe parses every range and looks the
 * held bar up by its source index); a system of later-pass bars only carries
 * `data-verse-system`, with printed indices.
 */
import { round2 } from './round2';
import type { RenderBar } from './render-score';
import { BAR_NUMBER } from './draw-head';
import { CYR_FONT_FAMILY, CYR_FONT_SIZE } from './underlay-metrics';
import { INK } from './ink';
import { escAttr, escText } from './printed-marks';

interface SeamResult {
	/** The system's markup, renamed. */
	svg: string;
	/** The whole attribute that stands on the system's wrapper: `data-system="a-b"` or `data-verse-system="a-b"`. */
	attr: string;
}

/** `(markup, firstPrintedBar, lastPrintedBar) => the markup and the wrapper's attribute`. */
export type SystemSeam = (svg: string, fromMeasure: number, toMeasure: number) => SeamResult;

const LOOKUP_ATTRIBUTES = /\sdata-(hit|event-id|of-event|ipa-of)="([^"]*)"/g;

/** The D6 rename over one system's markup. Markup that names no later-pass event is returned as it is. */
function renameLaterPassAttributes(svg: string, live?: ReadonlySet<string>): string {
	if (!svg.includes('~v')) return svg;
	return svg.replace(/<[A-Za-z][^<>]*>/g, (tag) => {
		if (!tag.includes('~v')) return tag;
		let verse: string | undefined;
		const renamed = tag.replace(LOOKUP_ATTRIBUTES, (whole, name: string, value: string) => {
			const k = /~v(\d+)/.exec(value)?.[1];
			if (!k) return whole;
			// a bar printed only as a later pass (a second ending) stays live under its source ids, so it can be tapped and corrected
			if (live?.has(value.replace(/~[ga]\d+$/, ''))) return ` data-${name}="${value.replace(/~v\d+/, '')}"`;
			verse ??= k;
			return ` data-verse-${name}="${value}"`;
		});
		return verse ? renamed.replace(/(\/?>)$/, ` data-verse="${verse}"$1`) : renamed;
	});
}

/** The two ratified strings, handed in by the page (this package holds no copy of its own). */
interface SeamText {
	/** "Verse 2": the label above the first bar of a later pass. */
	label: (place: number) => string;
	/** "12 · verse 2": the bar number's tag at a system start inside a later pass. */
	tag: (bar: string, place: number) => string;
}

const esc = (t: string): string => escText(t).replace(/"/g, '&quot;'); // the two text sites keep their bytes: they have always escaped `"`
/** An upper bound on an italic serif string's width in em per character, so the tag never passes the left edge. JUDGEMENT; e2e measures the real ink. */
const EM_PER_CHAR = 0.62;

/** The x of the leftmost ink of the group that is `id`'s own, not counting its hit rectangle. Undefined where there is no such group. */
function groupLeft(svg: string, id: string): number | undefined {
	const open = svg.search(new RegExp(`<g data-(?:verse-)?event-id="${escAttr(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
	// A rest is drawn in an anonymous group (`<g pointer-events="none">`) whose first child is its hit rectangle, so it is found by that.
	const at = open >= 0 ? open : svg.search(new RegExp(`<rect data-(?:verse-)?hit="${escAttr(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
	if (at < 0) return undefined;
	const body = svg.slice(at, svg.indexOf('</g>', at)).replace(/^<rect data-(?:verse-)?hit="[^>]*>/, '');
	const xs: number[] = [];
	for (const m of body.matchAll(/<rect x="([-\d.]+)"/g)) xs.push(Number(m[1]));
	for (const m of body.matchAll(/<ellipse cx="([-\d.]+)" cy="[-\d.]+" rx="([-\d.]+)"/g)) xs.push(Number(m[1]) - Number(m[2]));
	for (const m of body.matchAll(/<text [^>]*?\bx="([-\d.]+)"/g)) xs.push(Number(m[1])); // a notehead drawn as a font glyph starts at its x
	return xs.length > 0 ? Math.min(...xs) : undefined;
}

/** The x of a tacet group's left end. The markup names a run by its printed index (`staff-renderer.ts`, `runFrom`). */
function tacetLeft(svg: string, printed: number): number | undefined {
	const open = svg.search(new RegExp(`<g data-tacet="${printed}-`));
	if (open < 0) return undefined;
	const body = svg.slice(open, svg.indexOf('</g>', open));
	const xs = [...body.matchAll(/\s(?:x|x1)="([-\d.]+)"/g)].map((m) => Number(m[1]));
	return xs.length > 0 ? Math.min(...xs) : undefined;
}

/**
 * The verse label's look (Dann, 2026-12-02 20:09): "encapsulate it in a lavender squircle and seat the label a closer by
 * half to the top line of the cvocie staff". Page units. The fill is app.css's `--lavender-head` and the ink its
 * `--ink-primary`, written out because this package holds no stylesheet; `verse-label-colours.test.ts` keeps them equal.
 */
export const VERSE_LABEL = {
	fill: '#D4C8E1',
	ink: INK,
	/** The baseline above the staff's top line: half of the 34.4 it stood at before the ruling. */
	aboveStaff: 17.2,
	/** The squircle's edge beyond the text's sides, above its baseline, and below it. JUDGEMENT. */
	padX: 7,
	rise: 13,
	drop: 5.5,
	/** The text's width per character: "Verse 2" measures 43.2 and "Couplet 2" 56.7 in Chromium, each within a unit of this. */
	emPerChar: 0.504,
	/** A third of the height: 12 px, the squircle's radius elsewhere, would round a box this low into a capsule. JUDGEMENT. */
	radius: 6,
	/** Air kept between the squircle and any ink under it. JUDGEMENT. */
	air: 2.5,
} as const;

const num = (tag: string, name: string): number => Number(new RegExp(`\\s${name}="([-\\d.]+)`).exec(tag)?.[1]);

/**
 * The top of the ink drawn between `x0` and `x1`, or Infinity where there is none. The markup is all there is to read, so
 * a glyph's box is estimated, on the generous side; hit rectangles are not ink.
 */
function inkTop(svg: string, x0: number, x1: number): number {
	let top = Infinity;
	const take = (left: number, right: number, y: number): void => {
		if (right > x0 && left < x1 && y < top) top = y;
	};
	for (const [tag, name, shown] of svg.matchAll(/<(rect|line|ellipse|text|path) [^>]*>([^<]*)/g)) {
		if (name === 'line') take(Math.min(num(tag, 'x1'), num(tag, 'x2')), Math.max(num(tag, 'x1'), num(tag, 'x2')), Math.min(num(tag, 'y1'), num(tag, 'y2')));
		else if (name === 'ellipse') take(num(tag, 'cx') - num(tag, 'rx'), num(tag, 'cx') + num(tag, 'rx'), num(tag, 'cy') - num(tag, 'ry'));
		else if (name === 'rect' && !/data-(?:verse-)?hit=|fill="transparent"/.test(tag)) take(num(tag, 'x'), num(tag, 'x') + num(tag, 'width'), num(tag, 'y'));
		else if (name === 'path' && /\s(?:fill|stroke)="/.test(tag)) {
			// A path with no paint of its own is a scaled siglum in the IPA row. The rest are absolute M, Q, C, L, and Z, so the numbers are points; a curve stays inside the box of its control points.
			const n = [...(/\sd="([^"]*)"/.exec(tag)?.[1] ?? '').matchAll(/-?[\d.]+/g)].map((m) => Number(m[0]));
			const [xs, ys] = [n.filter((_, i) => i % 2 === 0), n.filter((_, i) => i % 2 === 1)];
			if (ys.length > 0) take(Math.min(...xs), Math.max(...xs), Math.min(...ys));
		} else if (name === 'text') {
			const [x, y, size] = [num(tag, 'x'), num(tag, 'y'), num(tag, 'font-size')];
			// The music face's em is four spaces: an accidental, the tallest glyph on a note, rises 1.75 of them.
			const music = /Maestro|Bravura/.test(tag);
			const wide = music ? size : shown.length * EM_PER_CHAR * size;
			const left = /text-anchor="middle"/.test(tag) ? x - wide / 2 : x;
			take(left, left + wide, y - (music ? 0.45 : 0.75) * size);
		}
	}
	return top;
}

/** D7: the label above each bar of this system that opens a later pass, the system's box grown to hold it. */
function withLabels(svg: string, slice: readonly RenderBar[], from: number, text: SeamText): string {
	const labelled = slice.map((b, i) => ({ b, i })).filter((x) => x.b.label !== undefined);
	if (labelled.length === 0) return svg;
	const vb = /viewBox="0 ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg);
	if (!vb) return svg;
	const [minY, width, height] = [Number(vb[1]), Number(vb[2]), Number(vb[3])];
	const fs = CYR_FONT_SIZE;
	const L = VERSE_LABEL;
	// The staff's top line is the highest line that crosses the whole system.
	const staffTop = Math.min(...[...svg.matchAll(/<line x1="0" y1="([-\d.]+)" x2="([\d.]+)" y2="([-\d.]+)"/g)].filter((m) => m[1] === m[3]).map((m) => Number(m[1])));
	let top = minY;
	const marks = labelled.map(({ b, i }) => {
		const label = text.label(b.label!);
		const x = Math.max(L.padX, (b.first ? groupLeft(svg, b.first) : undefined) ?? tacetLeft(svg, from + i) ?? 0);
		const w = label.length * L.emPerChar * fs;
		// Its ruled seat, or as high as the ink under it asks; never higher than clear of the whole system.
		const clear = Math.max(inkTop(svg, x - L.padX, x + w + L.padX) - L.air - L.drop, minY - L.drop);
		const y = round2(Math.min(staffTop - L.aboveStaff, clear));
		top = Math.min(top, y - L.rise - 1);
		return (
			`<rect data-verse-label-box="${b.label}" x="${round2(x - L.padX)}" y="${round2(y - L.rise)}" width="${round2(w + 2 * L.padX)}" height="${L.rise + L.drop}" rx="${L.radius}" fill="${L.fill}"/>\n` +
			`<text data-verse-label="${b.label}" x="${round2(x)}" y="${y}" text-anchor="start" font-size="${fs}" font-family="${CYR_FONT_FAMILY}" fill="${L.ink}">${esc(label)}</text>`
		);
	});
	const band = round2(minY - top);
	const grown = svg
		.replace(vb[0], `viewBox="0 ${round2(minY - band)} ${width} ${round2(height + band)}"`)
		.replace(/^(<svg[^>]*?) height="[\d.]+"/, `$1 height="${round2(height + band)}"`);
	return grown.replace(/<\/svg>\s*$/, `${marks.join('\n')}\n</svg>`);
}

/** D7: at a system start inside a later pass, the bar number carries the tag, kept off the left edge. */
function withTag(svg: string, first: RenderBar, text: SeamText): string {
	if (!first.later || first.label !== undefined) return svg;
	return svg.replace(/<text data-bar-number="([^"]*)" x="([-\d.]+)" y="([-\d.]+)" text-anchor="middle"([^>]*)>([^<]*)<\/text>/, (whole, bar: string, x: string, y: string, rest: string, shown: string) => {
		if (shown !== bar) return whole; // the bracketed courtesy number after a long rest takes no tag
		const tag = text.tag(bar, first.place);
		const half = (tag.length * EM_PER_CHAR * CYR_FONT_SIZE) / 2;
		const left = Number(x) - half < 0;
		return `<text data-bar-number="${bar}" x="${left ? 0 : x}" y="${y}" text-anchor="${left ? 'start' : 'middle'}"${rest}>${esc(tag)}</text>`;
	});
}

/** The seam for one render score's bars. */
export function systemSeam(bars: readonly RenderBar[], text?: SeamText, live?: ReadonlySet<string>): SystemSeam {
	return (svg, fromMeasure, toMeasure) => {
		const held = bars.slice(fromMeasure, toMeasure + 1);
		const own = held.filter((b) => !b.later || b.live).map((b) => b.source);
		const attr = own.length > 0 ? `data-system="${Math.min(...own)}-${Math.max(...own)}"` : `data-verse-system="${fromMeasure}-${toMeasure}"`;
		let out = renameLaterPassAttributes(svg, live);
		if (text) {
			out = withTag(out, held[0], text);
			out = withLabels(out, held, fromMeasure, text);
		}
		return { svg: out, attr };
	};
}
