import { describe, expect, it } from 'vitest';
import type { SongSummary } from '$lib/library/driver';
import { nameTaken, nameWaits, withWaitingNames } from './waiting-names.svelte';

const song = (id: string, name = '') => ({ id, name, createdAt: '2026-12-25', updatedAt: '2026-12-25' }) as SongSummary;
const names = (songs: SongSummary[]) => withWaitingNames(songs).map((s) => s.name);

describe('an unnamed song that a finished reading waits for', () => {
	it('goes by the file’s name, before the poem’s first words, and by nothing once it is taken', () => {
		nameWaits('a', { poem: 'Я помню чудное мгновенье, передо мной' });
		expect(names([song('a'), song('b')])).toEqual(['Я помню чудное мгновенье,', '']);
		nameWaits('a', { file: 'Op. 45 no. 2.pdf' });
		expect(names([song('a'), song('b')])).toEqual(['Op. 45 no. 2', '']);
		nameTaken('a');
		expect(names([song('a')])).toEqual(['']);
	});
	it('takes a number where another song has the name, and never replaces a name of its own', () => {
		nameWaits('a', { file: 'scan.pdf' });
		nameWaits('c', { file: 'scan.pdf' });
		nameWaits('d', { file: 'scan.pdf' });
		expect(names([song('a'), song('b', 'scan'), song('c'), song('d', 'Mine')])).toEqual(['scan (2)', 'scan', 'scan (3)', 'Mine']);
	});
});
