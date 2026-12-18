import { describe, expect, it } from 'vitest';
import { MAX_BODY, MAX_HREF, REPORT_ADDRESS, plainText, reportBody, reportCopyText, reportDetails, reportFitsEmail, reportHref, reportSubjectLine, type ReportSubject } from './report';
import { ILYA_VERSION } from './version';

const word: ReportSubject = {
	kind: 'word',
	song: 'Сирень · Rachmaninoff',
	word: 'сирень',
	reading: 'sʲiˈrʲenʲ',
	rule: { letter: 'и', sound: 'i', note: 'Unstressed <span style="white-space:nowrap">/i/</span> stays [i].', source: 'Grayson 2012, p. 88' },
};

const claim: ReportSubject = { kind: 'claim', song: 'Сирень · Rachmaninoff', place: 'Bar 12, «сирень» · [i]', claim: 'The vowel sits near your secondo passaggio (Miller 2008, p. 12).' };

describe('the Report link (lib/report.ts)', () => {
	it('keeps the address in one constant, a mail address', () => {
		expect(REPORT_ADDRESS).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
		expect(reportHref(word, 'en').startsWith(`mailto:${REPORT_ADDRESS}?subject=`)).toBe(true);
	});

	it('names the word in the subject, in both languages', () => {
		expect(reportSubjectLine(word, 'en')).toBe('Ilya report: сирень');
		expect(reportSubjectLine(word, 'fr')).toBe('Signalement Ilya : сирень');
		expect(reportSubjectLine(claim, 'en')).toBe('Ilya report: Bar 12, «сирень» · [i]');
	});

	it('carries the song, word, reading, rule, source, and version, with tags stripped', () => {
		const body = reportBody(word, 'en', 'abc1234');
		for (const part of ['Song: Сирень · Rachmaninoff', 'Word: сирень', 'Ilya’s reading: sʲiˈrʲenʲ', 'Letter: и [i]', 'Rule: Unstressed /i/ stays [i].', 'Source: Grayson 2012, p. 88', `Version: ${ILYA_VERSION} (build abc1234)`]) {
			expect(body).toContain(part);
		}
		expect(body).not.toContain('<span');
	});

	it('carries an observation and where it sits', () => {
		const body = reportBody(claim, 'fr', 'abc1234');
		expect(body).toContain('Emplacement : Bar 12');
		expect(body).toContain('Observation : The vowel sits');
		expect(body).toContain('compilation abc1234');
	});

	it('joins lines with CRLF and encodes every value', () => {
		const href = reportHref(word, 'en');
		expect(href).toContain('%0D%0A');
		expect(href).not.toMatch(/[\s<>"]/);
		expect(decodeURIComponent(href.split('&body=')[1])).toBe(reportBody(word, 'en'));
		expect(decodeURIComponent(reportHref(word, 'en', 'Hi').split('&body=')[1])).toBe(reportBody(word, 'en', undefined, 'Hi'));
	});

	it('caps a long observation so the link stays short', () => {
		const long: ReportSubject = { ...claim, kind: 'claim', claim: 'word '.repeat(2000) } as ReportSubject;
		expect(reportBody(long, 'en').length).toBeLessThanOrEqual(MAX_BODY);
	});

	it('reads a rule note as plain text', () => {
		expect(plainText('a&nbsp;<em>b</em>  &amp; c')).toBe('a b & c');
	});
	it('carries a general report (the GUIDE’s privacy statement) with its place and version, and no song or claim line', () => {
		const general: ReportSubject = { kind: 'general', place: 'Your privacy' };
		expect(reportSubjectLine(general, 'en')).toBe('Ilya report: Your privacy');
		const body = reportBody(general, 'en', 'abc1234');
		expect(body).toContain('Where: Your privacy');
		expect(body).toContain(`Version: ${ILYA_VERSION} (build abc1234)`);
		expect(body).not.toMatch(/Song:|Observation:|Word:/);
		expect(reportHref(general, 'fr').startsWith(`mailto:${REPORT_ADDRESS}?subject=`)).toBe(true);
	});

	// Lane 167: the Report panel. No instruction line in the body; the singer's words first; Copy carries address and subject.
	it('puts no instruction text in the body, only the details when the singer wrote nothing', () => {
		for (const lang of ['en', 'fr'] as const) {
			const body = reportBody(word, lang, 'abc1234');
			expect(body.startsWith(lang === 'en' ? 'Details from Ilya:' : 'Détails fournis par Ilya')).toBe(true);
			expect(body).not.toMatch(/Write what you see|Écrivez ce que vous voyez|press Send|appuyez sur Envoyer/);
		}
	});

	it('puts the singer’s words first, a blank line, then the details, with CRLF line ends', () => {
		const body = reportBody(word, 'en', 'abc1234', 'The е is [e]\nnot [ɛ].  ');
		expect(body.startsWith('The е is [e]\r\nnot [ɛ].\r\n\r\nDetails from Ilya:\r\nSong: ')).toBe(true);
		expect(body).not.toMatch(/[^\r]\n/);
	});

	it('lists the same details the panel shows', () => {
		const details = reportDetails(word, 'en', 'abc1234');
		expect(details[0]).toBe('Song: Сирень · Rachmaninoff');
		expect(details.at(-1)).toBe(`Version: ${ILYA_VERSION} (build abc1234)`);
		expect(reportBody(word, 'en', 'abc1234')).toBe(['Details from Ilya:', ...details].join('\r\n'));
	});

	it('copies the address, the subject, the words, and the details as plain LF text', () => {
		const en = reportCopyText(word, 'en', 'Hello', 'abc1234');
		expect(en.split('\n').slice(0, 5)).toEqual([`To: ${REPORT_ADDRESS}`, 'Subject: Ilya report: сирень', '', 'Hello', '']);
		expect(en).not.toContain('\r');
		const fr = reportCopyText(word, 'fr', '', 'abc1234');
		expect(fr.startsWith(`À\u00a0: ${REPORT_ADDRESS}\nObjet\u00a0: Signalement Ilya\u00a0: сирень\n\nDétails`)).toBe(true);
	});

	it('offers email only while the encoded link fits, counting Cyrillic at its encoded length', () => {
		expect(reportFitsEmail(word, 'en', 'short')).toBe(true);
		const cyr = 'ж'.repeat(400);
		expect(cyr.length).toBeLessThan(MAX_HREF);
		expect(reportFitsEmail(word, 'en', cyr)).toBe(reportHref(word, 'en', cyr).length <= MAX_HREF);
		expect(reportFitsEmail(word, 'en', 'ж'.repeat(1000))).toBe(false);
	});
});
