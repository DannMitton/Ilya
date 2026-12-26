/**
 * Reads one page's underlay (N.135): the two halves joined, with
 * everything that touches the browser passed in, so every branch is a unit test.
 *
 * `prepare` is the Worker's half (`underlay-prepare.ts`, by way of
 * `underlay.worker.ts`): the page in, the framed rows out as images for the
 * reader and the layout to put its answer back with. `recognize` is the reader
 * (tesseract.js, `underlay-recognize.ts`): one framed row in, its word boxes
 * out. `seams` is the dictionary and the engine (`underlay-seams.ts`).
 * `seatPage` is the page's half (`underlay-page.ts`).
 *
 * NEVER REJECTS. Where the Worker throws, the model does not load, a fetch
 * fails, or the reader throws on a row, the page answers null with one
 * `console.info` line saying why, and the song is joined as it was before this
 * stage existed (`underlay-song.ts`).
 */
import type { StaffBoxLike } from '../staff-geometry';
import type { ExtenderArm } from './underlay-extender';
import { betterReading, chooseLook, scoreLook, type LookRead, type PaleRow } from './underlay-choose';
import { LOOKS, type Look } from './underlay-looks';
import { seatPage, type LookReport, type PageLayout, type ReadUnderlay, type RowLayout, type Seams, type UnderlayPage, type WordBox } from './underlay-page';
import { rowsFromPrint } from './printed-rows';
import type { PrintedWord } from '../../reader/printed-words';
import { pageLines } from './underlay-log';

export interface UnderlayParts<Row> {
	/** The Worker's half: one framed image per row, in `layout`'s order, and a second image of each pale row. */
	prepare(image: Blob, musicXml: string, staves: readonly StaffBoxLike[]): Promise<{ layout: PageLayout; rows: Row[]; pale?: PaleRow<Row>[]; ms: number }>;
	/**
	 * The second looks (row 181): the page decoded again and each wanted system cut as each look says, as framed rows
	 * and where each stands (ids from 0 within the look). Absent, a system with no Russian row stays unread, as before.
	 */
	looks?(image: Blob, musicXml: string, staves: readonly StaffBoxLike[], wants: { system: number; looks: Look[] }[]): Promise<{ system: number; look: Look; rows: Row[]; layoutRows: RowLayout[] }[]>;
	/** The reader: the word boxes of one framed row. */
	recognize(row: Row): Promise<WordBox[]>;
	/** The words the PDF holds as text for this page (`reader/printed-words.ts`); absent or empty, the reader's words stand. */
	printed?(image: Blob): readonly PrintedWord[];
	/** The dictionary and the engine, once they are ready; rejects where they are not. */
	seams(): Promise<Seams>;
	now?: () => number;
	/** The extender arm for this read (`underlay-switch.ts`, `?extender=a` or `b`); absent, `off`. */
	arm?: () => ExtenderArm;
	/** Whether the second look is made on this read (`underlay-switch.ts`, `?looks=off`); absent, it is. */
	looksOn?: () => boolean;
}

/**
 * What a failure says. tesseract.js rejects with a string, or with an event
 * from its Worker, as often as with an `Error`; `String(err.message)` of those is
 * the word "undefined".
 */
export function describeError(err: unknown): string {
	if (err instanceof Error && err.message) return err.message;
	if (typeof err === 'string' && err) return err;
	if (err && typeof err === 'object') {
		const o = err as { message?: unknown; type?: unknown; target?: { src?: unknown; url?: unknown } };
		if (typeof o.message === 'string' && o.message) return o.message;
		const where = o.target && (o.target.src ?? o.target.url);
		if (typeof o.type === 'string') return `${o.type} event${typeof where === 'string' ? ` from ${where}` : ''}`;
		try {
			const json = JSON.stringify(err);
			if (json && json !== '{}') return json;
		} catch {
			/* not serialisable */
		}
	}
	return 'no reason was given';
}

