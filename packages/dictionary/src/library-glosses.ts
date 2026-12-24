/**
 * @ilya/dictionary – the meaning a headword opens on (lane 187, gloss pass Half 2)
 *
 * The page prints one meaning under a word: by default, the first one Wiktionary lists. For these headwords that
 * meaning is the wrong one for sung texts, or it was cut to a fragment ("to run, to be"), or the French names another
 * thing («ласка», a caress, printed « belette », a weasel). Each word was read in every poem-library line where it
 * occurs. The evidence stands in docs/sessions/table-lane-187-opening-meanings_r1_2026-12-24.md.
 *
 * A key is a headword, and its gloss reaches every form that has no meaning of its own (`openingGloss`, gloss.ts).
 * Forms that need their own words are in CURATED_FORM_GLOSSES, which comes first.
 *
 * An everyday word whose printed meaning is right in everyday Russian stays out of this list, even where every library
 * line means something else («месяц», month or moon). Dann has that question; the table lists those words.
 *
 * `t: 1` marks French that is a machine translation in the dictionary, so it keeps its circled T.
 */

import type { BilingualGloss } from './types';

/** `all: 1`: the headword's own meaning differs from its forms' only by the source's filing, so the gloss reaches them all. */
export type LibraryGloss = BilingualGloss & { all?: 1 };

