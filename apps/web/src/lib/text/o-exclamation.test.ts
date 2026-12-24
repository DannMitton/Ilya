import { beforeAll, describe, it, expect } from 'vitest';
import { loadRealDictionary } from '../french-gloss-repertoire.measure';
import { processText } from '../pipeline';

beforeAll(() => { loadRealDictionary(); }, 120_000);

/** Library lines, each read through the whole pipeline: is the «о» marked «|о|» the exclamation, and what does it say? */
const read = (line: string, at: number) => {
	const w = processText(line)[0].words[at];
	return [w.isOInterjection, w.isProclitic, w.gloss];
};

describe('«о»: the preposition or the exclamation', () => {
	it.each([
		['О тайнах неба и земли;', 0],
		['О славе прошлой и о том', 0],
		['О них тогда я позабыл,', 0],
		['О страсти кипучей, и бурной,', 0],
		['О прохладной красе камелий,', 0],
		['О Боге великом он пел,', 0],
		['О ней поток гремит струёю', 0],
		['Память о солнце в сердце', 1],
		['Но о Марии ты молчал…', 1],
	])('%s is "about"', (line, at) => {
		expect(read(line, at)).toEqual([false, true, 'about']);
	});
	it.each([
		['О сырую землю.', 0],
		['волна бьётся о берег', 2],
		['О скалы грозные дробятся с рёвом волны', 0],
	])('%s is "against"', (line, at) => {
		expect(read(line, at)).toEqual([false, true, 'against']);
	});
	it.each([
		['О милый мой! не утаю,', 0],
		['О пожалей, я, умирая,', 0],
		['О друг, где ты?', 0],
		['О поле, поле,', 0],
		['О, бедных пленниц стая!', 0],
		['О бедных пленниц стая!', 0],
		['О если бы тебя, унылых', 0],
		['О лес! о жизнь! о солнца свет!', 2],
		['О лес! о жизнь! о солнца свет!', 4],
		['дай о Боже! как во', 1],
		['Венчаемая о нежность!', 1],
		['слаб, о сжалься надо мной!', 1],
	])('%s is the exclamation', (line, at) => {
		expect(read(line, at)).toEqual([true, false, 'oh, O']);
	});
});
