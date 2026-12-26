/** The words a refused file earns, and the format a file is taken for before it is read. */
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';
import type { IngestError } from './ingestion/ingest';
import { ingestErrorMessage, pageKind, scoreFormatOf } from './ingest-error-copy';

const key = (k: string): string => k;
const ZIP = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);

describe('the words for a refused file', () => {
	it('names the converter that failed', () => {
		const failed = { code: 'CONVERSION_FAILED' } as IngestError;
		expect(ingestErrorMessage(failed, false, key)).toBe('upload.err.conversionFailed');
		expect(ingestErrorMessage(failed, true, key)).toBe('upload.err.msczConversionFailed');
	});

	it('names the root of an XML file that is not MusicXML', () => {
		const words = ingestErrorMessage({ code: 'DETECTION_FAILED', failure: { kind: 'xml-not-musicxml', rootElement: 'svg' } }, false, (k) => t(k, 'en'));
		expect(words).toContain('svg');
	});
});

describe('the format of a file', () => {
	it('goes by its bytes: a file named .musx that is no archive starts no converter', async () => {
		expect(await scoreFormatOf(new File([ZIP], 'song.musx'))).toBe('musx');
		expect(await scoreFormatOf(new File(['plain words'], 'song.musx'))).toBeNull();
		expect(await scoreFormatOf(new File(['<score-partwise/>'], 'song.mscz'))).toBe('musicxml');
	});

	it('tells a page from a score file', async () => {
		expect(await pageKind(new File(['%PDF-1.4'], 'song.musicxml'))).toBe('pdf');
		expect(await pageKind(new File(['<score-partwise/>'], 'song.xml'))).toBeNull();
	});
});
