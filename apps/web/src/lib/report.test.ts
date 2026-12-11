import { describe, expect, it } from 'vitest';
import { MAX_BODY, REPORT_ADDRESS, plainText, reportBody, reportHref, reportSubjectLine, type ReportSubject } from './report';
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
});