export const LIBRARY_GLOSSES: Map<string, LibraryGloss> = new Map([
  // The singer supplement already gives the headword this gloss; its other forms printed something else.
  ['знать', { en: 'to know', fr: 'savoir' }],
  ['грудь', { en: 'chest/breast', fr: 'poitrine' }],
  ['мир', { en: 'world/peace', fr: 'monde/paix' }],
  ['сон', { en: 'dream/sleep', fr: 'rêve/sommeil' }],
  ['злой', { en: 'evil/angry', fr: 'méchant/fâché' }],
  ['край', { en: 'edge/land', fr: 'bord/pays' }],
  ['власть', { en: 'power', fr: 'pouvoir' }],
  ['страсть', { en: 'passion', fr: 'passion' }],
  ['царь', { en: 'tsar', fr: 'tsar' }],
  ['шум', { en: 'noise', fr: 'bruit' }],
  ['огонь', { en: 'fire', fr: 'feu' }],
  // A second common meaning joins the first.
  ['свет', { en: 'light/world', fr: 'lumière/monde' }],
  ['хоть', { en: 'although, at least', fr: 'bien que, au moins' }],
  ['чужой', { en: 'another’s, foreign', fr: 'd’autrui, étranger' }],
  ['родной', { en: 'native, dear', fr: 'natal, cher' }],
  ['красный', { en: 'red, beautiful', fr: 'rouge, beau' }],
  ['многий', { en: 'many, much', fr: 'beaucoup' }],
  ['стать', { en: 'to become, to begin', fr: 'devenir, se mettre à' }],
  // The library's meaning, where the old one was rare, or named another thing.
  ['ласка', { en: 'caress, endearment', fr: 'caresse' }],
  ['коса', { en: 'braid, plait', fr: 'tresse' }],
  ['торжество', { en: 'triumph', fr: 'triomphe' }],
  ['нега', { en: 'bliss, languor', fr: 'volupté, langueur' }],
  ['тосковать', { en: 'to pine, to grieve', fr: 'languir', t: 1 }],
  ['забвение', { en: 'oblivion', fr: 'oubli' }],
  ['глухой', { en: 'deaf, remote', fr: 'sourd, reculé', t: 1 }],
  ['струя', { en: 'stream, current', fr: 'courant, flot' }],
  ['гроза', { en: 'thunderstorm', fr: 'orage' }],
  ['туча', { en: 'cloud, storm cloud', fr: 'nuage, nuée' }],
  ['мечта', { en: 'dream, daydream', fr: 'rêve' }],
  ['одинокий', { en: 'solitary, lonely', fr: 'seul, solitaire' }],
  ['земной', { en: 'earthly', fr: 'terrestre' }],
  ['прекрасный', { en: 'beautiful', fr: 'beau' }],
  ['бедный', { en: 'poor', fr: 'pauvre, malheureux' }],
  ['верный', { en: 'true, faithful', fr: 'fidèle, juste' }],
  ['старый', { en: 'old', fr: 'vieux' }],
  ['скоро', { en: 'soon, quickly', fr: 'bientôt, vite' }],
  ['тоска', { en: 'melancholy, longing', fr: 'mélancolie, langueur' }],
  ['тихий', { en: 'quiet, still', fr: 'calme, doux' }],
  ['ненавистный', { en: 'hated, odious', fr: 'odieux, haïssable' }],
  ['поцелуй', { en: 'kiss', fr: 'baiser' }],
  ['ведь', { en: 'after all', fr: 'après tout' }],
  ['внимать', { en: 'to listen, to heed', fr: 'écouter' }],
  ['вид', { en: 'look, appearance', fr: 'aspect, air' }],
  ['взгляд', { en: 'glance, look', fr: 'regard' }],
  // The same meaning, whole: the old text was cut, or carried what the source left behind.
  ['говорить', { en: 'to speak, to say', fr: 'parler, dire' }],
  ['должен', { en: 'must, obliged to', fr: 'devoir, obligé de' }],
  ['умереть', { en: 'to die', fr: 'mourir' }],
  ['умирать', { en: 'to die', fr: 'mourir' }],
  ['бежать', { en: 'to run, to flee', fr: 'courir, fuir' }],
  ['оставить', { en: 'to leave, to abandon', fr: 'laisser, abandonner' }],
  ['принести', { en: 'to bring', fr: 'apporter' }],
  ['томить', { en: 'to weary, to torment', fr: 'lasser, tourmenter', t: 1 }],
  ['течь', { en: 'to flow, to run', fr: 'couler' }],
  ['идти', { en: 'to go', fr: 'aller, marcher' }],
  ['пойти', { en: 'to go', fr: 'aller, marcher' }],
  ['пройти', { en: 'to pass, to go', fr: 'passer, traverser' }],
  ['уйти', { en: 'to leave', fr: 'partir, quitter' }],
  ['стоять', { en: 'to stand', fr: 'se tenir, se dresser' }],
  ['сидеть', { en: 'to sit', fr: 'être assis' }],
  ['гореть', { en: 'to burn', fr: 'brûler' }],
  ['твердить', { en: 'to keep repeating', fr: 'répéter' }],
  ['верить', { en: 'to believe, to trust', fr: 'croire' }],
  ['видать', { en: 'to see', fr: 'voir' }],
  ['имя', { en: 'name', fr: 'nom' }],
  ['юноша', { en: 'young man', fr: 'jeune homme' }],
  ['жажда', { en: 'thirst, craving', fr: 'soif, désir' }],
  ['жаркий', { en: 'hot, ardent', fr: 'chaud, ardent' }],
  ['горький', { en: 'bitter', fr: 'amer, âcre' }],
  ['светлый', { en: 'bright', fr: 'lumineux, clair' }],
  ['голубой', { en: 'light blue', fr: 'bleu ciel' }],
  ['ночной', { en: 'night, nocturnal', fr: 'nocturne' }],
  ['золотой', { en: 'gold, golden', fr: 'doré, d’or, en or' }],
  ['большой', { en: 'big, large, great', fr: 'grand' }],
  ['такой', { en: 'such, so', fr: 'tel', all: 1 }],
  ['какой', { en: 'what, which', fr: 'quel', all: 1 }],
  ['время', { en: 'time', fr: 'temps' }],
  ['голос', { en: 'voice', fr: 'voix' }],
  ['конь', { en: 'horse', fr: 'cheval' }],
  ['луч', { en: 'ray, beam', fr: 'rayon' }],
  ['русь', { en: 'Rus, Russia', fr: 'Rus, Russie' }],
]);
