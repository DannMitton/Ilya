/**
 * Whether pdf.js drew every letter of a page's fonts.
 *
 * pdf.js never throws where a font fails: it warns in the console and leaves the letters out. In a typeset score the clefs, sharps,
 * rests, flags, and noteheads are letters of a music font, so the picture that comes back looks like a page and is missing its music.
 * What it could and could not draw is still in its own store once the page is rendered (`page.commonObjs`), and that is read here.
 *
 * Three signs of a failure, each read off pdf.js 6.2.108:
 *  1. a font's entry is a string: the worker could not build the font, and sent the error's text in its place;
 *  2. a letter was asked for and has no outline: the font was built, and that letter was not;
 *  3. a MUSIC font is not in the PDF at all, so the browser drew letters of a text font where the signs should be. A text font that is
 *     not in the PDF is an everyday thing (a title in Times), and does not stop the reading.
 *
 * It asks for a document opened with `disableFontFace` and `fontExtraProperties`; without the second, pdf.js drops each outline as it is drawn.
 */

/** The part of pdf.js's `FontFaceObject` that is read here. */
interface DrawnFont {
	loadedName: string;
	name?: string;
	missingFile?: boolean;
	isType3Font?: boolean;
	/** Every letter this font was asked to draw, whether or not it had an outline. */
	compiledGlyphs: Record<string, unknown>;
}

type Store = Iterable<[string, unknown]> & { has(id: string): boolean };

const FONT_ID = /(?:_f\d+|^g_font_error)$/;
/** The fonts engravers print music with, by the start of the name (a subset's six letters and plus sign are cut first). */
const MUSIC_FONT = /^(?:maestro|petrucci|sonata|opus|mscore|musescore|bravura|leland|emmentaler|feta|gonville|jazz ?font|engraver|november|petaluma|finale|helsinki|inkpen2? ?(?:std)?$|reprise|norfolk|score ?font|leipzig|leonard|sebastian|musical|music)/i;

const isFont = (data: unknown): data is DrawnFont => typeof data === 'object' && data !== null && 'compiledGlyphs' in data && 'loadedName' in data;

/** What was not drawn, in words for the console; null where every letter was. */
export function undrawnFont(store: unknown): string | null {
	const objects = store as Store;
	for (const [id, data] of objects) {
		if (typeof data === 'string') {
			if (FONT_ID.test(id)) return `the font ${id} could not be built: ${data}`;
			continue;
		}
		if (!isFont(data) || data.isType3Font) continue;
		const name = (data.name ?? '').replace(/^[A-Z]{6}\+/, '');
		if (data.missingFile) {
			if (MUSIC_FONT.test(name)) return `the music font ${name} is not in the PDF`;
			continue;
		}
		const lost = Object.keys(data.compiledGlyphs).filter((letter) => !objects.has(`${data.loadedName}_path_${letter}`));
		if (lost.length > 0) return `${lost.length} of the letters of ${name} have no outline`;
	}
	return null;
}
