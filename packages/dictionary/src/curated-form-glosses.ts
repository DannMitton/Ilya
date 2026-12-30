/**
 * @ilya/dictionary – Curated FORM glosses
 *
 * Hand-reviewed bilingual page glosses for exact word forms whose dictionary
 * gloss names the wrong word or the wrong part of speech: a spelling shared by
 * two words (вина: wine, or the guilt sense the French row carried), a verb
 * form glossed as a noun, a truncated sense. Reviewed in both languages
 * (scripts/gloss-quality/step2/), each line read before it was kept.
 *
 * Unlike CURATED_GLOSSES, a key here matches ONLY that exact form: it never
 * applies to other forms through their lemma, so a correction to пал cannot
 * spill onto палить. A singer who picks another stress on a homograph sets
 * this aside, and the gloss follows the reading they chose.
 *
 * Rule for a spelling that is two common words stress cannot separate
 * (Dann, 2026-12-14): the page prints the reading poems most likely mean, and
 * the word card lists the other.
 */

import { CURATED_COMPOUND_GLOSSES } from './curated-compound-glosses';
import type { BilingualGloss } from './types';

export const CURATED_FORM_GLOSSES: Map<string, BilingualGloss> = new Map<string, BilingualGloss>([
  // Hyphenated pairs (lane 186), keyed as the page's word is: the letters, with no hyphen
  ...CURATED_COMPOUND_GLOSSES.map(([word, gloss]) => [word.replace(/-/g, ''), gloss] as [string, BilingualGloss]),
  ['алой', { en: 'crimson, scarlet', fr: 'vermeil, écarlate' }],  // FR: aloe; poems mean scarlet
  ['аль', { en: 'or, perhaps', fr: 'ou bien' }],  // EN: name diminutive; poems mean or
  ['бай', { en: 'hushaby', fr: 'dodo' }],  // Lullaby word, not verb; FR truncated
  ['баю', { en: 'hushaby', fr: 'dodo' }],  // Lullaby word, not баять "to speak"; as бай
  ['барки', { en: 'barge', fr: 'barque' }],  // EN kind of; FR sorte de, awkward
  ['безумно', { en: 'madly', fr: 'follement' }],  // the adverb, not "mad"
  ['безумномятежной', { en: 'mad, rebellious', fr: 'fou, rebelle' }],  // безумно-мятежной
  ['бегущая', { en: 'running', fr: 'courant' }],  // EN truncated: to run, to be
  ['бегущих', { en: 'running', fr: 'courant' }],  // EN truncated; participle means running
  ['бейся', { en: 'to fight', fr: 'se battre' }],  // FR: to hit; poem means fight
  ['белу', { en: 'white', fr: 'blanc' }],  // EN and FR: bel; means white
  ['билось', { en: 'to beat', fr: 'battre' }],  // EN: fight; heart beats
  ['бился', { en: 'to beat, to struggle', fr: 'battre, se débattre' }],  // Wind beat, not fought
  ['блестящем', { en: 'brilliant', fr: 'éclatant' }],  // Participle adjective, not to shine
  ['блистающей', { en: 'shining, gleaming', fr: 'resplendissant' }],  // Participle adjective, not to shine
  ['божией', { en: 'God’s, divine', fr: 'de Dieu, divin' }],  // No dictionary row; as божья
  ['божиим', { en: 'God’s, divine', fr: 'de Dieu, divin' }],  // No dictionary row; as божья
  ['божиих', { en: 'God’s, divine', fr: 'de Dieu, divin' }],  // No dictionary row; as божья
  ['божья', { en: 'God’s, divine', fr: 'de Dieu, divin' }],  // As the other forms of the older spelling
  ['бойко', { en: 'briskly', fr: 'vivement' }],  // EN adjective clever; FR transliteration
  ['болящих', { en: 'ailing', fr: 'souffrant' }],  // Verb gloss; participle means ailing
  ['бывало', { en: 'once, formerly', fr: 'autrefois, jadis' }],  // EN: to be; poems mean used to
  ['бьётся', { en: 'to thrash about', fr: 'se débattre' }],  // EN: fight; horse thrashes about
  ['велик', { en: 'great', fr: 'grand' }],  // FR: bicycle; means great
  ['верно', { en: 'surely, certainly', fr: 'certainement, certes' }],  // EN: adjective; poems mean surely
  ['вернуться', { en: 'to return', fr: 'revenir' }],  // EN truncated: to come
  ['веселей', { en: 'merrier', fr: 'plus gai' }],  // Verb label; form is comparative merrier
  ['весело', { en: 'merrily', fr: 'gaiement' }],  // EN: adjective; adverb needed
  ['вея', { en: 'to blow gently', fr: 'souffler doucement' }],  // FR: branch; line means blowing
  ['вздумалось', { en: 'to come to mind', fr: 'venir à l’esprit' }],  // Both glosses truncated
  ['вина', { en: 'wine', fr: 'vin' }],  // FR: guilt; poems mean wine
  ['влюблённый', { en: 'in love', fr: 'amoureux' }],  // EN truncated: to cause to fall
  ['возвратился', { en: 'to return', fr: 'revenir' }],  // EN truncated
  ['возможно', { en: 'possible', fr: 'possible' }],  // FR: perhaps; poems mean possible
  ['возненавидел', { en: 'to come to hate', fr: 'prendre en haine' }],  // EN truncated: to start
  ['вопрошал', { en: 'to question', fr: 'interroger' }],  // EN trailing space
  ['вопрошали', { en: 'to question', fr: 'interroger' }],  // EN trailing space; FR straight apostrophe
  ['ворот', { en: 'gate', fr: 'porte, portail' }],  // FR: collar; poems mean gate
  ['впился', { en: 'to dig in', fr: 's’enfoncer' }],  // EN truncated; FR coller wrong sense
  ['вспыхнули', { en: 'to flare up', fr: 's’embraser' }],  // Means flared up, not shone
  ['высшей', { en: 'highest', fr: 'suprême' }],  // EN: tall; superlative means highest
  ['гас', { en: 'to go out', fr: 's’éteindre' }],  // FR: bully; poem means went out
  ['гладь', { en: 'smooth surface', fr: 'surface lisse' }],  // EN: to iron; noun means lake surface
  ['гнёт', { en: 'oppression, burden', fr: 'oppression, joug' }],  // EN: to bend; noun means oppression
  ['гнётся', { en: 'to bend', fr: 'ployer' }],  // EN truncated: to be bent, to be
  ['горд', { en: 'proud', fr: 'fier' }],  // FR: viburnum; means proud
  ['господа', { en: 'gentlemen', fr: 'messieurs' }],  // Plural address: gentlemen
  ['грешно', { en: 'it’s a sin', fr: 'c’est un péché' }],  // Predicative: it is sinful
  ['даром', { en: 'for nothing', fr: 'pour rien' }],  // EN: gift; poem means for free
  ['дна', { en: 'bottom', fr: 'fond' }],  // FR: womb; poems mean bottom
  ['добрей', { en: 'kinder', fr: 'meilleur' }],  // Comparative of kind, not to become kind
  ['довольно', { en: 'enough', fr: 'assez' }],  // EN: content; poems mean enough
  ['дробится', { en: 'to break up', fr: 'se briser' }],  // EN truncated: break up into
  ['дружка', { en: 'sweetheart', fr: 'bien-aimé' }],  // FR: best man (дру́жка); дружка́ is дружок, sweetheart
  ['дуба', { en: 'oak', fr: 'chêne' }],  // FR: orthographe label, not a gloss
  ['дубы', { en: 'oak', fr: 'chêne' }],  // FR: orthographe label, not a gloss
  ['жаль', { en: 'sorry, pity', fr: 'dommage, regret' }],  // EN: to sting; poems mean pity, regret
  ['жила', { en: 'to live', fr: 'vivre' }],  // FR: vein; poems mean lived
  ['заблестит', { en: 'to begin to shine', fr: 'se mettre à briller' }],  // Both truncated
  ['задрожит', { en: 'to tremble', fr: 'trembler' }],  // EN and FR truncated: begin to
  ['зазвенели', { en: 'to ring out', fr: 'résonner' }],  // EN and FR truncated: begin to
  ['замер', { en: 'to fall still', fr: 'se figer' }],  // Whistle died away, not stood
  ['замерло', { en: 'to die away', fr: 's’éteindre' }],  // Word died away, not stood
  ['замершие', { en: 'frozen', fr: 'figé' }],  // Verb gloss; participle means frozen
  ['замирает', { en: 'to die away', fr: 's’éteindre' }],  // Voice dies away, not stands
  ['замираю', { en: 'to freeze, to swoon', fr: 'se figer, défaillir' }],  // Stand wrong; poems mean freeze with fear
  ['замолк', { en: 'to fall silent', fr: 'se taire' }],  // EN and FR truncated
  ['замолкли', { en: 'to fall silent', fr: 'se taire' }],  // EN and FR truncated
  ['замрите', { en: 'to fall still', fr: 'se figer' }],  // Means freeze, not stand
  ['занимается', { en: 'to be busy', fr: 's’affairer' }],  // Hostess busies herself, not studies
  ['запущенный', { en: 'neglected', fr: 'négligé' }],  // EN: to launch; garden is neglected
  ['засохший', { en: 'withered', fr: 'fané' }],  // EN verb for participle
  ['заступнице', { en: 'intercessor', fr: 'protectrice' }],  // Poems mean the Virgin as intercessor
  ['зениц', { en: 'eyes', fr: 'yeux' }],  // FR: student; means eyes
  ['зеницы', { en: 'eyes', fr: 'yeux' }],  // FR: student; means eyes
  ['измученной', { en: 'tormented, weary', fr: 'épuisé' }],  // Verb labels; form is participle adjective
  ['измученную', { en: 'exhausted', fr: 'épuisé' }],  // Verb gloss; participle means exhausted
  ['измученных', { en: 'exhausted', fr: 'épuisé' }],  // Verb gloss; participle means exhausted
  ['иоанной', { en: 'Joanna', fr: 'Jeanne' }],  // EN truncated; FR male names
  ['искажена', { en: 'distorted', fr: 'déformé' }],  // Verb gloss; FR grammatical label
  ['исполнись', { en: 'to be filled', fr: 's’emplir' }],  // Means be filled, not come true
  ['качаясь', { en: 'to rock, to swing', fr: 'se balancer' }],  // FR transitive; needs reflexive
  ['колышет', { en: 'to sway', fr: 'balancer' }],  // EN truncated; FR cadencer wrong
  ['колышется', { en: 'to heave, to sway', fr: 'onduler, frémir' }],  // FR: to lift; truncated
  ['лада', { en: 'beloved', fr: 'bien-aimée' }],  // Folk word for beloved, not harmony
  ['легко', { en: 'lightly', fr: 'légèrement' }],  // EN: adjective; adverb needed
  ['леса', { en: 'forest, woods', fr: 'forêt, bois' }],  // FR: fishing line; poems mean forest
  ['лет', { en: 'years', fr: 'ans' }],  // FR: partitive d’; plain noun ans
  ['листке', { en: 'sheet', fr: 'feuillet' }],  // EN truncated; means paper sheet
  ['ложа', { en: 'bed, couch', fr: 'lit, couche' }],  // FR: theatre box; means bed
  ['любящим', { en: 'loving', fr: 'aimant' }],  // Verb gloss; participle means loving
  ['маху', { en: 'stroke, swing', fr: 'coup, élan' }],  // EN and FR truncated
  ['морей', { en: 'seas', fr: 'mers' }],  // FR: grammatical label de mers
  ['мучась', { en: 'to suffer', fr: 'souffrir' }],  // Agonize/agoniser means dying; means suffer
  ['мучусь', { en: 'to be tormented', fr: 'se tourmenter' }],  // FR agoniser means to be dying
  ['мчатся', { en: 'to rush, to race', fr: 'se précipiter' }],  // EN: scurry; FR truncated; poems mean race
  ['мчится', { en: 'to rush, to race', fr: 'se précipiter' }],  // EN: scurry; FR truncated; poems mean race
  ['набежит', { en: 'to run, to dash', fr: 'courir, foncer' }],  // EN stray space before comma
  ['налетало', { en: 'to swoop down', fr: 's’abattre' }],  // EN truncated; FR accourir wrong sense
  ['напрягали', { en: 'to strain', fr: 'tendre' }],  // Sails strained, not flexed
  ['натянутые', { en: 'taut, stretched', fr: 'tendu' }],  // Participle means taut; FR bander wrong
  ['небес', { en: 'heavens', fr: 'cieux' }],  // FR: partitive de; plain noun
  ['нещадно', { en: 'mercilessly', fr: 'impitoyablement' }],  // Adjective given for adverb
  ['ничьим', { en: 'nobody’s', fr: 'de personne' }],  // EN stray bracket; FR: draw
  ['носились', { en: 'to whirl, to dash', fr: 'tournoyer' }],  // Truncated; poems mean whirled around ballroom
  ['носятся', { en: 'to rush about', fr: 'se ruer' }],  // EN repeated word
  ['нужно', { en: 'necessary, needed', fr: 'il faut' }],  // FR was cut to « nécessairement, il »; RULED by Dann 2026-12-28 06:53 UTC
  ['облит', { en: 'bathed', fr: 'baigné' }],  // Participle: bathed in dawn, not to pour
  ['обрушенных', { en: 'collapsed', fr: 'écroulé' }],  // Verb gloss; participle means collapsed
  ['одиночку', { en: 'alone', fr: 'seul' }],  // Idiom в одиночку means alone
  ['оков', { en: 'shackles', fr: 'fers' }],  // FR truncated: old volume unit
  ['окошко', { en: 'little window', fr: 'fenêtre' }],  // FR: ticket window; poems mean window
  ['определённый', { en: 'definite', fr: 'défini' }],  // EN verb; form is adjectival participle
  ['ослабел', { en: 'to weaken', fr: 's’affaiblir' }],  // FR transitive; needs reflexive
  ['очей', { en: 'eyes', fr: 'yeux' }],  // FR: partitive d’; plain noun
  ['пал', { en: 'to fall', fr: 'tomber' }],  // FR: fire; poems mean fell
  ['пар', { en: 'steam', fr: 'vapeur' }],  // EN: pair; poem means steam
  ['персей', { en: 'breasts', fr: 'seins' }],  // FR: Perseus; means breasts
  ['пестреет', { en: 'to be colourful', fr: 'chatoyer' }],  // EN truncated: show/appear multicolored
  ['пиры', { en: 'feast, banquet', fr: 'festin' }],  // FR: orthographe label, not a gloss
  ['поднялась', { en: 'to rise', fr: 'se lever' }],  // FR monter; she rose up
  ['поле', { en: 'field', fr: 'champ' }],  // EN: floor; poems mean field
  ['положён', { en: 'placed', fr: 'posé' }],  // FR grammatical label; participle
  ['полумраке', { en: 'half-light', fr: 'pénombre' }],  // Twilight implies evening; means dimness
  ['поминутно', { en: 'every minute', fr: 'à chaque instant' }],  // Both truncated; adverb
  ['помчался', { en: 'to race, to rush', fr: 's’élancer' }],  // EN scurry wrong register; means race
  ['помчусь', { en: 'to race, to rush', fr: 's’élancer' }],  // EN scurry wrong register; means race
  ['потекли', { en: 'to begin to flow', fr: 'se mettre à couler' }],  // FR: grammatical label
  ['потопленным', { en: 'flooded', fr: 'submergé' }],  // EN: to heat; means flooded
  ['почуяло', { en: 'to sense', fr: 'sentir' }],  // EN: smell; heart senses
  ['поэтесса', { en: 'female poet', fr: 'poétesse' }],  // FR truncated
  ['приник', { en: 'to press close', fr: 'se presser' }],  // EN trailing space
  ['приникнув', { en: 'to nestle close', fr: 'se blottir' }],  // EN trailing space; nestling sense
  ['пробивается', { en: 'to break through', fr: 'percer' }],  // EN: to; FR: verbe; both empty
  ['просиял', { en: 'to shine forth', fr: 'resplendir' }],  // EN: come out; means shine
  ['простимся', { en: 'to say goodbye', fr: 'dire adieu' }],  // EN trailing space
  ['прутикам', { en: 'twig', fr: 'brindille' }],  // EN truncated switch; poems mean twig
  ['пустился', { en: 'to set out', fr: 'partir' }],  // FR truncated: se mettre
  ['пух', { en: 'down, fluff', fr: 'duvet' }],  // EN: to swell; poems mean down
  ['пылающую', { en: 'blazing', fr: 'brûlant' }],  // Verb gloss; participle means blazing
  ['пылит', { en: 'to raise dust', fr: 'poudroyer' }],  // FR truncated: soulever la
  ['раб', { en: 'slave', fr: 'esclave' }],  // EN: female slave; form is masculine
  ['рабы', { en: 'slave', fr: 'esclave' }],  // EN female only; FR orthographe label
  ['развился', { en: 'to develop', fr: 'se développer' }],  // FR transitive; flame developed itself
  ['раздутых', { en: 'swollen', fr: 'gonflé' }],  // Verb gloss; sails are swollen
  ['рассеется', { en: 'to dissipate', fr: 'se dissiper' }],  // FR transitive; night dissipates itself
  ['рассеялись', { en: 'to dissipate', fr: 'se dissiper' }],  // FR transitive; dreams dissipated
  ['расступается', { en: 'to part, to open', fr: 's’ouvrir' }],  // Wrong sense: give way; means parts
  ['расступится', { en: 'to part, to open', fr: 's’ouvrir' }],  // Wrong sense: give way; means parts
  ['редеет', { en: 'to thin out', fr: 's’éclaircir' }],  // EN repeated; FR means slim down
  ['рея', { en: 'to soar, to fly', fr: 'planer' }],  // FR: rhea; means soaring
  ['ржёт', { en: 'to neigh', fr: 'hennir' }],  // FR: mdr is slang, not neigh
  ['родных', { en: 'relatives, kin', fr: 'proches, parents' }],  // Poems mean relatives, not native
  ['рядом', { en: 'beside, nearby', fr: 'près, à côté' }],  // EN: row; poems mostly mean beside
  ['светило', { en: 'luminary, star', fr: 'astre' }],  // EN verb; FR truncated; poems mean luminary
  ['светло', { en: 'brightly', fr: 'lumineusement' }],  // FR: clearly; poems mean brightly
  ['серебрит', { en: 'to silver', fr: 'argenter' }],  // EN and FR truncated: coat with
  ['сквозила', { en: 'to show through', fr: 'transparaître' }],  // EN truncated with brackets; FR wrong sense
  ['сладкое', { en: 'sweet', fr: 'doux' }],  // FR: dessert; poems mean sweet
  ['сливается', { en: 'to merge, to blend', fr: 'se fondre' }],  // Light blends, not rivers flowing together
  ['слов', { en: 'words', fr: 'mots' }],  // FR: partitive de; plain noun
  ['смахнул', { en: 'to brush off', fr: 'balayer' }],  // EN truncated; FR agiter wrong sense
  ['смыкая', { en: 'to close', fr: 'fermer' }],  // Eyes closing, not linking
  ['снов', { en: 'dreams', fr: 'rêves' }],  // FR: partitive de; plain noun
  ['сольёмся', { en: 'to merge', fr: 'se fondre' }],  // We merge in love, not rivers
  ['сомкнул', { en: 'to close', fr: 'fermer' }],  // Eyes closed, not linked
  ['спускаться', { en: 'to descend', fr: 'descendre' }],  // EN truncated; FR means to lower
  ['старушка', { en: 'old woman', fr: 'petite vieille' }],  // Truncated label; poems mean old woman
  ['стелется', { en: 'to spread', fr: 's’étendre' }],  // FR transitive; needs reflexive
  ['сторонкой', { en: 'aside', fr: 'à l’écart' }],  // Adverb aside; FR truncated label
  ['струился', { en: 'to stream, to flow', fr: 'couler, ruisseler' }],  // Spout wrong; poems mean flowed gently
  ['струится', { en: 'to stream, to flow', fr: 'couler' }],  // Water flows in canals, not spouts
  ['сук', { en: 'bough, branch', fr: 'branche' }],  // EN: bitch; poems mean bough
  ['томиться', { en: 'to pine, to languish', fr: 'languir' }],  // EN trailing space
  ['тронулась', { en: 'to set off', fr: 'se mettre en route' }],  // Both truncated
  ['тянулись', { en: 'to drag on', fr: 's’écouler lentement' }],  // Days dragged on, not stretched
  ['тянулся', { en: 'to stretch', fr: 's’étirer, s’étendre' }],  // FR: étendre lacks reflexive
  ['угасал', { en: 'to die away', fr: 's’éteindre' }],  // FR: to go out of a room
  ['умней', { en: 'wiser', fr: 'plus sage' }],  // Comparative wiser, not verb
  ['умолкла', { en: 'to fall silent', fr: 'se taire' }],  // Both truncated
  ['умолку', { en: 'letup', fr: 'relâche' }],  // Grammatical label; phrase means without letup
  ['упирали', { en: 'to brace', fr: 's’arc-bouter' }],  // Oarsmen braced; EN malformed
  ['устав', { en: 'to get tired', fr: 'se fatiguer' }],  // FR: law code; poem means tiring
  ['устремлены', { en: 'fixed', fr: 'fixé' }],  // Eyes fixed on them, not to rush
  ['утешься', { en: 'to take comfort', fr: 'se consoler' }],  // FR truncated; line means take comfort
  ['хозяйка', { en: 'mistress, hostess', fr: 'maîtresse, hôtesse' }],  // EN: owner; poems mean mistress of house
  ['черепок', { en: 'potsherd', fr: 'tesson' }],  // EN truncated
  ['чудится', { en: 'to seem, to appear', fr: 'sembler, paraître' }],  // EN stray space
  ['чудной', { en: 'wondrous', fr: 'merveilleux' }],  // FR: strange; poem means wondrous
  ['шептались', { en: 'to whisper', fr: 'chuchoter' }],  // EN truncated
  ['широко', { en: 'widely', fr: 'largement' }],  // FR: generally; adverb means widely
  ['ширь', { en: 'expanse', fr: 'vaste étendue' }],  // EN: to widen; noun means expanse
  ['ярка', { en: 'bright', fr: 'éclatant' }],  // FR: ewe lamb; means bright
  // Lane 187: forms of the poem library's most-sung headwords. Evidence: docs/sessions/table-lane-187-*.md.
  ['зло', { en: 'evil', fr: 'mal' }],  // EN and FR: adjective; the noun means evil
  ['зла', { en: 'evil', fr: 'mal' }],  // The noun, evil, in every library line
  ['злу', { en: 'evil', fr: 'mal' }],  // The noun, as зла
  ['зол', { en: 'evil', fr: 'mal' }],  // Genitive plural of зло in most library lines
  ['ласок', { en: 'caress, endearment', fr: 'caresse' }],  // EN: weasel; poems mean caresses
  ['косичка', { en: 'plait, pigtail', fr: 'tresse' }],  // FR: scythe
  ['тучка', { en: 'little cloud', fr: 'petit nuage' }],  // EN truncated: cloudlet, small
  ['светик', { en: 'darling', fr: 'chéri' }],  // Term of endearment; EN truncated: Used as a term of
  ['ребята', { en: 'lads, fellows', fr: 'les gars' }],  // Address to soldiers or friends, not children
  ['пускай', { en: 'let', fr: 'que' }],  // Particle, as пусть; not to let go
  ['прощай', { en: 'farewell', fr: 'adieu' }],  // The parting word, not to forgive
  ['прощайте', { en: 'farewell', fr: 'adieu' }],  // The parting word, not to forgive
  ['смотри', { en: 'to look, to gaze', fr: 'regarder' }],  // EN: "see, v., q.v., refer"
  ['чти', { en: 'to honor, to revere', fr: 'honorer' }],  // Imperative of чтить; EN: to read
  ['милу', { en: 'dear/sweet', fr: 'cher/doux' }],  // EN: angular mil; the short adjective милый
  ['горько', { en: 'bitterly', fr: 'amèrement' }],  // Adverb, as легко
  ['светила', { en: 'luminary, star', fr: 'astre' }],  // EN: to shine; the noun, as светило
  ['больше', { en: 'more', fr: 'plus' }],  // EN: big; comparative of много
  ['лучше', { en: 'better', fr: 'mieux' }],  // EN: good; comparative
  ['лучший', { en: 'best', fr: 'meilleur' }],  // EN: good; superlative
  ['скорей', { en: 'quickly', fr: 'vite' }],  // EN: fast; the adverb of haste
  ['скорее', { en: 'quickly', fr: 'vite' }],  // EN: fast; the adverb of haste
  // From the fifty-song trial (24 December 2026).
  ['тем', { en: 'that', fr: 'celui-là' }],  // EN: theme, subject; a form of тот in every library line
  ['ели', { en: 'spruce, fir tree', fr: 'sapin' }],  // EN: to eat; the trees in the poems
  ['засыпаю', { en: 'to fall asleep', fr: 's’endormir' }],  // EN: to fill; as засыпает
  ['засыпая', { en: 'to fall asleep', fr: 's’endormir' }],  // EN: to fill; as засыпает
  ['муженёк', { en: 'hubby', fr: 'petit mari' }],  // EN truncated: endearing form of
  ['муженьку', { en: 'hubby', fr: 'petit mari' }],  // EN truncated: endearing form of
  ['лишиться', { en: 'to lose', fr: 'perdre' }],  // EN truncated: to be deprived of; FR: to deprive
  ['лишилась', { en: 'to lose', fr: 'perdre' }],  // EN truncated, as лишиться
  ['выводили', { en: 'to raise, to hatch', fr: 'élever, faire éclore' }],  // FR truncated; of nestlings in the poem
  ['промысле', { en: 'providence', fr: 'providence' }],  // EN truncated: obtainment of; divine providence in the poem
  ['прозябанье', { en: 'growth, sprouting', fr: 'croissance, pousse' }],  // EN truncated: verbal noun of; the vine's growth in Pushkin's Prophet
  ['забился', { en: 'to hide, to huddle', fr: 'se cacher, se tapir' }],  // EN truncated; FR: to agree
  ['грыз', { en: 'to gnaw', fr: 'ronger' }],  // EN and FR: hernia; past tense of грызть
  ['икры', { en: 'calves', fr: 'mollets' }],  // EN and FR: roe; the legs in the poem
  // Lane 187, third batch (25 December 2026).
  ['свёл', { en: 'to bring together', fr: 'réunir' }],  // EN: to lead; God brings the two together in the song
  ['постойте', { en: 'to wait, to stop', fr: 'attendre' }],  // EN: to stand; "Wait!" in every library line
  ['постой', { en: 'to wait, to stop', fr: 'attendre' }],  // As постойте
  ['луки', { en: 'bow', fr: 'arc' }],  // EN: onion; the bows, since the onion has no plural in use
  ['замок', { en: 'castle', fr: 'château' }],  // FR: serrure; the lock is замо́к
  ['замка', { en: 'castle', fr: 'château' }],  // As замок
  ['замку', { en: 'castle', fr: 'château' }],  // As замок
  ['замке', { en: 'castle', fr: 'château' }],  // As замок
  ['берусь', { en: 'to undertake', fr: 'entreprendre' }],  // EN: to take something; as in «не берусь»
  ['исходила', { en: 'to walk all over', fr: 'parcourir' }],  // EN: to issue; the girl has walked every meadow in the song
  ['ломайтесь', { en: 'to clown about', fr: 'faire le pitre' }],  // EN: to break; said to the clowns in the poem
  ['таков', { en: 'such', fr: 'tel' }],  // FR: tel est
  ['вымытый', { en: 'washed', fr: 'lavé' }],  // EN: to wash, to wash
  ['вымыты', { en: 'washed', fr: 'lavé' }],  // As вымытый
  ['охлаждающий', { en: 'cooling', fr: 'rafraîchissant' }],  // EN: to cool, to cool
  ['охлаждающая', { en: 'cooling', fr: 'rafraîchissant' }],  // As охлаждающий
  ['пожаловать', { en: 'to come, to grant', fr: 'venir, octroyer' }],  // EN: to grant; «Добро пожаловать»
  ['полет', { en: 'flight', fr: 'vol, envol' }],  // EN: to weed; полёт printed without its ё, in Pushkin's Prophet
  ['вороты', { en: 'gate', fr: 'portail' }],  // EN: collar; the old plural of ворота, in Pushkin's To My Nanny
  ['зайдёт', { en: 'to set, to go in', fr: 'se coucher, entrer' }],  // EN: to go; the sun in the poem
  ['садка', { en: 'Sadko', fr: 'Sadko' }],  // EN: fish pond; the genitive of Садко
  ['милова', { en: 'dear, sweet', fr: 'cher, doux' }],  // EN: a surname; милого, as folk songs sing it
  ['краснова', { en: 'red, beautiful', fr: 'rouge, beau' }],  // EN: a surname; красного, as folk songs sing it
  ['царёв', { en: 'tsar’s', fr: 'du tsar' }],  // EN: a surname; the tsar's tavern in the song
  ['царёва', { en: 'tsar’s', fr: 'du tsar' }],  // As царёв
  ['любы', { en: 'dear', fr: 'cher' }],  // EN: a diminutive; short plural of любый
  ['горючими', { en: 'bitter, burning', fr: 'amer, brûlant' }],  // EN: fuel; the bitter tears of the folk songs
  ['садко', { en: 'Sadko', fr: 'Sadko' }],  // Not in the dictionary
  ['лель', { en: 'Lel', fr: 'Lel' }],  // Not in the dictionary; the shepherd of The Snow Maiden, and the god of love
  ['леля', { en: 'Lel', fr: 'Lel' }],  // As лель
  ['ног', { en: 'leg, foot', fr: 'jambe, pied' }],  // EN: feet; FR: partitive de; as нога
  // The poems batch 5 adds (26 December 2026).
  ['глоткам', { en: 'sip, gulp', fr: 'gorgée' }],  // EN: throat; the sips from the cup of life
  // The second reading of batch 5's poems.
  ['биться', { en: 'to beat, to fight', fr: 'battre, se battre' }],  // Filed under бить; the pulse beats
  ['забыться', { en: 'to doze, to drop off', fr: 's’assoupir' }],  // Filed under забыть
  ['отдаться', { en: 'to give oneself up', fr: 'se livrer' }],  // FR: redonner
  ['метаться', { en: 'to toss about', fr: 's’agiter' }],  // Filed under метать
  ['родимый', { en: 'native, dear', fr: 'natal, cher' }],  // Filed under родить, "to give birth"
  ['дружно', { en: 'together, as one', fr: 'tous ensemble' }],  // Everyone at once; not "friendly"
  ['дружней', { en: 'together, as one', fr: 'tous ensemble' }],  // As дружно
  ['видно', { en: 'evidently', fr: 'apparemment' }],  // FR: "evidemment"; "visible" is set by its lines
  ['порою', { en: 'at times', fr: 'parfois' }],  // Filed under пора, "time"; as порой
  ['снежок', { en: 'snow, snowball', fr: 'neige' }],  // Filed under снег
  ['снежком', { en: 'snow, snowball', fr: 'neige' }],  // As снежок
  ['давай', { en: 'to give, let’s', fr: 'donner, allez' }],  // «Давай улетим», let's fly away
  ['сменившись', { en: 'to exchange', fr: 'échanger' }],  // Exchanging rings
  ['скованы', { en: 'to forge', fr: 'forger' }],  // The wedding crowns are forged, and nobody is in chains
  ['светлей', { en: 'brighter', fr: 'plus clair' }],  // The comparative
  ['затею', { en: 'to start up', fr: 'entreprendre' }],  // The verb затеять; the page took it for the noun затея, whose own meaning stands
  ['взбейка', { en: 'to fluff up', fr: 'secouer, tapoter' }],  // A pillow or a bed; FR: whipping cream
  ['стенанья', { en: 'groaning, moaning', fr: 'gémissement' }],  // FR: a participle
  ['ужаснуться', { en: 'to be horrified', fr: 's’épouvanter' }],  // Filed under ужаснуть, to horrify someone; its other forms are in LIBRARY_GLOSSES
  ['ужасаться', { en: 'to be horrified', fr: 's’épouvanter' }],
  // The French opened on another sense (library-glosses.ts, same note).
  ['звёздочка', { en: 'small star', fr: 'petite étoile' }],
  ['выбраться', { en: 'to get out', fr: 'sortir' }],
  ['значит', { en: 'to mean, so', fr: 'signifier, donc' }],
  ['покоен', { en: 'calm, tranquil', fr: 'tranquille, paisible' }],  // The short form is never "the late"
  ['покойна', { en: 'calm, tranquil', fr: 'tranquille, paisible' }],  // The short form is never "the late"
  ['покойно', { en: 'calm, tranquil', fr: 'tranquille, paisible' }],  // The short form is never "the late"
  ['покойны', { en: 'calm, tranquil', fr: 'tranquille, paisible' }],  // The short form is never "the late"
  ['ладой', { en: 'darling, sweetheart', fr: 'bien-aimé' }],
  ['ладою', { en: 'darling, sweetheart', fr: 'bien-aimé' }],
  ['усиленно', { en: 'hard, intensely', fr: 'intensément' }],
  ['воротиться', { en: 'to return', fr: 'revenir' }],
  ['уняться', { en: 'to grow quiet', fr: 'se calmer' }],
  ['зримый', { en: 'to see', fr: 'voir' }],
  ['зрю', { en: 'to see', fr: 'voir' }],
  ['зришь', { en: 'to see', fr: 'voir' }],
  ['зрит', { en: 'to see', fr: 'voir' }],
  ['зрим', { en: 'to see', fr: 'voir' }],
  ['зрите', { en: 'to see', fr: 'voir' }],
  ['зрят', { en: 'to see', fr: 'voir' }],
  ['десной', { en: 'right hand', fr: 'main droite' }],
  ['сбиваться', { en: 'to lose the way', fr: 's’égarer' }],
  ['кара', { en: 'punishment', fr: 'châtiment, punition' }],
  // «Средь шумного бала», ruled by Dann, 2026-12-30.
  ['отдалённый', { en: 'distant, remote', fr: 'lointain, éloigné' }],  // Filed under отдалить
  ['черты', { en: 'feature, trait', fr: 'trait, ligne' }],  // The plural is a face's features; the singular keeps "line"
  ['чертам', { en: 'feature, trait', fr: 'trait, ligne' }],  // As черты
  ['чертами', { en: 'feature, trait', fr: 'trait, ligne' }],  // As черты
  ['чертах', { en: 'feature, trait', fr: 'trait, ligne' }],  // As черты
]);
