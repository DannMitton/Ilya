/** MusicXML into a score under node, where there is no DOMParser. */
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { MusicXmlScoreParser, type ParsedScore, type ScoreParser } from '@ilya/score-parser';
import { parseXml } from '@ilya/score-parser/src/mini-xml.test-support';

/** The app's MusicXML parser, as `ingestScoreFile` takes it: it is handed the file's text. */
export const musicxmlParser: ScoreParser = {
	canParse: () => true,
	parse: (input) => new MusicXmlScoreParser().parse({ ...input, data: parseXml(input.data as string) as unknown as Document }),
};

export const parseScoreText = (xml: string, sourcePath?: string) => musicxmlParser.parse({ format: 'musicxml', data: xml, sourcePath });

export const scoreFromText = async (xml: string, sourcePath?: string): Promise<ParsedScore> => (await parseScoreText(xml, sourcePath)).score;

export const scoreFromFile = (path: string): Promise<ParsedScore> => scoreFromText(readFileSync(path, 'utf8'), basename(path));

const LIB = join(__dirname, '../..');

/** The score of a kept file, by its name with the extension: the app's own fixtures, the scan reader's, and the parser's. */
export const fixtureScore = (file: string): Promise<ParsedScore> => scoreFromFile(join(LIB, 'score/ingestion/fixtures', file));
export const scanFixtureScore = (file: string): Promise<ParsedScore> => scoreFromFile(join(LIB, 'omr/fixtures', file));
export const parserFixtureScore = (file: string): Promise<ParsedScore> => scoreFromFile(join(LIB, '../../../../packages/score-parser/src/fixtures', file));
