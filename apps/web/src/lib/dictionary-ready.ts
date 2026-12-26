/** The part of the loader's state (`LoaderState`) that says whether words can be looked up. */
export interface DictionaryLoad {
	isLoading: boolean;
	entryCount: number;
}

/** Whether the dictionary can be asked about a word: loading has ended, and it holds words. A failed load ends with none. */
export const isDictionaryReady = (load: DictionaryLoad): boolean => !load.isLoading && load.entryCount > 0;
