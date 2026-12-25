/**
 * ROW 179, STEP 2: THE PERSONAL GLOSSARY, the reactive half (`glossary.ts` is the pure one).
 *
 * `get` reads the page's `$state`, so a word's gloss, and the offer under the
 * Inspector's field, follow a change at once. A change is committed to memory
 * only after the device has kept it: where storage refuses, the entry is not
 * made, the `Outcome` says why, and the offer stays open (brief, step 3).
 */
import type { Language } from '$lib/i18n';
import type { Outcome } from '$lib/storage-outcome';
import type { GlossaryLookup } from './gloss-edit';
import { deviceStorage, glossaryKey, readGlossary, writeGlossary } from './glossary';

export class GlossaryStore implements GlossaryLookup {
	private entries = $state<ReadonlyMap<string, string>>(new Map());
	private readonly storage: Storage | undefined;
	/** The offers she has said "Not now" to, keyed by song and word. Session state, never stored (brief, step 3). */
	private dismissed = $state<ReadonlySet<string>>(new Set());

	constructor(storage: Storage | undefined = deviceStorage()) {
		this.storage = storage;
		this.entries = readGlossary(storage);
	}

	get(lemma: string, form: string, language: Language): string | undefined {
		return this.entries.get(glossaryKey(lemma, form, language));
	}

	/** Keep `gloss` for this word in `language`. An empty gloss is not a glossary entry. */
	set(lemma: string, form: string, language: Language, gloss: string): Outcome {
		if (gloss === '') return this.remove(lemma, form, language);
		const next = new Map(this.entries);
		next.set(glossaryKey(lemma, form, language), gloss);
		return this.commit(next);
	}

	/** Forget this word in `language`, leaving every song as it is. */
	remove(lemma: string, form: string, language: Language): Outcome {
		const key = glossaryKey(lemma, form, language);
		if (!this.entries.has(key)) return { ok: true };
		const next = new Map(this.entries);
		next.delete(key);
		return this.commit(next);
	}

	/** How many words the glossary holds; Export everything is offered above one song when it holds any. */
	get size(): number {
		return this.entries.size;
	}

	/** Read the device again, after an import has added words to it (`library/backup.ts`). */
	reload(): void {
		this.entries = readGlossary(this.storage);
	}

	offerDismissed(scope: string): boolean {
		return this.dismissed.has(scope);
	}

	dismissOffer(scope: string): void {
		this.dismissed = new Set(this.dismissed).add(scope);
	}

	/** "Stop using" lets a fresh edit of the word bring the offer back (walk item 5). */
	reviveOffer(scope: string): void {
		if (!this.dismissed.has(scope)) return;
		const next = new Set(this.dismissed);
		next.delete(scope);
		this.dismissed = next;
	}

	private commit(next: Map<string, string>): Outcome {
		const outcome = writeGlossary(this.storage, next);
		if (outcome.ok) this.entries = next;
		return outcome;
	}
}
