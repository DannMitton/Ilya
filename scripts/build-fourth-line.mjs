/**
 * build-fourth-line.mjs: the prepared translations of the poem library, one flowing English and French line for each sentence or part of one.
 *
 * Reads `tools/poems/fourth-line.json` and `tools/poems/library.json`, writes `data/dictionary.fourth-line.<hash8>.json`, and names it in
 * `data/dictionary-manifest.json` (`fourthLineFile`, `fourthLineHash`; no other key moves). The name begins `dictionary.`, so the service
 * worker leaves the file alone, as it does the poem library.
 *
 * A PIECE is `[from, to, text]`: the first and last printed Russian lines that `text` translates, counting from 1 and skipping blank lines.
 *
 * A piece marked `"clear"` in a fourth place, `[from, to, text, "clear"]`, does not print: the word meanings over it already say who does what,
 * so TEXT needs no fourth row there (Dann 2026-12-28: "We provide the fourth line where the glosses jumble or where cases aren't effectively
 * conveyed"). Its text stays in both files, so printing it again means taking the mark out. Each language has its own marks, because each
 * has its own word meanings. In doubt, leave the mark out.
 *
 * TWO THINGS STOP THE BUILD. The Russian changed after it was translated: each poem carries the fingerprint of the text that was read. And
 * a gap: every printed line of every poem belongs to exactly one piece, in both languages (Dann 2026-12-28: "full poetic meanings ... for every line").
 *
 * USAGE (from the repository root): node scripts/build-fourth-line.mjs
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const md5 = (text) => crypto.createHash('md5').update(text).digest('hex').slice(0, 8);

/** The fingerprint of the Russian a translation was made from. */
export const fingerprint = (textModern) => md5(textModern);

/** The lines of a poem that hold something, as the pieces count them. */
export const printedLines = (textModern) => textModern.split('\n').filter((line) => line.trim() !== '');

/** The first fault in one language's pieces, or null. */
export function piecesFault(pieces, lineCount) {
	if (!Array.isArray(pieces)) return 'has no pieces';
	let next = 1;
	for (const [from, to, text, mark, ...rest] of pieces) {
		if (from !== next) return from > next ? `leaves line ${next} without a translation` : `translates line ${from} twice`;
		if (!Number.isInteger(to) || to < from) return `has a piece that ends before it starts, at line ${from}`;
		if (typeof text !== 'string' || text.trim() === '') return `has an empty piece at line ${from}`;
		if ((mark !== undefined && mark !== 'clear') || rest.length > 0) return `has a mark that is not "clear" at line ${from}`;
		next = to + 1;
	}
	if (next <= lineCount) return `leaves line ${next} without a translation`;
	return next > lineCount + 1 ? `translates past the last line, ${lineCount}` : null;
}

/** The file's text and name. Throws on a poem with no translation, on Russian that changed, and on a gap. */
export function buildFourthLineFile(library, source) {
	const byId = new Map(source.poems.map((p) => [p.id, p]));
	if (byId.size !== source.poems.length) throw new Error('a poem is translated twice');
	const poems = library.entries.map((entry) => {
		const p = byId.get(entry.id);
		if (!p) throw new Error(`poem ${entry.id} («${entry.title}») has no translation`);
		byId.delete(entry.id);
		if (p.russian !== fingerprint(entry.textModern)) throw new Error(`poem ${entry.id} («${entry.title}»): its Russian changed after it was translated. Read the translation against the new text, then set "russian" to ${fingerprint(entry.textModern)}`);
		for (const language of ['en', 'fr']) {
			const fault = piecesFault(p[language], printedLines(entry.textModern).length);
			if (fault) throw new Error(`poem ${entry.id} («${entry.title}»), ${language}: it ${fault}`);
		}
		return { id: p.id, en: p.en, fr: p.fr };
	});
	if (byId.size > 0) throw new Error(`the library has no poem ${[...byId.keys()].join(', ')}`);
	const text = JSON.stringify({ version: 1, poems });
	const hash = md5(text);
	return { text, hash, name: `dictionary.fourth-line.${hash}.json` };
}

function main() {
	const read = (file) => JSON.parse(fs.readFileSync(file, 'utf-8'));
	const { text, hash, name } = buildFourthLineFile(read('tools/poems/library.json'), read('tools/poems/fourth-line.json'));
	for (const f of fs.readdirSync('data')) if (/^dictionary\.fourth-line\.[0-9a-f]{8}\.json$/.test(f) && f !== name) fs.unlinkSync(path.join('data', f));
	fs.writeFileSync(path.join('data', name), text, 'utf-8');
	const manifest = { ...read('data/dictionary-manifest.json'), fourthLineFile: name, fourthLineHash: hash };
	fs.writeFileSync('data/dictionary-manifest.json', JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
	console.log(`  Written: ${name} (${Buffer.byteLength(text).toLocaleString('en-CA')} bytes)`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
