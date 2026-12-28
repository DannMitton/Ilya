/**
 * One text's word marks: the stress marks and ё toggles (inputs to `processText`), and the syllable boundaries and spot
 * reconstitutions (applied when the word is drawn), keyed `"lineIndex-wordIndex"`, the ё toggles with `-charIndex`.
 *
 * TEXT can transcribe Lyrics or Poem, so the song document owns two instances (`doc.lyricsMarks`, `doc.poemMarks`), every
 * tool works on the shown text's, and both are saved with the song (`SongRecord.wordMarks`; Dann 2026-11-09). The poem join's
 * scan-repair marks are not here, and last for the session only.
 */
import type { UserStressSource } from '$lib/stress-source';
import type { SyllableOverride, UserStressOverride, YoToggle } from '$lib/types';
import { rekeyByWord, rekeyByWordChar, type TextDiff } from '$lib/text-diff';

/**
 * ROW 184 (WORD MARKS), THE INSPECTOR'S WORD MARKS ON THE SONG, RULED BY DANN 2026-11-09 20:44. One mark on one word:
 * `[key, kind, value, anchor]`. `key` is the word's `"lineIndex-wordIndex"` in the witness's own text (a ё
 * toggle adds `-charIndex`); `value` is the map's value as the page holds it (`spot`'s is the singer's CHOICE,
 * `true` reconstituted and `false` reduced, ruled 22:20, never an inversion of the device-wide setting); `anchor`
 * is the word's clean form, ё folded (`glossAnchorForm`), so a mark never lands on another word. `rhyme`'s value is `true`:
 * the singer set the word's -кий rhyme reading aside (rhyme lane 49); a word with no row keeps the reading the matcher finds.
 */
export type MarkKind = 'stress' | 'yo' | 'syllables' | 'spot' | 'rhyme';
export type MarkValue = UserStressOverride | YoToggle | SyllableOverride | boolean;
export type MarkRow = [key: string, kind: MarkKind, value: MarkValue, anchorWord: string];

/** Rows as they are stored, each moved to where its word stands after an edit. A row whose word is gone goes with it. */
export function carryRows(rows: readonly MarkRow[], diff: TextDiff): MarkRow[] {
	if (diff.unchanged) return [...rows];
	return rows.flatMap(([key, kind, value, anchor]) => {
		const [to] = (kind === 'yo' ? rekeyByWordChar : rekeyByWord)(new Map([[key, true]]), diff).keys();
		return to === undefined ? [] : [[to, kind, value, anchor] as MarkRow];
	});
}

/** The four maps one witness holds, as plain Maps. */
export interface MarkMaps {
	stress: ReadonlyMap<string, UserStressOverride>;
	yo: ReadonlyMap<string, YoToggle>;
	syllables: ReadonlyMap<string, SyllableOverride>;
	/** The singer's choice for the word: true reconstituted, false reduced. */
	spot: ReadonlyMap<string, boolean>;
	/** The words whose -кий rhyme reading the singer set aside (value `true`; the word then reads stage). */
	rhyme: ReadonlyMap<string, boolean>;
	/** Saved marks whose words cannot be read yet (`WordMarks.held`). */
	held?: readonly MarkRow[];
}

export class WordMarks {
	/** Keyed by `"lineIndex-wordIndex"`. Saved with the song. */
	stress = $state<Map<string, UserStressOverride>>(new Map());
	/** Keyed by `"lineIndex-wordIndex-charIndex"`. */
	yo = $state<Map<string, YoToggle>>(new Map());
	/** Per-word syllable boundaries; cleared (and saved as cleared) when the global open-syllabification toggle changes. */
	syllables = $state<Map<string, SyllableOverride>>(new Map());
	/**
	 * The singer's CHOICE for a word, saved with the song: true reconstituted, false reduced (Dann, 2026-11-09 22:20,
	 * option 2), not an inversion of the device-wide Reconstitution setting. A word with no entry follows the setting.
	 * What a surface draws is `spotInversions` (`spot-choice.ts`), the words whose choice differs from the setting.
	 */
	spot = $state<Map<string, boolean>>(new Map());
	/**
	 * The words whose -кий rhyme reading the singer set aside (`rhyme-reading.ts`; rhyme lane 49): a set, kept as a Map of `true`
	 * like the other marks. It is an input to `processText` (`rhymeSetAside`), saved with the song as `rhyme` rows. Never forces a rhyme.
	 */
	rhyme = $state<Map<string, boolean>>(new Map());

