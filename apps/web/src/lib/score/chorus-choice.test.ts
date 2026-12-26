/** A scan whose chorus follows the soloist: the part ends before it, and the singer can bring it back and leave it out again. */
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { markChorusFrom } from '$lib/omr/chorus-field';
import { FIXTURES, ingested, songPage } from '../song-page.support';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';

type Read = Awaited<ReturnType<typeof ingested>>;
let scan: Read;
/** The same reading before Ilya knew of its chorus. */
let older: Read;
const FROM = 12;

beforeAll(async () => {
	loadBlurbData();
	loadShippedDictionary();
	const xml = readFileSync(join(FIXTURES, 'sunless-01-engraved.musicxml'), 'utf8');
	scan = await ingested(markChorusFrom(xml, FROM), 'scan.musicxml');
	older = await ingested(xml, 'scan.musicxml');
});

const bars = (r: { score: { vocalLine: { measureIndex: number }[] } }) => Math.max(...r.score.vocalLine.map((ev) => ev.measureIndex)) + 1;
const words = (text: string) => text.split(/\s+/u).filter(Boolean);

describe('the chorus after the soloist', () => {
	it('is left out of the score that arrives, and kept beside it', () => {
		expect(bars(scan.score.result)).toBeLessThan(FROM);
		expect(scan.score.chorus?.from).toBe(FROM);
		const ids = (r: typeof scan.score.result) => r.score.vocalLine.map((ev) => ev.id);
		expect(ids(scan.score.chorus!.whole)).toEqual(ids(older.score.result));
		expect(ids(older.score.result).slice(0, ids(scan.score.result).length)).toEqual(ids(scan.score.result));
		expect(older.score.chorus).toBeUndefined();
	});

	it('comes back with its words and their notes, and goes again', async () => {
		const { page, arrival, seated } = songPage();
		await arrival.receive(scan.score, scan.file, 'upload');
		const solo = { text: page.doc.inputText, seated: seated() };
		const whole = songPage();
		await whole.arrival.receive(older.score, older.file, 'upload');

		await arrival.chooseChorus(true);
		expect(page.doc.keepChorus).toBe(true);
		expect(words(page.doc.inputText)).toEqual(words(whole.page.doc.inputText));
		expect(seated()).toEqual(whole.seated());

		await arrival.chooseChorus(false);
		expect(page.doc.keepChorus).toBe(false);
		expect(words(page.doc.inputText)).toEqual(words(solo.text));
		expect(seated()).toEqual(solo.seated);
	});

	it('stays as the singer chose when the song is opened again', async () => {
		const { page, arrival, seated } = songPage();
		await arrival.receive(scan.score, scan.file, 'upload');
		await arrival.chooseChorus(true);
		const placed = seated();
		arrival.clear();
		await arrival.receive(scan.score, scan.file, 'restore');
		expect(bars(arrival.score!.result)).toBe(bars(older.score.result));
		expect(seated()).toEqual(placed);
		expect(page.doc.keepChorus).toBe(true);
	});

	it('leaves the singer’s own changes alone, both ways', async () => {
		const { page, entry, transcriber, arrival, seated } = songPage();
		await arrival.receive(scan.score, scan.file, 'upload');
		entry.setLyrics(page.doc.inputText.replace(/^\S+/u, 'Дом'));
		transcriber.flush();
		const mine = { text: page.doc.inputText, seated: seated() };
		await arrival.chooseChorus(true);
		expect(page.doc.inputText.startsWith('Дом')).toBe(true);
		expect(words(page.doc.inputText).length).toBeGreaterThan(words(mine.text).length);
		expect(seated().slice(0, mine.seated.length)).toEqual(mine.seated);
		expect(seated().length).toBeGreaterThan(mine.seated.length);
		await arrival.chooseChorus(false);
		expect(page.doc.inputText).toBe(mine.text);
		expect(seated()).toEqual(mine.seated);
	});

	it('is left out of a saved song that nobody has changed, when its scan is read again', async () => {
		const { page, arrival } = songPage();
		await arrival.receive(older.score, older.file, 'upload');
		await arrival.receive({ ...scan.score, before: older.score }, scan.file, 'restore');
		expect(page.doc.keepChorus).toBe(false);
		expect(bars(arrival.score!.result)).toBeLessThan(FROM);
		const fresh = songPage();
		await fresh.arrival.receive(scan.score, scan.file, 'upload');
		expect(words(page.doc.inputText)).toEqual(words(fresh.page.doc.inputText));
	});

	it('is kept in a saved song that the singer has worked on', async () => {
		const { page, entry, transcriber, arrival, seated } = songPage();
		await arrival.receive(older.score, older.file, 'upload');
		entry.setLyrics(page.doc.inputText.replace(/^\S+/u, 'Дом'));
		transcriber.flush();
		const placed = seated();
		await arrival.receive({ ...scan.score, before: older.score }, scan.file, 'restore');
		expect(page.doc.keepChorus).toBe(true);
		expect(seated()).toEqual(placed);
	});
});
