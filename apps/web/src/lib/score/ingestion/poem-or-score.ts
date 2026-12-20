/**
 * poem-or-score — the whole N.146 decision, as one branch table.
 *
 * `OPEN.md` N.146: "Ilya tries the likelier reading first and falls back
 * silently: staves found, read the score; the score read yields no sung
 * line, read the page as a poem; no staves, take the text layer, and with
 * none, read the page as a picture." This function is that sentence.
 *
 * EVERY FIELD HERE IS AN OUTCOME ALREADY REACHED, NEVER A TRIGGER TO REACH
 * ONE. `take()` in `ScoreUploader.svelte` owns the order attempts run in and
 * stops running them once it has an answer (there is no reason to run OCR
 * once a text layer already answered, or to read a page as a score the
 * light check never flagged); this only says what a given set of outcomes
 * adds up to, which is what makes it cheap to test exhaustively without a
 * PDF, a picture, or a page reader anywhere nearby.
 *
 * N.146 step 2: an OCR reading must also pass `ocr-guard.ts`'s
 * `passesRussianGuard` before it can become a poem -- Dann's ruling that
 * Ilya refuses a reading that is mostly not Russian words. The text-layer
 * path is not guarded: a PDF's own text is what its author typed, not a
 * machine's guess at it.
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
 * Lane 175: WHICH READING `take()` TRIES FIRST. A picture goes to the reader
 * whatever the light staff check would say, as an image-only PDF already does
 * (QUEUE row 45, `first-staved-page.ts`). The check (`staff-detect.ts`) asks
 * for one staff line darkening 40 percent of the full width in a single pixel
 * row, and a photograph's margins and tilt break that: it refused 29 of the
 * project's 47 test photos, most of which the reader reads. A picture has no
 * text layer, so it cannot be a typed poem; a photographed poem is answered
 * `not_music` by the reader, and the poem route then runs as before.
 *
 * A PDF keeps its own route (`routePdf`, rows 44 and 45).
 */
export function firstReading(kind: 'image' | 'pdf', pdfRoute: PdfRoute | null): 'reader' | 'poem' {
	if (kind === 'image') return 'reader';
	return pdfRoute?.to === 'reader' ? 'reader' : 'poem';
}
