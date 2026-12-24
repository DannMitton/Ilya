/**
 * THE REPORT LINK (feedback channels, 2026-12-09). A word's card and each INSIGHTS observation carry a quiet
 * "Report" control. Since lane 167 (2026-12-18) it opens the Report panel inside Ilya (`ReportPanel.svelte`): a box
 * for the singer's own words with a true placeholder, the details below it, and two ways out: "Open in email" (a
 * `mailto:` link with the singer's words first, then the details) and "Copy report" (the same text, with the address
 * and subject, for any mail the singer uses). The old link put an instruction line into the body as real text, which
 * the singer's typing ran into, and it dead-ended on a browser with no mail app set (Dann's test, 2026-12-17).
 * Nothing leaves the device unless the singer sends it from their own mail, which keeps Ilya's privacy promise:
 * Ilya itself sends nothing, stores nothing, and calls no server.
 *
 * The address lives in ONE constant below. Change that one line when the address changes.
 *
 * A `mailto:` URL is encoded per RFC 6068: every value goes through `encodeURIComponent`, and lines are joined
 * by CRLF (`%0D%0A`). Some mail apps refuse a very long `mailto:`, so each free-text value is capped, the details
 * are kept under `MAX_BODY`, and the panel offers "Open in email" only while the whole link fits `MAX_HREF` (encoded
 * length, so Cyrillic counts at its true six characters a letter). Copy has no such limit.
 */
import { t, type Language } from './i18n';
import { ILYA_BUILD, ILYA_VERSION } from './version';

/** Where reports go: Ilya's feedback mailbox on Proton Mail (Dann, 2026-12-09 18:23 UTC). */
export const REPORT_ADDRESS = 'ilya.feedback@proton.me';

/** The longest body, in characters before encoding, that the link carries. */
export const MAX_BODY = 1500;

/**
 * The longest `mailto:` link, encoded, the panel hands to a mail app. Older Windows handlers fail near 2,048
 * characters; 2,000 leaves a margin. Past it, Copy report carries the message.
 */
export const MAX_HREF = 2000;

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
		.replace(/&nbsp;/g, '\u00A0')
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

/** The details Ilya fills in, one line each, without the heading. The panel shows these; the email carries them. */
export function reportDetails(s: ReportSubject, language: Language, build: string = ILYA_BUILD): string[] {
	const T = (key: string, values: Record<string, string> = {}) => fill(t(key, language), values);
	const lines: string[] = [];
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
	return lines;
}

/**
 * The email's body: the singer's own words first (nothing at all when they wrote none, never an instruction line),
 * a blank line, then the details under their heading. Line ends are CRLF throughout.
 */
export function reportBody(s: ReportSubject, language: Language, build: string = ILYA_BUILD, words: string = ''): string {
	const details = cap([t('report.body.details', language), ...reportDetails(s, language, build)].join(CRLF), MAX_BODY);
	const own = words.replace(/\r\n?/g, '\n').trim();
	return own ? `${own.split('\n').join(CRLF)}${CRLF}${CRLF}${details}` : details;
}

/** The whole `mailto:` link, the singer's words first. */
export function reportHref(s: ReportSubject, language: Language, words: string = '', address: string = REPORT_ADDRESS): string {
	const subject = encodeURIComponent(reportSubjectLine(s, language));
	const body = encodeURIComponent(reportBody(s, language, ILYA_BUILD, words));
	return `mailto:${address}?subject=${subject}&body=${body}`;
}

/** Whether the link is short enough to hand to a mail app (`MAX_HREF`). */
export function reportFitsEmail(s: ReportSubject, language: Language, words: string = ''): boolean {
	return reportHref(s, language, words).length <= MAX_HREF;
}

/**
 * What Copy report puts on the clipboard: the address and subject the singer needs for a new email, then the body.
 * Plain text, so French spacing is the ordinary no-break space (U+00A0) the strings already use, which every mail
 * app shows; line ends are the platform-neutral LF.
 */
export function reportCopyText(s: ReportSubject, language: Language, words: string = '', build: string = ILYA_BUILD): string {
	const T = (key: string, v: string) => fill(t(key, language), { v });
	return [T('report.copy.to', REPORT_ADDRESS), T('report.copy.subject', reportSubjectLine(s, language)), '', reportBody(s, language, build, words)]
		.join('\n')
		.replace(/\r\n/g, '\n');
}

/** A stable key for one subject, so the panel can keep a singer's unsent words for that word or observation. */
export function reportDraftKey(s: ReportSubject): string {
	return s.kind === 'word' ? `w|${s.song}|${s.word}|${s.rule?.letter ?? ''}` : s.kind === 'claim' ? `c|${s.song}|${s.place}|${s.claim.slice(0, 80)}` : `g|${s.place}`;
}
