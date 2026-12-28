/**
 * @ilya/dictionary: page glosses for hyphenated pairs (lane 186)
 *
 * «Мать-земля» and «Ей-ей» are no dictionary entry. Without a row here, `hyphen-pairs.ts` (web) joins the meanings of the two
 * halves, which is wrong for some («ей-ей», "to her") and blank for others («тьма-тьмущая»). A row here outranks it. Each is one
 * exact form from the poem library, read in its line. Two kinds:
 *
 * - "halves": both halves have a clear meaning in Ilya's dictionary, and the gloss is made of them.
 * - "source": the pair, or one of its halves, means something the dictionary lacks. The comment names the entry it rests on.
 *   ru, en, and fr are the Russian, English, and French Wiktionary, read through kaikki.org on 2026-12-24.
 *
 * Glosses take the dictionary's form: nouns and adjectives do not follow the case of the word. Dann ruled
 * seven of the French meanings on 2026-12-28; the rest follow their sources and Dann's earlier rulings.
 *
 * Left out, and so still blank, because no source supports a meaning: «Лёли-лёли», a refrain, and «ку-гу», a cry.
 */

import type { BilingualGloss } from './types';

/** Keyed with the hyphen, in lowercase, as the page prints the letters. */
export const CURATED_COMPOUND_GLOSSES: ReadonlyArray<readonly [string, BilingualGloss]> = [
  // Halves
  ['волгу-матушку', { en: 'Mother Volga', fr: 'mère Volga' }],
  ['визгливо-вульгарное', { en: 'shrill and vulgar', fr: 'strident et vulgaire' }],
  ['вихрем-бурею', { en: 'whirlwind and storm', fr: 'tourbillon, tempête' }],
  ['горе-кручину', { en: 'grief and sorrow', fr: 'peine et chagrin' }],
  ['дева-красота', { en: 'beautiful maiden', fr: 'belle jeune fille' }],
  ['девушка-зорька', { en: 'maiden dawn', fr: 'jeune fille aurore' }],
  ['долго-долго', { en: 'a long, long time', fr: 'très longtemps' }],
  ['дубрава-мать', { en: 'mother oakwood', fr: 'mère chênaie' }],
  ['дункана-короля', { en: 'King Duncan', fr: 'roi Duncan' }],
  ['дыму-огне', { en: 'smoke and fire', fr: 'fumée et feu' }],
  ['дымке-невидимке', { en: 'invisible haze', fr: 'brume invisible' }],
  ['жар-колечко', { en: 'fiery ring', fr: 'anneau de braise' }],
  ['заря-вечер', { en: 'evening glow', fr: 'lueur du soir' }],
  ['звучно-мерными', { en: 'sonorous, measured', fr: 'sonore et cadencé' }],
  ['змею-тоску', { en: 'snake of melancholy', fr: 'serpent, mélancolie' }],
  ['игорь-князь', { en: 'Prince Igor', fr: 'prince Igor' }],
  ['казань-городок', { en: 'town of Kazan', fr: 'ville de Kazan' }],
  ['князю-боярину', { en: 'prince and boyar', fr: 'prince et boyard' }],
  ['ковыль-траве', { en: 'feather grass', fr: 'stipe plumeuse' }],
  ['малюток-деточек', { en: 'little children', fr: 'petits enfants' }],
  ['мать-земля', { en: 'mother earth', fr: 'terre mère' }],
  ['мосту-мосточку', { en: 'little bridge', fr: 'petit pont' }],
  ['ночь-волшебница', { en: 'enchantress night', fr: 'nuit magicienne' }],
  ['огонь-душу', { en: 'soul of fire', fr: 'âme de feu' }],
  ['печаль-трава', { en: 'herb of sorrow', fr: 'herbe de tristesse' }],
  ['полным-полны', { en: 'full to the brim', fr: 'plein à ras bord' }],
  ['поэт-мужчина', { en: 'male poet', fr: 'homme poète' }],
  ['притворно-нежна', { en: 'falsely tender', fr: 'faussement tendre' }],
  ['прозрачно-золотист', { en: 'transparent, golden', fr: 'transparent et doré' }],
  ['ручку-малютку', { en: 'tiny little hand', fr: 'toute petite main' }],
  ['скуке-горести', { en: 'boredom and sorrow', fr: 'ennui et chagrin' }],
  ['случилось-сталось', { en: 'to come to pass', fr: 'arriver, advenir' }],
  ['сном-дремотою', { en: 'sleep and drowsiness', fr: 'sommeil, somnolence' }],
  ['спи-усни', { en: 'sleep, fall asleep!', fr: 'dors, endors-toi !' }],
  ['степь-трава', { en: 'steppe grass', fr: 'herbe de la steppe' }],
  ['тоской-кручиной', { en: 'melancholy, sorrow', fr: 'mélancolie, chagrin' }],
  ['утеса-великана', { en: 'giant crag', fr: 'rocher géant' }],
  ['утёса-великана', { en: 'giant crag', fr: 'rocher géant' }],  // As the page prints it, with its ё put back
  ['царевича-малютку', { en: 'baby tsarevich', fr: 'petit tsarévitch' }],
  ['чародеем-царём', { en: 'sorcerer tsar', fr: 'tsar enchanteur' }],
  ['ширь-простор', { en: 'wide open expanse', fr: 'vaste étendue' }],

  // Source
  ['ангельски-прекрасной', { en: 'angelic, beautiful', fr: 'd’une beauté d’ange' }],  // ru ангельски: as is characteristic of angels
  ['баю-бай', { en: 'hushaby', fr: 'dodo' }],  // ru баю-бай: said while rocking a child; the words of the form бай
  ['баю-баю', { en: 'hushaby', fr: 'dodo' }],  // ru баю-баю: said while rocking a child
  ['гусляру-певуну', { en: 'gusli singer', fr: 'chanteur au gousli' }],  // ru певун: one who sings; en гусляр: gusli musician
  ['доля-долюшка', { en: 'fate, dear fate', fr: 'destin, cher destin' }],  // ru долюшка: endearing form of доля, fate
  ['ей-ей', { en: 'truly, I swear', fr: 'vraiment, je le jure' }],  // ru ей-ей: ей-богу, truly; ей-богу: a sworn assurance
  ['ильмень-озеру', { en: 'Lake Ilmen', fr: 'lac Ilmen' }],  // ru, fr Ильмень: a lake in the Novgorod region
  ['казанку-реку', { en: 'Kazanka River', fr: 'rivière Kazanka' }],  // ru Казанка: the name of several rivers
  ['кровь-руда', { en: 'blood', fr: 'sang' }],  // en, ru руда: blood (dated, dialectal), so both halves are "blood"
  ['лазурно-глубокие', { en: 'deep azure', fr: 'd’un azur profond' }],  // en лазурный: azure
  ['ласкательно-нежные', { en: 'caressing and tender', fr: 'caressant et tendre' }],  // en, ru ласкательный: caressing
  ['любовь-калинушка', { en: 'love, viburnum', fr: 'amour, viorne' }],  // ru калинушка: endearing form of калина, viburnum
  ['мил-надёжа', { en: 'dear beloved', fr: 'cher bien-aimé' }],  // ru надёжа: endearing address to a loved one
  ['море-окиан', { en: 'sea and ocean', fr: 'mer et océan' }],  // ru окиян, folk and poetic: ocean, sea; окиан is a spelling of it
  ['песню-думку', { en: 'lyric song', fr: 'chanson lyrique' }],  // ru думка: a lyric or lyric-epic song
  ['по-осеннему', { en: 'as in autumn', fr: 'comme en automne' }],  // ru по-осеннему: in a way characteristic of autumn
  ['приютно-мирный', { en: 'snug and peaceful', fr: 'doux et paisible' }],  // ru приютный: comfortable to live in, snug
  ['сам-друг', { en: 'the two of us', fr: 'à deux' }],  // ru сам-друг: two together, the speaker included
  ['схимник-ветер', { en: 'monk-like wind', fr: 'vent, tel un moine' }],  // ru схимник: a monk under the strictest vows
  ['татаре-то', { en: 'Tatar', fr: 'Tatar' }],  // fr татаре: nominative plural of татарин
  ['тьма-тьмущая', { en: 'countless multitude', fr: 'foule innombrable' }],  // ru тьма-тьмущая: a great, countless multitude
  ['углич-град', { en: 'town of Uglich', fr: 'ville d’Ouglitch' }],  // ru, fr Углич: a town in Russia
  ['чуж-чуженин', { en: 'stranger', fr: 'étranger, inconnu' }],  // en, ru чужанин: stranger; чуженин is a spelling of it
  ['злою-страдною', { en: 'harsh and toilsome', fr: 'dur et pénible' }],  // ru страдный, of страда: hard toil; suffering (folk)
];
