/**
 * THE REPORT LINK (feedback channels, 2026-12-09). A word's card and each INSIGHTS observation carry a quiet
 * "Report" link that opens the singer's own mail app with a filled-in email: a `mailto:` link, nothing more.
 * Nothing leaves the device unless the singer presses Send in their own mail app, which keeps Ilya's privacy
 * promise: Ilya itself sends nothing, stores nothing, and calls no server.
 *
 * The address lives in ONE constant below. Change that one line when the address changes.
 *
 * A `mailto:` URL is encoded per RFC 6068: every value goes through `encodeURIComponent`, and lines are joined
 * by CRLF (`%0D%0A`). Some mail apps refuse a very long `mailto:`, so each free-text value is capped and the
 * whole body is kept under `MAX_BODY`.
 */
import { t, type Language } from './i18n';
import { ILYA_BUILD, ILYA_VERSION } from './version';

/** Where reports go: Ilya's feedback mailbox on Proton Mail (Dann, 2026-12-09 18:23 UTC). */
export const REPORT_ADDRESS = 'ilya.feedback@proton.me';

/** The longest body, in characters before encoding, that the link carries. */
export const MAX_BODY = 1500;

/** The longest single free-text value (a rule's note, an observation). */
const MAX_FIELD = 600;

/** What the singer reports on: a word on its card, or one INSIGHTS observation. */
export type ReportSubject =
	| {
			kind: 'word';
			/** The song as the drawer names it ("Title · Composer"), or '' for none. */
			song: string;
			word: string;
			/** Ilya's reading of the word, the IPA the card's header shows. */
			reading: string;
			/** The letter the singer has open on the card, its sound, and its rule's note and source, when one is open. */
			rule?: { letter: string; sound: string; note: string; source: string | null };
	  }
	| {
			kind: 'claim';
			song: string;
			/** Where the observation sits, as its tag prints it ("Bar 12, «word»"), or '' for an acoustic-event note. */
			place: string;
			/** The observation's words, citations included, as plain text. */
			claim: string;
	  }
	| {
			/** A report from a page that is about no song: the GUIDE's privacy statement asks for one (lane 132). */
			kind: 'general';
			/** Where the singer was, as that page's heading names it ("Your privacy"). */
			place: string;
	  };

const CRLF = '\r\n';

/** Plain text from a rule note or rendered runs: tags dropped, entities a note uses decoded, spaces collapsed. */
export function plainText(html: string): string {
	return html
		.replace(/<[^>]*>/g, '')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/[ \t\r\n]+/g, ' ')
		.trim();
}

function cap(text: string, max: number): string {
	return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

function fill(template: string, values: Record<string, string>): string {
	return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? values[k] : m));
}

/** The email's subject line. */
export function reportSubjectLine(s: ReportSubject, language: Language): string {
	const about = s.kind === 'word' ? s.word : s.kind === 'claim' ? s.place || s.song : s.place;
	return fill(t('report.subject', language), { about: about.trim() || t('report.untitled', language) });
}

/** The email's body: a space for the singer's own words first, then the details Ilya fills in. */
export function reportBody(s: ReportSubject, language: Language, build: string = ILYA_BUILD): string {
	const T = (key: string, values: Record<string, string> = {}) => fill(t(key, language), values);
	const lines: string[] = [T('report.body.prompt'), '', '', '', T('report.body.details')];
	if (s.kind !== 'general' && s.song.trim()) lines.push(T('report.body.song', { v: s.song.trim() }));
	if (s.kind === 'general') {
		if (s.place.trim()) lines.push(T('report.body.place', { v: plainText(s.place) }));
	} else if (s.kind === 'word') {
		lines.push(T('report.body.word', { v: s.word }));
		if (s.reading) lines.push(T('report.body.reading', { v: s.reading }));
		if (s.rule) {
			lines.push(s.rule.sound ? T('report.body.letter', { letter: s.rule.letter, sound: s.rule.sound }) : T('report.body.letterSilent', { letter: s.rule.letter }));
			if (s.rule.note) lines.push(T('report.body.rule', { v: cap(plainText(s.rule.note), MAX_FIELD) }));
			if (s.rule.source) lines.push(T('report.body.source', { v: cap(plainText(s.rule.source), MAX_FIELD) }));
		}
	} else {
		if (s.place.trim()) lines.push(T('report.body.place', { v: plainText(s.place) }));
		lines.push(T('report.body.claim', { v: cap(plainText(s.claim), MAX_FIELD) }));
	}
	lines.push(T('report.body.version', { version: ILYA_VERSION, build }));
	return cap(lines.join(CRLF), MAX_BODY);
}

/** The whole `mailto:` link. */
export function reportHref(s: ReportSubject, language: Language, address: string = REPORT_ADDRESS): string {
	const subject = encodeURIComponent(reportSubjectLine(s, language));
	const body = encodeURIComponent(reportBody(s, language));
	return `mailto:${address}?subject=${subject}&body=${body}`;
}
