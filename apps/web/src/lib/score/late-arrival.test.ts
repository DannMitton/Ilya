import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** A module of its own each time stands for the page opened again; the database stays. */
const opened = async () => {
	vi.resetModules();
	return { ...(await import('./late-arrival')), readingWait: (await import('$lib/omr/reading-wait.svelte')).readingWait };
};
const scan = (name = 'song.pdf') => new File(['the scan'], name);
const reading = { musicXml: '<score/>', stamp: 's' };
const noop = () => {};

describe('what was dropped into a song lands in that song', () => {
	let songId = '';
	beforeEach(() => (songId = crypto.randomUUID()));

	it('goes to the song at once where it is open, and to no other song', async () => {
		const late = await opened();
		const here = vi.fn();
		const other = vi.fn();
		late.songOpen(songId, here, noop);
		await late.arriveLate(songId, { kind: 'poem', text: 'а' }, late.nextDrop());
		expect(here).toHaveBeenCalledOnce();
		late.songOpen('another', other, noop);
		await late.arriveLate(songId, { kind: 'poem', text: 'б' }, late.nextDrop());
		expect(other).not.toHaveBeenCalled();
		expect(await late.takeLate('another')).toEqual([]);
		expect(await late.takeLate(songId)).toEqual([{ kind: 'poem', text: 'б' }]);
		expect(await late.takeLate(songId)).toEqual([]);
	});

	it('waits through a closed page: the scan, its reading, and its kind', async () => {
		const before = await opened();
		await before.arriveLate(songId, { kind: 'score', file: scan(), reading, scanKind: 'pdf', poem: 'Я помню чудное мгновенье' }, before.nextDrop());
		const [found] = await (await opened()).takeLate(songId);
		expect(found).toMatchObject({ kind: 'score', reading, scanKind: 'pdf', poem: 'Я помню чудное мгновенье' });
		expect(found.kind === 'score' && [found.file.name, await found.file.text()]).toEqual(['song.pdf', 'the scan']);
		expect(await (await opened()).takeLate(songId)).toEqual([]);
	});

	it('waits in memory where the browser keeps nothing', async () => {
		const late = await opened();
		const refuse = vi.spyOn(indexedDB, 'open').mockImplementation(() => {
			throw new Error('no room');
		});
		const said = vi.spyOn(console, 'error').mockImplementation(noop);
		await late.arriveLate(songId, { kind: 'poem', text: 'а' }, late.nextDrop());
		expect(await late.takeLate(songId)).toEqual([{ kind: 'poem', text: 'а' }]);
		refuse.mockRestore();
		said.mockRestore();
	});

	it('lets an earlier score go once a later one has landed, but not a poem', async () => {
		const late = await opened();
		const [first, second] = [late.nextDrop(), late.nextDrop()];
		late.hasLanded(songId, 'score', second);
		await late.arriveLate(songId, { kind: 'score', file: scan() }, first);
		await late.arriveLate(songId, { kind: 'poem', text: 'а' }, first);
		expect((await late.takeLate(songId)).map((a) => a.kind)).toEqual(['poem']);
	});

	it('tells a refusal only where nothing was found', async () => {
		const late = await opened();
		await late.arriveLate(songId, { kind: 'refused', message: 'no' }, late.nextDrop());
		await late.arriveLate(songId, { kind: 'score', file: scan() }, late.nextDrop());
		expect((await late.takeLate(songId)).map((a) => a.kind)).toEqual(['score']);
		await late.arriveLate(songId, { kind: 'refused', message: 'no' }, late.nextDrop());
		expect(await late.takeLate(songId)).toEqual([{ kind: 'refused', message: 'no' }]);
	});

	it('takes a refusal to its own song at once where that song is open again, and never to the open one', async () => {
		const late = await opened();
		const [here, other] = [vi.fn(), vi.fn()];
		const refused = { kind: 'refused', message: 'no' } as const;
		late.songOpen('another', other, noop);
		await late.arriveLate(songId, refused, late.nextDrop());
		expect(other).not.toHaveBeenCalled();
		expect(await late.takeLate('another')).toEqual([]);
		late.songOpen(songId, here, noop);
		expect(await late.takeLate(songId)).toEqual([refused]);
		await late.arriveLate(songId, refused, late.nextDrop());
		expect(here).toHaveBeenCalledExactlyOnceWith(refused);
	});

	it('lets a refusal go once something dropped later has landed', async () => {
		const late = await opened();
		const here = vi.fn();
		late.songOpen(songId, here, noop);
		const [first, second] = [late.nextDrop(), late.nextDrop()];
		late.hasLanded(songId, 'score', second);
		await late.arriveLate(songId, { kind: 'refused', message: 'no' }, first);
		expect(here).not.toHaveBeenCalled();
		expect(await late.takeLate(songId)).toEqual([]);
	});

	it('holds what ends while the song is on its way off the page', async () => {
		const late = await opened();
		const here = vi.fn();
		late.songOpen(songId, here, noop);
		await late.arriveLate(songId, { kind: 'poem', text: 'а' }, late.nextDrop(), true);
		expect(here).not.toHaveBeenCalled();
		expect(await late.takeLate(songId)).toHaveLength(1);
	});

	it('gives a deleted song nothing, then or later', async () => {
		const late = await opened();
		const drop = late.nextDrop();
		await late.arriveLate(songId, { kind: 'poem', text: 'а' }, drop);
		await late.forgetArrivals(songId);
		await late.arriveLate(songId, { kind: 'score', file: scan() }, drop);
		expect(await late.takeLate(songId)).toEqual([]);
	});

	it('shows the wait only while its own song is on the page, and again when the singer comes back', async () => {
		const late = await opened();
		const busy = vi.fn();
		const leave = late.songOpen(songId, noop, busy);
		const wait = late.waitFor(songId);
		wait.busy('upload.status.readingPage');
		wait.begin();
		expect(late.readingWait.active).toBe(true);
		leave();
		late.readingWait.cancel();
		late.songOpen('another', noop, noop);
		late.readingWait.begin(); // the other song's own read
		wait.progress({ stage: 'recognizing', page: 2, pages: 3 } as never);
		expect(late.readingWait.state.page).not.toBe(2);
		expect(late.showRunningRead('another', false)).toBe(false);
		late.songOpen(songId, noop, busy);
		expect(late.showRunningRead(songId, true)).toBe(true);
		expect(late.readingWait.state.page).toBe(2);
		expect(late.readingWait.behind).toBe(true);
		late.songOpen('another', noop, noop);
		late.readingWait.begin();
		wait.complete();
		expect(late.readingWait.active).toBe(true); // the other song's wait is not ended by it
		late.songOpen(songId, noop, busy);
		expect(late.showRunningRead(songId, true)).toBe(false);
	});
});