	/**
	 * The saved marks of a text whose words cannot be read yet: the dictionary is still loading, or the score that lends the words is. They are
	 * neither applied nor dropped, are saved as they are, and move with an edit. Not reactive: what changes them changes the text too, or puts
	 * them in the maps.
	 */
	held: readonly MarkRow[] = [];

	/** One word's ё marks, by the place of the letter in the word. */
	yoOf(wordKey: string): Map<number, YoToggle> {
		const prefix = `${wordKey}-`;
		return new Map([...this.yo].flatMap(([key, mark]) => (key.startsWith(prefix) ? [[Number(key.slice(prefix.length)), mark]] : [])));
	}

	/** Replace all five from a loaded song, and the same five back out as plain maps for the save. */
	load(maps: MarkMaps): void {
		this.stress = new Map(maps.stress);
		this.yo = new Map(maps.yo);
		this.syllables = new Map(maps.syllables);
		this.spot = new Map(maps.spot);
		this.rhyme = new Map(maps.rhyme);
		this.held = maps.held ?? [];
	}
	maps(): MarkMaps {
		return { stress: this.stress, yo: this.yo, syllables: this.syllables, spot: this.spot, rhyme: this.rhyme, ...(this.held.length > 0 ? { held: this.held } : {}) };
	}

	/** Everything a Clear drops. */
	clear(): void {
		this.held = [];
		this.spot = new Map();
		this.rhyme = new Map();
		this.stress = new Map();
		this.yo = new Map();
		this.syllables = new Map();
	}

	/** The words are divided by another rule now, so the singer's divisions by the old one go, the held ones too. */
	clearSyllables(): void {
		this.syllables = new Map();
		this.held = this.held.filter(([, kind]) => kind !== 'syllables');
	}

	/** The marks follow their words across a text edit (`text-diff.ts`, N.112). */
	carry(diff: TextDiff): void {
		if (diff.unchanged) return;
		this.held = carryRows(this.held, diff);
		this.spot = rekeyByWord(this.spot, diff);
		this.rhyme = rekeyByWord(this.rhyme, diff);
		this.stress = rekeyByWord(this.stress, diff);
		this.syllables = rekeyByWord(this.syllables, diff);
		this.yo = rekeyByWordChar(this.yo, diff);
	}

	/**
	 * The checkbox beside the word offers the opposite of the setting. A word already read the opposite way is put back
	 * to following the setting (its mark is removed); any other word is set to the opposite of the setting, as a saved choice.
	 */
	toggleSpot(key: string, reconstitution: boolean): void {
		const next = new Map(this.spot);
		const choice = next.get(key);
		if (choice !== undefined && choice !== reconstitution) next.delete(key);
		else next.set(key, !reconstitution);
		this.spot = next;
	}

	/** The Stage reading box: ticked sets the word's rhyme aside, unticked puts it back. */
	toggleRhyme(key: string): void {
		const next = new Map(this.rhyme);
		if (!next.delete(key)) next.set(key, true);
		this.rhyme = next;
	}

	assignStress(key: string, word: { isProclitic?: boolean; isEnclitic?: boolean }, syllableIndex: number, source: UserStressSource): void {
		const existing = this.stress.get(key);
		const isClitic = word.isProclitic || word.isEnclitic || existing?.promotedFromClitic;
		const next = new Map(this.stress);
		next.set(key, {
			stressIndex: syllableIndex,
			stressSource: source,
			...(isClitic ? { promotedFromClitic: true } : {}),
		});
		this.stress = next;
	}

	revertStress(key: string): void {
		const next = new Map(this.stress);
		next.delete(key);
		this.stress = next;
	}

	/** A null source reverts the toggle. */
	toggleYo(key: string, source: UserStressSource | null, to?: YoToggle['to']): void {
		const next = new Map(this.yo);
		if (source === null) next.delete(key);
		else next.set(key, { source, ...(to ? { to } : {}) });
		this.yo = next;
	}

	setSyllable(key: string, override: SyllableOverride | null): void {
		const next = new Map(this.syllables);
		if (override === null) next.delete(key);
		else next.set(key, override);
		this.syllables = next;
	}
}
