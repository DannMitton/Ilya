/**
 * The dictionary and the singer's supplement as loaded, held once for the whole app: the engine reads the stress from them
 * (`stress-lookup.ts` of the phonology package), and the gloss pipeline the meaning (`gloss.ts`).
 */
import type { DictionaryEntry, StressDictionary } from './types';

type Entry = DictionaryEntry | DictionaryEntry[] | undefined;

let dictionary: StressDictionary = {};
let supplement: StressDictionary = {};

/** Hold the dictionary, 943,106 headwords. Call it once the file is loaded, before any word is read. */
export function setDictionary(dict: StressDictionary): void {
  dictionary = dict;
}

/** Hold the singer's supplement: frequent words whose entry replaces the dictionary's. */
export function setSingerSupplement(supp: StressDictionary): void {
  supplement = supp;
}

/** The dictionary's entry for a lower-case spelling, as stored: do not change it. */
export const entryOf = (word: string): Entry => dictionary[word];

/** The supplement's entry for a lower-case spelling. */
export const supplementOf = (word: string): Entry => supplement[word];

/** The dictionary in use, by identity: for a caller that keeps a result and must know when the dictionary changed. */
export const dictionaryInUse = (): StressDictionary => dictionary;
