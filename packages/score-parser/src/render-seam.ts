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
import { EM_PER_CHAR, elementsOf, eventLeft, inkTop, tacetLeft } from './drawn-ink';
import { round2 } from './round2';
import { staffDrawing, type StaffDrawing } from './staff-drawing';
import { principalIdOf, sourceIdOf, versePlaceOf, type RenderBar } from './render-score';
import { CYR_FONT_FAMILY, CYR_FONT_SIZE } from './underlay-metrics';
import { INK } from './ink';
import { escAttr, escText } from './printed-marks';

interface SeamResult extends StaffDrawing {
	/** The whole attribute that stands on the system's wrapper: `data-system="a-b"` or `data-verse-system="a-b"`. */
	attr: string;
}

/** `(drawing, firstPrintedBar, lastPrintedBar) => the drawing as the page shows it, and the wrapper's attribute`. */
export type SystemSeam = (drawn: StaffDrawing, fromMeasure: number, toMeasure: number) => SeamResult;

const LOOKUP_ATTRIBUTES = /\sdata-(hit|event-id|of-event|ipa-of)="([^"]*)"/g;

/** The D6 rename over one system's markup. Markup that names no later-pass event is returned as it is. */
function renameLaterPassAttributes(svg: string, live?: ReadonlySet<string>): string {
	if (versePlaceOf(svg) === undefined) return svg;
	return svg.replace(/<[A-Za-z][^<>]*>/g, (tag) => {
		if (versePlaceOf(tag) === undefined) return tag;
		let verse: number | undefined;
		const renamed = tag.replace(LOOKUP_ATTRIBUTES, (whole, name: string, value: string) => {
			const k = versePlaceOf(value);
			if (k === undefined) return whole;
			// a bar printed only as a later pass (a second ending) stays live under its source ids, so it can be tapped and corrected
			if (live?.has(principalIdOf(value))) return ` data-${name}="${sourceIdOf(value)}"`;
			verse ??= k;
			return ` data-verse-${name}="${value}"`;
		});
		return verse !== undefined ? renamed.replace(/(\/?>)$/, ` data-verse="${verse}"$1`) : renamed;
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

/** D7: the label above each bar of this system that opens a later pass, the system's box grown to hold it. */
function withLabels(drawn: StaffDrawing, slice: readonly RenderBar[], from: number, text: SeamText): StaffDrawing {
	const labelled = slice.map((b, i) => ({ b, i })).filter((x) => x.b.label !== undefined);
	if (labelled.length === 0) return drawn;
	const { body, minY, height, staffTop } = drawn;
	const fs = CYR_FONT_SIZE;
	const L = VERSE_LABEL;
	let top = minY;
	const marks = labelled.map(({ b, i }) => {
		const label = text.label(b.label!);
		const x = Math.max(L.padX, (b.first ? eventLeft(body, escAttr(b.first)) : undefined) ?? tacetLeft(body, from + i) ?? 0);
		const w = label.length * L.emPerChar * fs;
		// Its ruled seat, or as high as the ink under it asks; never higher than clear of the whole system.
		const clear = Math.max(inkTop(body, x - L.padX, x + w + L.padX) - L.air - L.drop, minY - L.drop);
		const y = round2(Math.min(staffTop - L.aboveStaff, clear));
		top = Math.min(top, y - L.rise - 1);
		return (
			`<rect data-verse-label-box="${b.label}" x="${round2(x - L.padX)}" y="${round2(y - L.rise)}" width="${round2(w + 2 * L.padX)}" height="${L.rise + L.drop}" rx="${L.radius}" fill="${L.fill}"/>\n` +
			`<text data-verse-label="${b.label}" x="${round2(x)}" y="${y}" text-anchor="start" font-size="${fs}" font-family="${CYR_FONT_FAMILY}" fill="${L.ink}">${esc(label)}</text>`
		);
	});
	const band = round2(minY - top);
	return staffDrawing({ ...drawn, body: `${body}${marks.join('\n')}\n`, minY: round2(minY - band), height: round2(height + band) });
}

/** D7: at a system start inside a later pass, the bar number carries the tag, kept off the left edge. */
function withTag(drawn: StaffDrawing, first: RenderBar, text: SeamText): StaffDrawing {
	if (!first.later || first.label !== undefined) return drawn;
	const { body } = drawn;
	const number = elementsOf(body).find((e) => e.attrs.has('data-bar-number'));
	const bar = number?.attrs.get('data-bar-number');
	if (!number || bar === undefined || number.text !== bar) return drawn; // the bracketed courtesy number after a long rest takes no tag
	const tag = text.tag(bar, first.place);
	const half = (tag.length * EM_PER_CHAR * CYR_FONT_SIZE) / 2;
	const atEdge = Number(number.attrs.get('x')) - half < 0;
	const attrs = new Map([...number.attrs, ...(atEdge ? [['x', '0'], ['text-anchor', 'start']] as const : [])]);
	const open = `<text ${[...attrs].map(([k, v]) => `${k}="${v}"`).join(' ')}>`;
	return staffDrawing({ ...drawn, body: body.slice(0, number.start) + open + esc(tag) + body.slice(number.end + number.text.length) });
}

/** The seam for one render score's bars. */
export function systemSeam(bars: readonly RenderBar[], text?: SeamText, live?: ReadonlySet<string>): SystemSeam {
	return (drawn, fromMeasure, toMeasure) => {
		const held = bars.slice(fromMeasure, toMeasure + 1);
		const own = held.filter((b) => !b.later || b.live).map((b) => b.source);
		const attr = own.length > 0 ? `data-system="${Math.min(...own)}-${Math.max(...own)}"` : `data-verse-system="${fromMeasure}-${toMeasure}"`;
		let out = staffDrawing({ ...drawn, body: renameLaterPassAttributes(drawn.body, live) });
		if (text) out = withLabels(withTag(out, held[0], text), held, fromMeasure, text);
		return { ...out, attr };
	};
}
