import { detectScoreFormat, isHeifImage, SNIFF_LENGTH } from './ingestion/format-detection';
import { isOffline } from '$lib/offline';
import type { IngestError } from './ingestion/ingest';

/** Map a typed ingest error to user copy, and flag the "coming soon" cases
 *  so they render as a calm note rather than an error. CONVERSION_FAILED
 *  and WASM_LOAD_FAILED are shared between the denigma (.musx) and
 *  webmscore (.mscz) paths, so the dropped file's kind picks the copy. */
export function classify(err: IngestError, isMscz: boolean, T: (key: string) => string): { soon: boolean; message: string } {
	switch (err.code) {
		case 'DETECTION_FAILED': {
			const f = err.failure;
			switch (f.kind) {
				case 'pre-2014-finale':
					return { soon: false, message: T('upload.err.mus') };
				case 'midi':
					return { soon: false, message: T('upload.err.midi') };
				case 'json-not-mnx':
					return { soon: false, message: T('upload.err.jsonNotMnx') };
				case 'xml-not-musicxml': {
					const base = T('upload.err.xmlNotMusicxml');
					return {
						soon: false,
						message: f.rootElement
							? `${base} ${T('upload.err.xmlRootIs').replace('%s', f.rootElement)}`
							: base,
					};
				}
				case 'zip-unrecognised':
					return { soon: false, message: T('upload.err.zipUnrecognised') };
				default:
					return { soon: false, message: T('upload.err.unrecognised') };
			}
		}
		case 'CONTAINER_UNREADABLE':
			return {
				soon: false,
				message: T(err.container === 'mxl' ? 'upload.err.mxlUnreadable' : 'upload.err.msczUnreadable'),
			};
		case 'MXL_NO_ROOTFILE':
			return { soon: false, message: T('upload.err.mxlNoRootfile') };
		case 'INVALID_MNX_JSON':
			return { soon: false, message: T('upload.err.invalidMnxJson') };
		case 'PARSE_FAILED':
			return { soon: false, message: T('upload.err.parseFailed') };
		case 'MSCZ_CONVERTER_UNAVAILABLE':
			return { soon: true, message: T('upload.soon.mscz') };
		case 'PAGE_READER_UNAVAILABLE':
			return { soon: false, message: T('upload.err.readerLoadFailed') };
		case 'CONVERSION_FAILED':
			return {
				soon: false,
				message: T(isMscz ? 'upload.err.msczConversionFailed' : 'upload.err.conversionFailed'),
			};
		case 'WASM_LOAD_FAILED':
			return {
				soon: false,
				message: T(isOffline() ? 'offline.part' : isMscz ? 'upload.err.msczWasmLoadFailed' : 'upload.err.wasmLoadFailed'),
			};
		case 'SCORE_TOO_LARGE_FOR_DEVICE':
			return {
				soon: false,
				message: `${T('upload.err.tooLarge')}${err.suggestedAction ? ` ${err.suggestedAction}` : ''}`,
			};
		default:
			return { soon: false, message: T('upload.err.unrecognised') };
	}
}

/**
 * The refusal for a picture this browser could not decode: HEIC and
 * HEIF get their own (ruled 2026-09-24), every other picture keeps
 * `upload.err.imageUndecodable`.
 */
export async function undecodablePictureMessage(file: File, T: (key: string) => string): Promise<string> {
	const head = new Uint8Array(await file.slice(0, SNIFF_LENGTH).arrayBuffer());
	return T(isHeifImage(head) ? 'upload.err.imageHeic' : 'upload.err.imageUndecodable');
}

/** The kind of a file that is read as a page, or null for every other file. */
export async function readableKind(file: File): Promise<'image' | 'pdf' | null> {
	const head = new Uint8Array(await file.slice(0, SNIFF_LENGTH).arrayBuffer().catch(() => new ArrayBuffer(0))); // a folder, or a link in Google Drive's
	const detected = detectScoreFormat(file.name, head);
	if (!detected.ok) return null;
	if (detected.format === 'image') return 'image';
	if (detected.format === 'pdf') return 'pdf';
	return null;
}
