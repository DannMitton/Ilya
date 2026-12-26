/** Is this ⟨г⟩ the one in a genitive ending, -ого or -его, sung [v] (Grayson 2012, p. 243)? Out of `engine.ts`. */

/** Words that end in the same letters without the genitive ending. */
const NOT_GENITIVE: ReadonlySet<string> = new Set([
  'много', 'немного', 'строго', 'нестрого', 'убого',
  'отлого', 'полого', 'дорого', 'недорого'
]);

/** The particles that a pronoun can carry after its ending: чего-то [tʃʲɪˈvotʌ], какого-нибудь. A word arrives here without its hyphen. */
const PARTICLE = '(то|нибудь|либо|таки)$';
const GO_PARTICLE = new RegExp(`(?<=го)${PARTICLE}`);

/** True where the letter at `index` of the lower-case `word` is the ⟨г⟩ of a genitive ending. */
export function isGenitiveG(word: string, index: number): boolean {
  const ending = word.replace(GO_PARTICLE, '');
  if (NOT_GENITIVE.has(ending)) return false;
  return /[ое]го$/.test(ending) && index === ending.length - 2;
}
