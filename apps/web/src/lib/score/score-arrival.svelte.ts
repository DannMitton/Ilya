/**
 * A score arrives in the open song: a file or a scan the singer dropped, or the song's own score coming back when it is opened. This decides
 * whether to ask first (`receive`), and then does everything an arrival does, in one order (`#attach`):
 *
 * 1. the file is stored with the song, since a song is named after its file only where the file is known;
 * 2. the score stands on the page, with the notice its scan calls for;
 * 3. the last score's title and composer go, and this one's fill the blanks. Before the words, since a song is named after its title rather than
 *    after its poem's first words;
 * 4. the score's words fill an empty Lyrics. Before the notes, since the words have to be transcribed to be set;
 * 5. the placements are kept on the notes that are still there, and counted where they are not;
 * 6. a preposition without a vowel joins the word after it, and then the score's words are set under their notes. In that order: the other way
 *    round, the joining would move the last syllable onto the note before it, and the page would read «ка ка» (Dann 2026-09-04);
 * 7. a poem printed in the scan goes to Poem, once the words under the notes have theirs.
 *
 * AN UPLOAD NEVER DESTROYS PLACEMENTS. Only the singer does: by clearing them, or by answering that the new score replaces the whole song.
 *
 * WHAT A REPLACED SONG'S WORDS DO (Dann 2026-12-26). Where the old words match the new score's (`compareSongs`), it is the same song, perhaps a
 * cleaner scan, and Lyrics and Poem stay. Where they do not, both go and the new score's words come in. Where the score has no words to compare,
 * the singer is asked.
 */
import type { ParseResult } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import type { SongDocument } from '$lib/library/document.svelte';
import type { SongSummary } from '$lib/library/driver';
import { fingerprintVocalLine, hashBytes } from '$lib/library/fingerprint';
import type { KeptReading } from '$lib/library/kept-reading';
import { weighArrival } from '$lib/library/weigh-arrival';
import { fillSlots } from '$lib/phrasing';
import type { Questions } from '$lib/questions.svelte';
import { poemJoin } from '$lib/text/poem-join.svelte';
import { compareSongs } from '$lib/text/same-song';
import { sameWords } from '$lib/text/same-words';
import { lyricsTakesPoem } from '$lib/text/witness-lines';
import type { LineData } from '$lib/types';
import { seatCliticFolds } from './clitic-seat';
import { shouldFoldOnArrival } from './first-seat';
import { scanNotice, shownResult, type IngestedScore, type ScanNoticeKey } from './ingestion/ingest';
import { arriveLate, nextDrop } from './late-arrival';
import { loadNotationFont } from './notation-fonts';
import { rekeyOnArrival } from './old-reader-seats';
import { buildSlotQueue } from './pairings';
import { reseatOnReplace } from './replace-seat';
import { seatAgain } from './saved-scan-seat';
import { collectScoreWords, scoreWordsText } from './score-words';
import { chorusNotes, wordsWithChorus } from './chorus-choice';
import { cameWithoutLyrics, type SeatKeeper } from './seat-keeper.svelte';
import { mergeOnUploadObserving, withExtenderMelismas } from './slur-seat';
import { withLaterExtenders, wordLine, wordLineText, wordScoreFor } from './word-line';

/** A scan, with what homr read of it, and the poem printed in it. */
export interface ArrivingScan {
	file: File;
	reading: KeptReading;
	poem?: string;
}

/** `restore`: the song's own score coming back from the library. It is no new arrival and is never questioned. */
export type ArrivalOrigin = 'upload' | 'restore';

/** Whether the new score replaces the song, and then what its old words do. */
type Replacing = 'no' | 'keepWords' | 'clearWords';

export interface ArrivalPage {
	doc(): SongDocument;
	language(): Language;
	lines(): LineData[];
	/** Transcribes Lyrics now, so the score can be given its words. */
	transcribeNow(): void;
	setLyrics(text: string): void;
	layInPoemLines(): void;
	/** The song is replaced, so no Undo may bring its placements back over other music. */
	forgetUndo(): void;
	/** Lyrics, Poem, and the title go: another song takes their place. */
	clearWords(): void;
	/** Words came with a file: INPUT shows Lyrics, and the poem library may know their poem. */
	wordsArrived(text: string): void;
	/** A poem was printed in the scan. */
	poemArrived(text: string, where: 'poem' | 'both'): void;
	/** The score's title, composer, and poet replace the last score's, and fill what is blank. */
	fillHeader(score: IngestedScore): void;
	/** A scan's own print is ready to show, before its score is. */
	scanArrived(scan: ArrivingScan): void;
	/** An uploaded score stands on the page. */
	arrived(): void;
	/** The notices of the last score go. */
	resetNotices(): void;
	/** Whether another song is being opened at this moment. */
	switching(): boolean;
	/** Songs of the library that hold this very music. */
	recognize(fingerprint: string): Promise<{ song: SongSummary; label: string }[]>;
	openSong(id: string): void;
	exportSong(): void;
}

