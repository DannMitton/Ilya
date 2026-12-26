/** Lane 187: «как» and «чтоб» open on the meaning their line uses, with the dictionary the app ships. */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from '$lib/pipeline';
import { loadShippedDictionary, shippedPoems } from './shipped-dictionary.support';

beforeAll(() => { loadShippedDictionary(); });

/** What the line gives each `word` of `text`; null keeps the opening meaning. */
const given = (text: string, word: RegExp) => processText(text).flatMap((l) => l.words).filter((w) => word.test(w.cleanWord.toLowerCase())).map((w) => (/^(?:how|that|in order to)$/.test(String(w.gloss)) ? w.gloss : null));

describe('«как»', () => {
	it.each([
		'Как мне быть?', 'Как хорошо!', 'Как долго медлил я!', 'Как ярка эта зелень деревьев!', 'Мой ангел, как я вас люблю!', 'Не забыть мне, как она',
		'Взгляни, как обижен людьми я!', 'И я вижу во сне, как на волке верхом', 'Как узнать?', 'Как же ждать его домой?',
	])('"how": %s', (line) => expect(given(line, /^как$/)).toEqual(['how']));

	it.each([
		'Как дым', 'И всё, как прежде', 'Как будто ты со мной', 'И смотрит, как живая', 'Как лёгкий звук', 'Как молнией ранит', 'как', 'Такой же, как они,', 'Как натянутые струны',
	])('stays "like, how": %s', (line) => expect(given(line, /^как$/)).toEqual([null]));

	it('a question in French is « comment »', () => {
		expect(processText('Как мне быть?', { language: 'fr' })[0].words[0].gloss).toBe('comment');
	});

	it('the 356 poems: each line read by Claude, 109 of 360 say "how"', () => {
		const all = shippedPoems().flatMap((p) => given(p.textModern, /^как$/));
		expect([all.length, all.filter(Boolean).length]).toEqual([360, 109]);
	}, 60_000);
});

describe('«чтоб» after a wish', () => {
	it.each([
		['Конечно, ты хотел, старик,\nЧтоб я в обители отвык', 'that'],
		['Нет, я не верю, чтоб ты не любила', 'that'],
		['Следи, чтоб свет наш не погас,\nЧтобы вода не пролилась', 'that'],
		['Я б желал навеки так заснуть,\nЧтоб в груди дремали жизни силы', null],
		['Я желал бы быть сучочком,\nЧтобы тысячам девочкам', null],
		['Вороти ко мне милого,\nЧтоб не лить мне горьких слёз', 'in order to'],
		['Чтоб сплесть венок себе потом', 'in order to'],
		['Чтоб мог я ближнего любить', null],
	])('%s', (text, want) => expect(new Set(given(text, /^чтобы?$/))).toEqual(new Set([want])));
});
