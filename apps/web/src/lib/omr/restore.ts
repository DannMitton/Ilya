/**
 * Bringing a stored scan back: homr's reading, kept or made again.
 *
 * A song whose source is a scan (a PDF, or a picture) is restored the way a
 * dropped scan is read, by homr (`scan.ts`). The reading is kept with the song
 * (`stamp.ts`): where its stamp equals the reader's now, it is used as it is
 * and nothing is read; where it does not, or where the song has none (a song
 * stored before the homr reader), the scan is read once by homr and the new
 * reading is returned for the caller to keep.
 *
 * Nothing here touches the browser, the library, or the screen. `read` stands
 * in for `readScan`, so every branch is a unit test.
 */
import type { KeptReading } from './stamp';
import { maybeMeasureStrips } from './band-strip';
import { readerDown } from './reader-down';
import { scanStamp } from './underlay-switch';
import type { OmrProgress, OmrReadResult } from './homr-reader';
import { logRead, readingFile, readScan } from './scan';
import { readingWait, type WaitHooks } from '$lib/score/reading-wait.svelte';
import type { SongSource } from '$lib/library/types';
import type { SourceBytes } from '$lib/library/driver';
export type { KeptReading } from './stamp';

export type ScanKind = 'image' | 'pdf';

export type Restored =
	| {
			ok: true;
			/** The reading to ingest. */
			musicXml: string;
			/** `kept`: the stored reading, nothing read. `homr`: read now, and `reading` is to be kept. */
			from: 'kept' | 'homr';
			/** The reading to store with the song; present only where homr read it now. */
			reading?: KeptReading;
			/** The reader's own result, where it ran, for the console line. */
			result?: Extract<OmrReadResult, { ok: true }>;
	  }
	| { ok: false; error: string; log: string };

/** True where a kept reading was made by the reader that is installed now. */
export function isCurrent(reading: KeptReading | null | undefined, stamp: string = scanStamp()): reading is KeptReading {
	return !!reading && reading.stamp === stamp && typeof reading.musicXml === 'string' && reading.musicXml.length > 0;
}

export async function restoreScan(
	file: File,
	kind: ScanKind,
	kept: KeptReading | null | undefined,
	read: (file: File, kind: ScanKind, onProgress?: (p: OmrProgress) => void) => Promise<OmrReadResult>,
	onProgress?: (p: OmrProgress) => void,
	stamp: string = scanStamp(),
): Promise<Restored> {
	const old = kept?.musicXml;
	if (isCurrent(kept, stamp)) return { ok: true, musicXml: kept.musicXml, from: 'kept' };
	const result = await read(file, kind, onProgress);
	// Offline after an update, the reader itself may be missing: the song keeps the reading it has, and the next open reads it again.
	if (!result.ok) {
		if (old && readerDown(result)) return { ok: true, musicXml: old, from: 'kept' };
		return { ok: false, error: result.error, log: result.log };
	}
	return {
		ok: true,
		musicXml: result.musicXml,
		from: 'homr',
		reading: { musicXml: result.musicXml, stamp, ...(result.bands ? { bands: result.bands } : {}) },
		result,
	};
}

/** What `restoreStoredScan` asks of the component that owns the screen. */
export interface RestoreHooks {
	/** Show a wait, named by one of the upload strings. */
	busy: (key: 'upload.status.preparingReader' | 'upload.status.readingPage') => void;
	/** Ingest the reading as a dropped MusicXML file is ingested; true where it arrived. `before`: the kept reading this one replaces. */
	ingest: (musicXml: File, before: string | null) => Promise<boolean>;
	/** Put the reading the song was saved with on the page, while a newer reader reads the scan again behind it; true where it arrived. */
	show: (musicXml: File) => Promise<boolean>;
	/** Resolves when the page may change under the singer: not while the Loupe is open on it. */
	settled: () => Promise<void>;
	/** True once this reading has nowhere to go: another song is open, the score was cleared, or another file was dropped. */
	stale: () => boolean;
	/** The reading behind the page is over and nothing replaces it. The song stays as it was, and the next opening reads it again. */
	leave: () => void;
	/** homr could not read the scan: the song and its scan are still stored. */
	fail: () => void;
	/** The scan was read again now: keep this reading with the song. */
	keep: (reading: KeptReading) => void;
}

/**
 * Restores a stored scan into the screen: the kept reading where it is the
 * reader's own, otherwise a read by homr, logged as a dropped scan's is. Never
 * rejects.
 *
 * THE SAVED SONG STAYS ON THE PAGE WHILE IT IS READ AGAIN (Dann's desk, 2026-12-24). A new reader takes a minute or more, and
 * until now MELODY stood empty for all of it, as if the song were gone. The reading kept with the song is shown first, and the new
 * one replaces it in one step. Where the read fails or gives no score, the kept one stays, and so does its stamp.
 */
export async function restoreStoredScan(
	file: File,
	kind: ScanKind,
	kept: KeptReading | null | undefined,
	hooks: RestoreHooks,
	read: Parameters<typeof restoreScan>[3] = readScan,
	wait: WaitHooks = readingWait,
): Promise<void> {
	const older = kept?.musicXml;
	const behind = !isCurrent(kept) && !!older && (await hooks.show(readingFile(file, older)));
	if (hooks.stale()) return;
	if (!isCurrent(kept)) {
		hooks.busy('upload.status.preparingReader');
		wait.begin(behind);
	}
	let reading = false;
	const restored = await restoreScan(file, kind, kept, read, (p) => {
		if (hooks.stale()) return; // the wait is one for the whole app, and belongs to whatever came after
		wait.progress(p);
		if (!reading && p.stage !== 'models') {
			reading = true;
			hooks.busy('upload.status.readingPage');
		}
	});
	if (hooks.stale()) return;
	if (!restored.ok) {
		wait.cancel();
		console.error(`[omr] homr did not read ${file.name}: ${restored.error}`, restored.log);
		return behind ? hooks.leave() : hooks.fail();
	}
	wait.complete();
	if (restored.result) logRead(file, restored.result);
	if (behind) await hooks.settled();
	if (hooks.stale()) return;
	const arrived = await hooks.ingest(readingFile(file, restored.musicXml), (restored.reading && kept?.musicXml) || null);
	if (hooks.stale()) return;
	if (!arrived && behind) return hooks.leave();
	if (arrived && restored.reading) hooks.keep(restored.reading);
	maybeMeasureStrips(file, kind, restored.reading?.bands ?? kept?.bands);
}

/**
 * The stored source of a scan that was read again on restore: the same bytes
 * and provenance, with the new reading beside them (`document.keepReading`).
 */
export function storedWithReading(
	songId: string,
	stored: { fileName: string; bytes: ArrayBuffer },
	provenance: SongSource | null,
	reading: KeptReading,
): SourceBytes {
	return {
		songId,
		fileName: stored.fileName,
		bytes: stored.bytes,
		byteLength: stored.bytes.byteLength,
		contentHash: provenance?.contentHash ?? '',
		importedAt: provenance?.importedAt ?? new Date().toISOString(),
		reading,
	};
}