export function makeUnderlayReader<Row>(parts: UnderlayParts<Row>): ReadUnderlay {
	const now = parts.now ?? (() => performance.now());
	return async (image, musicXml, staves) => {
		let stage = 'the Worker';
		let prepared: { rows: number; ms: number } | null = null;
		try {
			const made = await parts.prepare(image, musicXml, staves);
			prepared = { rows: made.rows.length, ms: Math.round(made.ms) };
			stage = 'the reader';
			const t1 = now();
			const printed = parts.printed?.(image) ?? [];
			const read: WordBox[][] = [];
			for (const row of made.rows) read.push(await parts.recognize(row));
			const again = new Map<number, { read: WordBox[]; transform: PaleRow<Row>['transform'] }>();
			for (const p of made.pale ?? []) again.set(p.id, { read: await parts.recognize(p.row), transform: p.transform });
			const t2 = now();
			stage = 'the dictionary';
			const seams = await parts.seams();
			// A pale row was read at two ink levels, and the better reading stands in its place.
			const chosen: PageLayout = { ...made.layout, systems: made.layout.systems.map((sys) => ({ ...sys, rows: sys.rows.map((row) => {
				const other = again.get(row.id);
				if (!other) return row;
				const best = betterReading({ row, read: read[row.id] }, { row: { ...row, transform: other.transform }, read: other.read }, seams);
				read[row.id] = best.read;
				return best.row;
			}) })) };
			const layoutRows = chosen.systems.flatMap((s) => s.rows).sort((a, b) => a.id - b.id);
			const reads = rowsFromPrint(layoutRows, read, printed, seams.isWord);
			stage = 'the seating';
			const options = { extenderArm: parts.arm?.() ?? 'off' } as const;
			let seated = seatPage(chosen, reads, seams, options);
			// THE SECOND LOOK (row 181; Dann 2026-11-04 10:12 items 6 (b) and 7), for a system whose band held ink and gave no Russian
			// row. LIMIT: each such system gets each of `LOOKS` (four) at most once, so four further looks per system and no more; no look
			// is itself looked at again. The look kept is the one whose first Russian row holds the most dictionary words.
			const failing = parts.looks && (parts.looksOn?.() ?? true) ? seated.systems.flatMap((s, i) => (s.why === 'no Russian row' && chosen.systems[i].hasBand ? [i] : [])) : [];
			let looks: LookReport[] | undefined;
			let lookMs = 0;
			if (parts.looks && failing.length > 0) {
				stage = 'the second look';
				const t3 = now();
				const got = await parts.looks(image, musicXml, staves, failing.map((system) => ({ system, looks: [...LOOKS] })));
				const kept = new Map<number, { layoutRows: RowLayout[]; reads: WordBox[][] }>();
				looks = [];
				for (const system of failing) {
					const candidates: (LookRead & { ms: number })[] = [];
					for (const g of got.filter((x) => x.system === system && x.rows.length > 0)) {
						const t4 = now();
						const read: WordBox[][] = [];
						for (const row of g.rows) read.push(await parts.recognize(row));
						candidates.push({ look: g.look, layoutRows: g.layoutRows, reads: rowsFromPrint(g.layoutRows, read, printed, seams.isWord), ms: Math.round(now() - t4) });
					}
					const scores = candidates.map((c) => scoreLook(c, seams));
					const best = chooseLook(scores);
					for (const [i, c] of candidates.entries()) {
						looks.push({ system: system + 1, look: c.look, ms: c.ms, ...scores[i], kept: i === best });
					}
					if (best !== null) kept.set(system, { layoutRows: [...candidates[best].layoutRows], reads: candidates[best].reads.map((r) => [...r]) });
				}
				if (kept.size > 0) {
					// The kept look's rows go into the page's rows, numbered after the first look's, and the whole page is seated again, so a word that
					// carries across a system break is sewn as it always is.
					const more: WordBox[][] = [];
					const layout: PageLayout = { ...chosen, systems: chosen.systems.map((sys, i) => {
						const k = kept.get(i);
						if (!k) return sys;
						const rows = k.layoutRows.map((r) => ({ ...r, id: reads.length + more.length + r.id }));
						more.push(...k.reads);
						return { ...sys, rows };
					}) };
					seated = seatPage(layout, [...reads, ...more], seams, options);
				}
				lookMs = Math.round(now() - t3);
			}
			const ms = { prepare: Math.round(made.ms), read: Math.round(t2 - t1), seat: Math.round(now() - t2) - lookMs, ...(looks ? { look: lookMs } : {}) };
			const page: UnderlayPage = { ...seated, ms, ...(looks ? { looks } : {}) };
			for (const line of pageLines(page, options.extenderArm)) console.info(line);
			return page;
		} catch (err) {
			console.info(`[omr] underlay: the page was not read (${stage} failed: ${describeError(err)}${prepared ? `; the Worker had framed ${prepared.rows} rows in ${prepared.ms} ms` : ''})`);
			return null;
		}
	};
}
