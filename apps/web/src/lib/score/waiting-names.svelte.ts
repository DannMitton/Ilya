/**
 * What the list calls a song that has no name yet while a finished reading waits for it (`late-arrival.ts`): the name the song will take from it when
 * it is opened, by the one rule (`songs.ts`, `nameTail`). It is drawn and never stored, so the song still names itself when the reading lands, and a
 * score's own title or composer still comes first then.
 */
import { uniqueName } from '$lib/library/songs';
import { nameTail } from '$lib/file-name';
import type { SongSummary } from '$lib/library/driver';

/** By song: the waiting score's file name, and the waiting poem. */
const waiting = $state<Record<string, { file?: string; poem?: string }>>({});

export function nameWaits(songId: string, from: { file?: string; poem?: string }): void {
	waiting[songId] = { ...waiting[songId], ...from };
}
export function nameTaken(songId: string): void {
	delete waiting[songId];
}

/** The library's songs, each unnamed one under the name that waits for it. */
export function withWaitingNames(songs: readonly SongSummary[]): readonly SongSummary[] {
	if (Object.keys(waiting).length === 0) return songs;
	const taken = new Set(songs.map((song) => song.name));
	return songs.map((song) => {
		const from = song.name === '' ? waiting[song.id] : undefined;
		const name = from ? nameTail(from.file ?? '', '', from.poem ?? '') : '';
		if (name === '') return song;
		const unique = uniqueName(name, taken);
		taken.add(unique);
		return { ...song, name: unique };
	});
}
