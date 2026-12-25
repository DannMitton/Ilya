/**
 * pdf-lines.ts: a PDF page's words as lines, with the blank lines the page shows.
 *
 * A PDF holds no blank line: the next one is only drawn lower down. So a poem lost its stanzas (measured 2026-12-25 on PDFs from Google Docs,
 * Chrome, and LibreOffice). Where a line stands further below the last than the page's lines usually do, a blank line goes between them.
 */
export interface PdfTextItem {
	str: string;
	hasEOL: boolean;
	/** The last of the six numbers is the baseline's height on the page, from the foot up. */
	transform: number[];
}

/** How much wider than the page's usual step a stanza's gap is. An empty line is 2, and a paragraph's added space about 1.5. DESK DEFAULT. */
const STANZA_STEP = 1.4;

export function pdfLines(items: PdfTextItem[]): string[] {
	const lines: { text: string; y: number | null }[] = [];
	let line = { text: '', y: null as number | null };
	for (const { str, hasEOL, transform } of items) {
		line.text += str;
		if (line.y === null && str.trim() !== '') line.y = transform[5];
		if (hasEOL) {
			lines.push(line);
			line = { text: '', y: null };
		}
	}
	if (line.text !== '') lines.push(line);

	const heights = lines.flatMap(({ y }) => (y === null ? [] : [y]));
	const steps = heights.slice(1).map((y, i) => heights[i] - y).filter((step) => step > 0).sort((a, b) => a - b);
	// A quarter of the way up, not half: in couplets every second step is a stanza's.
	const usual = steps[(steps.length - 1) >> 2] ?? Infinity;
	const out: string[] = [];
	let last: number | null = null;
	for (const { text, y } of lines) {
		if (y !== null && last !== null && last - y > usual * STANZA_STEP && out[out.length - 1].trim() !== '') out.push('');
		out.push(text);
		last = y ?? last;
	}
	return out;
}
