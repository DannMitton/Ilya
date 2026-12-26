/**
 * Whether a page is a score, a poem, or neither, from what each reading of it found. `page-upload.ts` decides which readings are tried, and in what
 * order; this says what their answers add up to.
 *
 * A page read by its letters must also pass `passesRussianGuard`: Ilya refuses a reading that is mostly not Russian words (Dann 2026-09-17). A PDF's own text
 * is not judged, because its author typed it.
 */

import { passesRussianGuard } from './ocr-guard';
import type { PdfRoute } from './first-staved-page';

export interface PoemOrScoreOutcome {
	/** Did `staff-detect.ts`'s light check find staves on this page? */
	stavesFound: boolean;
	/** Did reading it as a score find a sung line? `null` where the score was
	 *  never attempted, because `stavesFound` was false. */
	sungLineFound: boolean | null;
	/** A PDF's own text layer (`extractPdfText`), '' where it carried none.
	 *  `null` for a picture, which has no text layer to extract. */
	textLayer: string | null;
	/** What OCR recognised (`readPictureAsPoem`'s Russian reader), '' where it
	 *  found nothing, was never run, or failed outright. */
	ocrText: string;
}

export type PoemOrScoreResult =
	| { kind: 'score' }
	| { kind: 'poem'; source: 'textLayer' | 'ocr'; text: string }
	/** Neither reading answered: no staves worth a sung line, no text layer,
	 *  and OCR found nothing either. `take()` shows the existing page-read
	 *  refusal for this, coining nothing new. */
	| { kind: 'unreadable' };

export function decidePoemOrScore(
	outcome: PoemOrScoreOutcome,
	isKnownWord: (token: string) => boolean
): PoemOrScoreResult {
	if (outcome.stavesFound && outcome.sungLineFound) return { kind: 'score' };

	const textLayer = outcome.textLayer;
	if (textLayer !== null && textLayer.trim() !== '') {
		return { kind: 'poem', source: 'textLayer', text: textLayer };
	}
	if (outcome.ocrText.trim() !== '' && passesRussianGuard(outcome.ocrText, isKnownWord)) {
		return { kind: 'poem', source: 'ocr', text: outcome.ocrText };
	}
	return { kind: 'unreadable' };
}

/**
 * Which reading a page gets first. A picture goes to the score reader, whatever the light staff check says: that check wants a staff line dark across
 * 40 per cent of the width in one row of pixels, and refused 29 of 47 test photographs, most of which the reader reads. A photographed poem comes back
 * as `not_music` and is then read as a poem.
 *
 * A PDF goes where `routePdf` sends it.
 */
export function firstReading(kind: 'image' | 'pdf', pdfRoute: PdfRoute | null): 'reader' | 'poem' {
	if (kind === 'image') return 'reader';
	return pdfRoute?.to === 'reader' ? 'reader' : 'poem';
}