export class ScoreArrival {
	/** The open song's score. Raw: it is never changed in place, and it is compared by identity. */
	score = $state.raw<IngestedScore | null>(null);
	/** What the score's banner says, and of what: a file name, or the bars that were not read. */
	notice = $state.raw<{ key: ScanNoticeKey; arg: string } | null>(null);
	/** The score as it arrived, with its file: what the singer's choice about the chorus is made again from. */
	#read: { score: IngestedScore; file: File } | null = null;
	#seats: SeatKeeper;
	#questions: Questions;
	#page: ArrivalPage;

	constructor(seats: SeatKeeper, questions: Questions, page: ArrivalPage) {
		this.#seats = seats;
		this.#questions = questions;
		this.#page = page;
	}

	/** The score leaves the page. Its placements stay with the song. */
	clear(): void {
		this.score = null;
		this.#read = null;
		this.notice = null;
		this.#page.resetNotices();
		this.#seats.orphaned = 0;
	}

	async receive(score: IngestedScore, file: File, origin: ArrivalOrigin, scan?: ArrivingScan): Promise<void> {
		// The music face starts now, so that MELODY's first drawing has it. A page drawn without it is drawn again when it comes, and a tap between the two is lost.
		loadNotationFont().catch(() => {});
		const home = this.#page.doc();
		/* Where the singer has opened another song meanwhile, the score waits for its own. */
		const leftHome = (): boolean => {
			if (origin === 'restore' || (!this.#page.switching() && this.#page.doc() === home)) return false;
			void arriveLate(home.id, { kind: 'score', file: scan?.file ?? file, reading: scan?.reading, poem: scan?.poem }, nextDrop(), true);
			return true;
		};
		if (leftHome()) return;
		this.#page.transcribeNow();
		const attach = async (replacing: Replacing = 'no'): Promise<void> => void (await this.#attach(score, file, origin, scan, replacing, leftHome));
		if (origin === 'restore') return attach();

		const { incoming, decision } = await weighArrival(score.result.score.vocalLine, this.#wordsOf(score).vocalLine, home, home.source !== null && this.#otherWords(score));
		if (leftHome()) return;
		const language = this.#page.language();
		// A song with no score yet: the library may know this music already. Nothing changes until the singer answers.
		if (home.source === null) {
			const [match] = await this.#page.recognize(incoming);
			if (leftHome()) return;
			if (match) {
				void this.#questions.ask(t('recognize.title', language), fillSlots(t('recognize.body', language), [match.label]), [
					{ label: t('recognize.open', language), run: () => this.#page.openSong(match.song.id) },
					{ label: t('recognize.here', language), run: () => void attach() },
				]);
				return;
			}
		}
		if (decision === 'ask') return this.#askToReplace(score, attach);
		return attach();
	}

	/**
	 * The singer brings back the chorus that follows the soloist's part, or leaves it out again. The score is not read again: its words
	 * and its notes join the song, or leave it, and everything the singer did in their own part stays.
	 */
	async chooseChorus(keep: boolean): Promise<void> {
		const doc = this.#page.doc();
		const read = this.#read;
		const was = this.score?.result;
		if (!read?.score.chorus || !was || doc.keepChorus === keep) return;
		this.#page.transcribeNow();
		doc.keepChorus = keep;
		const again = await this.#attach(read.score, read.file, 'restore', undefined, 'no', () => this.#page.doc() !== doc, was);
		if (this.#page.doc() !== doc || !this.score) return;
		// The notes left out were the singer's choice, and no notice is due.
		this.#seats.orphaned = 0;
		if (again) return;
		const words = wordsWithChorus(doc.inputText, read.score, keep);
		if (words !== null) {
			this.#page.setLyrics(words);
			this.#page.transcribeNow();
		}
		if (!keep) return;
		const seated = this.#seats.openNotesFromScore();
		const chorus = chorusNotes(read.score);
		const fresh = Object.entries(seated ?? {}).filter(([id]) => chorus.has(id) && !doc.pairings[id]);
		if (fresh.length > 0) doc.pairings = { ...doc.pairings, ...Object.fromEntries(fresh) };
	}

	/** A syllable, a rest, or a mark of the singer's stands on a note of the chorus. */
	#worksOnChorus(read: IngestedScore): boolean {
		const { pairings } = this.#page.doc();
		return [...chorusNotes(read)].some((id) => id in pairings);
	}

	/**
	 * Whether the words say that the score is another song's. Lyrics, Poem, and the old score each speak for this song, so one that matches is
	 * enough: a singer can set other words to the same music.
	 */
	#otherWords(score: IngestedScore): boolean {
		const { inputText, publishedPoem } = this.#page.doc();
		const incoming = wordLineText(wordLine(score.result.score));
		const verdicts = [inputText, publishedPoem, this.score ? wordLineText(wordLine(this.score.result.score)) : ''].map((text) => compareSongs(text, incoming));
		return verdicts.includes('different') && !verdicts.includes('same');
	}

	#askToReplace(score: IngestedScore, attach: (replacing: Replacing) => Promise<void>): void {
		const language = this.#page.language();
		const { inputText, publishedPoem } = this.#page.doc();
		const hasWords = inputText.trim() !== '' || publishedPoem.trim() !== '';
		const incoming = wordLineText(wordLine(score.result.score));
		const wordless = incoming.trim() === '';
		// Where Lyrics is empty, the song's words are the ones its old score lent.
		const sung = inputText.trim() === '' && this.score ? wordLineText(wordLine(this.score.result.score)) : inputText;
		const words: Replacing = [sung, publishedPoem].some((text) => compareSongs(text, incoming) === 'same') ? 'keepWords' : 'clearWords';
		const replace = async (): Promise<void> => attach(!wordless ? words : hasWords ? await this.#askAboutWords() : 'keepWords');
		void this.#questions.ask(t('replace.title', language), t(hasWords && !wordless && words === 'clearWords' ? 'replace.bodyWords' : 'replace.body', language), [
			{ label: t('replace.replace', language), destructive: true, run: () => void replace() },
			{ label: t('binder.exportFirst', language), run: () => this.#page.exportSong(), keepOpen: true },
			{ label: t('replace.keep', language) },
		]);
	}

	/** The new score has no words, so only the singer knows whether the old ones are its own. */
	#askAboutWords(): Promise<Replacing> {
		const language = this.#page.language();
		return this.#questions.choose<Replacing>(
			t('replace.words.title', language),
			t('replace.words.body', language),
			[
				{ label: t('replace.words.clear', language), value: 'clearWords', destructive: true },
				{ label: t('replace.words.keep', language), value: 'keepWords' },
			],
			'keepWords',
		);
	}

	#wordsOf(score: IngestedScore) {
		const doc = this.#page.doc();
		return wordScoreFor(score.result.score, doc.inputText, doc.pairings);
	}

	/** `was`: the score the song showed until the singer chose otherwise about its chorus. Answers whether the words were set anew (`seatAgain`). */
	async #attach(read: IngestedScore, file: File, origin: ArrivalOrigin, scan: ArrivingScan | undefined, replacing: Replacing, leftHome: () => boolean, was?: ParseResult): Promise<boolean> {
		const doc = this.#page.doc();
		const upload = origin === 'upload';
		if (replacing !== 'no') {
			doc.pairings = {};
			// They are kept by a note's place in the old score, and would change whichever note of the new one stands there.
			doc.corrections = {};
			this.#page.forgetUndo();
			if (replacing === 'clearWords') {
				this.#page.clearWords();
				doc.keepChorus = false;
			}
			this.#seats.describesCurrentText();
		}
		if (upload) {
			try {
				await this.#store(doc, read, file, scan);
			} catch (err) {
				console.error('[Ilya] score kept, but its source could not be attached:', err);
			}
			if (leftHome()) return false;
		}
		// A note the singer corrected is work on this reading, so the song opens as it was left. Where a chorus comes or goes, its words must follow it.
		const corrected = !was && !read.chorus && Object.keys(doc.corrections).length > 0;
		const saved = { text: doc.inputText, poem: doc.publishedPoem, pairings: doc.pairings, marked: doc.lyricsMarked || corrected };
		const seatedAgain = () => seatAgain(saved, was ?? (read.before && shownResult(read.before, doc.keepChorus)), shownResult(read, doc.keepChorus));
		// A scan that was read again, and whose words nobody has touched, is set as a new one, though it is a restore (`saved-scan-seat.ts`).
		let again = seatedAgain();
		// A song saved while Ilya still read the chorus as the singer's part keeps the notes the singer worked on there.
		if (!again && !was && read.chorus && read.before && !read.before.chorus && this.#worksOnChorus(read)) {
			doc.keepChorus = true;
			again = seatedAgain();
		}
		const score: IngestedScore = doc.keepChorus && read.chorus ? { ...read, result: read.chorus.whole } : read;
		this.#read = { score: read, file };
		const { result } = score;
		const noLyrics = cameWithoutLyrics(score);
		this.score = score;
		this.notice = scanNotice(result.warnings, result.score.source.origin, score.fileName);
		this.#page.resetNotices();
		this.#page.fillHeader(score);

		if (again) doc.pairings = {};
		const filled = again ? again.words : upload && !noLyrics ? this.#wordsForLyrics(score) : '';
		if (filled !== '') {
			this.#page.setLyrics(filled);
			if (!again) this.#page.wordsArrived(filled);
		} else if (lyricsTakesPoem(upload && noLyrics, doc.inputText, doc.publishedPoem, 0)) this.#page.setLyrics(doc.publishedPoem);

		const rekeyed = rekeyOnArrival(doc.pairings, this.#wordsOf(score).vocalLine, () => file.text());
		doc.pairings = (rekeyed instanceof Promise ? await rekeyed : rekeyed).map;
		// Joining reads the score alone, so it runs only on a map with no syllable in it: elsewhere it would rewrite what the singer decided.
		const join = shouldFoldOnArrival(doc.pairings);
		const words = this.#wordsOf(score);
		const merged = mergeOnUploadObserving(doc.pairings, words.vocalLine, buildSlotQueue(this.#page.lines()), noLyrics);
		doc.pairings = withExtenderMelismas(merged.map, withLaterExtenders(result.warnings, words));
		const reseated = upload && !join ? reseatOnReplace(doc.pairings, words, this.#page.lines()) : null;
		if (reseated) doc.pairings = reseated.map;
		if (join) doc.pairings = seatCliticFolds(words, doc.pairings);
		this.#seats.orphaned = reseated?.orphaned ?? merged.orphaned.length;
		this.#seats.newlyLost = upload || Boolean(score.before);
		if (upload) this.#page.arrived();
		// Words that stayed are set where the new score prints them.
		if (replacing === 'keepWords' && filled === '' && !noLyrics) this.#seats.seatKeptWords(score);
		if (filled !== '' && !merged.proposed && Object.keys(merged.map).length === 0) this.#seats.seatWhenTranscribed(score, filled);
		if (again) {
			this.#page.layInPoemLines();
			this.#page.setLyrics(again.corrected(doc.inputText));
			// The poem mends the words that were just set, as it does after a new scan.
			if (again.joins) poemJoin.schedule();
		}
		if (scan?.poem) this.#page.poemArrived(scan.poem, filled === '' ? 'poem' : 'both');
		return again !== null;
	}

	/**
	 * The score's words where Lyrics is empty (Dann 2026-09-10), else ''. A singer's own words are never written over. Lyrics that hold the first
	 * verse alone, as an earlier Ilya filled them, take all the verses.
	 */
	#wordsForLyrics(score: IngestedScore): string {
		const { inputText } = this.#page.doc();
		const every = wordLineText(wordLine(score.result.score));
		const first = scoreWordsText(collectScoreWords(score.result.score, 1));
		return inputText.trim() === '' || (every !== first && sameWords(inputText, first)) ? every : '';
	}

	/**
	 * Keeps the singer's own file, byte for byte. `contentHash` names these bytes; `fingerprint` names the music, and tells whether the library has
	 * met it before. A browser that cannot make a hash costs the recognition, never the file.
	 */
	async #store(doc: SongDocument, score: IngestedScore, dropped: File, scan: ArrivingScan | undefined): Promise<void> {
		if (scan) this.#page.scanArrived(scan);
		const file = scan?.file ?? dropped;
		const bytes = await file.arrayBuffer();
		let contentHash = '';
		let fingerprint = '';
		try {
			[contentHash, fingerprint] = await Promise.all([hashBytes(bytes), fingerprintVocalLine(score.result.score.vocalLine)]);
		} catch (err) {
			console.error('[Ilya] score kept, but it could not be hashed:', err);
		}
		const about = { fileName: file.name, byteLength: bytes.byteLength, contentHash, importedAt: new Date().toISOString() };
		doc.attachSource({ songId: doc.id, ...about, bytes, ...(scan && { reading: scan.reading }) }, { ...about, fingerprint, page: null });
	}
}
