import { expect, it } from 'vitest';
import { pdfLines } from './pdf-lines';

const at = (y: number, str: string) => ({ str, hasEOL: true, transform: [1, 0, 0, 1, 72, y] });

it('a gap wider than the usual step is a stanza break, once', () => {
	expect(pdfLines([at(700, 'Сосна'), at(660, 'На севере'), at(640, 'На голой'), at(620, 'И дремлет'), at(580, 'И снится'), at(560, 'В том')])).toEqual(['Сосна', '', 'На севере', 'На голой', 'И дремлет', '', 'И снится', 'В том']);
	expect(pdfLines([at(660, 'а'), at(640, 'б'), at(620, ' '), at(600, 'в'), at(580, 'г')])).toEqual(['а', 'б', ' ', 'в', 'г']);
});

it('couplets, where a stanza break is as common as a line', () => {
	expect(pdfLines([at(700, 'К'), at(660, 'а'), at(640, 'б'), at(600, 'в')])).toEqual(['К', '', 'а', 'б', '', 'в']);
});

it('even lines, a second column, and a page of one or two lines gain nothing', () => {
	expect(pdfLines([at(660, 'а'), at(640, 'б'), at(619, 'в'), at(660, 'г'), at(640, 'д')])).toEqual(['а', 'б', 'в', 'г', 'д']);
	expect(pdfLines([at(660, 'а'), at(500, 'б')])).toEqual(['а', 'б']);
	expect(pdfLines([])).toEqual([]);
});

it('one line drawn in several pieces is one line', () => {
	expect(pdfLines([{ ...at(660, 'На '), hasEOL: false }, at(660, 'севере'), at(640, 'диком')])).toEqual(['На севере', 'диком']);
});
