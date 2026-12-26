import { fillSlots } from '$lib/phrasing';
import { isOffline } from '$lib/offline';
import { isHeifImage } from '$lib/reader/heif-brand';
import { detectScoreFormat, SNIFF_LENGTH, type ScoreFormat } from './ingestion/format-detection';
import type { IngestError } from './ingestion/ingest';

/**
 * The words for a typed ingest error. The converters for `.musx` and `.mscz` share two codes, so `isMscz` picks between their messages.
 */
export function ingestErrorMessage(err: IngestError, isMscz: boolean, T: (key: string) => string): string {
	switch (err.code) {
		case 'DETECTION_FAILED': {
			const f = err.failure;
			switch (f.kind) {
				case 'pre-2014-finale':
					return T('upload.err.mus');
				case 'midi':
					return T('upload.err.midi');
				case 'json-not-mnx':
					return T('upload.err.jsonNotMnx');
				case 'xml-not-musicxml': {
					const base = T('upload.err.xmlNotMusicxml');
					return f.rootElement ? `${base} ${fillSlots(T('upload.err.xmlRootIs'), [f.rootElement])}` : base;
				}
				case 'zip-unrecognised':
					return T('upload.err.zipUnrecognised');
				default:
					return T('upload.err.unrecognised');
			}
		}
		case 'CONTAINER_UNREADABLE':
			return T(err.container === 'mxl' ? 'upload.err.mxlUnreadable' : 'upload.err.msczUnreadable');
		case 'MXL_NO_ROOTFILE':
			return T('upload.err.mxlNoRootfile');
		case 'INVALID_MNX_JSON':
			return T('upload.err.invalidMnxJson');
		case 'PARSE_FAILED':
			return T('upload.err.parseFailed');
		case 'MSCZ_CONVERTER_UNAVAILABLE':
			return T('upload.soon.mscz');
		case 'PAGE_READER_UNAVAILABLE':
			return T('upload.err.readerLoadFailed');
		case 'CONVERSION_FAILED':
			return T(isMscz ? 'upload.err.msczConversionFailed' : 'upload.err.conversionFailed');
		case 'WASM_LOAD_FAILED':
			return T(isOffline() ? 'offline.part' : isMscz ? 'upload.err.msczWasmLoadFailed' : 'upload.err.wasmLoadFailed');
		default:
			return T('upload.err.unrecognised');
	}
}

/**
 * The refusal for a picture this browser could not decode: HEIC and
 * HEIF have words of their own (Dann 2026-09-24).
 */
export async function undecodablePictureMessage(file: File, T: (key: string) => string): Promise<string> {
	const head = new Uint8Array(await file.slice(0, SNIFF_LENGTH).arrayBuffer());
	return T(isHeifImage(head) ? 'upload.err.imageHeic' : 'upload.err.imageUndecodable');
}

/** The format of a score file, by its first bytes, as `ingestScoreFile` finds it; null for a file that is not one. */
export async function scoreFormatOf(file: File): Promise<ScoreFormat | null> {
	const head = new Uint8Array(await file.slice(0, SNIFF_LENGTH).arrayBuffer().catch(() => new ArrayBuffer(0))); // a folder, or a link in Google Drive's
	const detected = detectScoreFormat(file.name, head);
	return detected.ok ? detected.format : null;
}

/** The kind of a file that is read as a page, or null for every other file. */
export async function pageKind(file: File): Promise<'image' | 'pdf' | null> {
	const format = await scoreFormatOf(file);
	return format === 'image' || format === 'pdf' ? format : null;
}
