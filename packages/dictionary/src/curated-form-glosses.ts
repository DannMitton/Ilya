/**
 * @ilya/dictionary – Curated FORM glosses (lane 155, step 2)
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

import type { BilingualGloss } from './types';

export const CURATED_FORM_GLOSSES: Map<string, BilingualGloss> = new Map([
  ['алой', { en: 'crimson, scarlet', fr: 'vermeil, écarlate' }],  // FR: aloe; poems mean scarlet
  ['аль', { en: 'or, perhaps', fr: 'ou bien' }],  // EN: name diminutive; poems mean or
  ['бай', { en: 'hushaby', fr: 'dodo' }],  // Lullaby word, not verb; FR truncated
  ['баю', { en: 'hushaby', fr: 'dodo' }],  // Lullaby word, not баять "to speak"; as бай
  ['баюбай', { en: 'hushaby', fr: 'dodo' }],  // баю-бай, as бай (English Wiktionary, бай-бай and its synonyms)
  ['баюбаю', { en: 'hushaby', fr: 'dodo' }],  // баю-баю, as бай
  ['барки', { en: 'barge', fr: 'barque' }],  // EN kind of; FR sorte de, awkward
  ['бегущая', { en: 'running', fr: 'courant' }],  // EN truncated: to run, to be
  ['бегущих', { en: 'running', fr: 'courant' }],  // EN truncated; participle means running
  ['бейся', { en: 'to fight', fr: 'se battre' }],  // FR: to hit; poem means fight
  ['белу', { en: 'white', fr: 'blanc' }],  // EN and FR: bel; means white
  ['билось', { en: 'to beat', fr: 'battre' }],  // EN: fight; heart beats
  ['бился', { en: 'to beat, to struggle', fr: 'battre, se débattre' }],  // Wind beat, not fought
  ['блестящем', { en: 'brilliant', fr: 'éclatant' }],  // Participle adjective, not to shine
  ['блистающей', { en: 'shining, gleaming', fr: 'resplendissant' }],  // Participle adjective, not to shine
  ['божья', { en: 'God’s, divine', fr: 'de Dieu, divin' }],  // FR: illness; means God's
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
  ['ног', { en: 'feet', fr: 'pieds' }],  // FR: partitive de; plain noun
  ['носились', { en: 'to whirl, to dash', fr: 'tournoyer' }],  // Truncated; poems mean whirled around ballroom
  ['носятся', { en: 'to rush about', fr: 'se ruer' }],  // EN repeated word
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
  // THE 27 POEMS ADDED 2026-12-25. First, words with a stress but no meaning in the dictionary: old, poetic, and folk forms, names, and
  // compounds. Meaning from the Russian Wiktionary page of the headword, or from the line.
  ['титулярный', { en: 'titular', fr: 'titulaire' }],
  ['сожжётся', { en: 'to burn up', fr: 'se consumer' }],
  ['внутренно', { en: 'inwardly', fr: 'intérieurement' }],
  ['безбрежности', { en: 'boundlessness', fr: 'immensité' }],
  ['тяжеле', { en: 'heavier', fr: 'plus lourd' }],
  ['устарелость', { en: 'staleness', fr: 'désuétude' }],
  ['больнее', { en: 'more painful', fr: 'plus douloureux' }],
  ['усыпленье', { en: 'slumber', fr: 'assoupissement' }],
  ['италийских', { en: 'Italic, Italian', fr: 'italique, italien' }],
  ['кирасиры', { en: 'cuirassier', fr: 'cuirassier' }],
  ['фрунту', { en: 'line of troops', fr: 'front des troupes' }],
  ['афров', { en: 'Afra (a tribe)', fr: 'Afra (une tribu)' }],
  ['баюшкибаю', { en: 'hushaby', fr: 'dodo' }],
  ['баюшкибаюбаю', { en: 'hushaby', fr: 'dodo' }],
  ['терек', { en: 'Terek (a river)', fr: 'Terek (fleuve)' }],
  ['чечен', { en: 'Chechen', fr: 'Tchétchène' }],
  ['вденешь', { en: 'to put in', fr: 'passer, enfiler' }],
  ['седельце', { en: 'little saddle', fr: 'petite selle' }],
  ['образок', { en: 'small icon', fr: 'petite icône' }],
  ['кремнистый', { en: 'flinty, stony', fr: 'pierreux' }],
  ['дальной', { en: 'distant, far', fr: 'lointain' }],
  ['хладеющие', { en: 'growing cold', fr: 'refroidissant' }],
  ['олив', { en: 'olive tree', fr: 'olivier' }],
  ['траляляляляляля', { en: 'tra-la-la', fr: 'tralala' }],
  ['истомном', { en: 'languorous', fr: 'languissant' }],
  ['зацелую', { en: 'to cover with kisses', fr: 'couvrir de baisers' }],
  ['утоля', { en: 'to quench, to soothe', fr: 'assouvir, apaiser' }],
  ['нагорая', { en: 'to gutter (candle)', fr: 'charbonner' }],
  ['раноранёхонько', { en: 'very early', fr: 'de très bon matin' }],
  ['пожди', { en: 'to wait a little', fr: 'attendre un peu' }],
  ['трепака', { en: 'trepak (a dance)', fr: 'trépak (danse)' }],
  ['вкруг', { en: 'around', fr: 'autour' }],
  ['уснулось', { en: 'to fall asleep', fr: 's’endormir' }],
  ['темь', { en: 'darkness', fr: 'ténèbres' }],
  ['развесёлую', { en: 'merry', fr: 'très joyeux' }],
  ['сплесть', { en: 'to weave, to plait', fr: 'tresser' }],
  ['снопики', { en: 'little sheaf', fr: 'petite gerbe' }],
  ['яростней', { en: 'more fiercely', fr: 'plus rageusement' }],
  ['злей', { en: 'more fiercely', fr: 'plus méchamment' }],
  ['полуночный', { en: 'midnight', fr: 'de minuit' }],
  ['притопчу', { en: 'to trample down', fr: 'piétiner, tasser' }],
  ['вовек', { en: 'forever; ever', fr: 'à jamais' }],
  ['обжился', { en: 'to settle in', fr: 's’acclimater' }],
  ['сбирают', { en: 'to gather', fr: 'cueillir, ramasser' }],
  ['недвижны', { en: 'motionless', fr: 'immobile' }],
  ['недвижна', { en: 'motionless', fr: 'immobile' }],
  ['потухает', { en: 'to go out, to fade', fr: 's’éteindre' }],
  ['смелее', { en: 'more boldly', fr: 'plus hardiment' }],
  ['вверяйся', { en: 'to entrust oneself', fr: 'se confier' }],
  ['альпухарры', { en: 'Alpujarras (Spain)', fr: 'Alpujarras (Espagne)' }],
  ['призывный', { en: 'inviting, calling', fr: 'd’appel' }],
  ['нисета', { en: 'Nisetta (a name)', fr: 'Nisetta (prénom)' }],
  ['севильи', { en: 'Seville', fr: 'Séville' }],
  ['гранады', { en: 'Granada', fr: 'Grenade' }],
  ['хвалебном', { en: 'laudatory', fr: 'de louange' }],
  ['темнолазуревой', { en: 'dark azure', fr: 'azur foncé' }],
  ['темнолазоревой', { en: 'dark azure', fr: 'azur foncé' }],
  ['тёмнолазуревой', { en: 'dark azure', fr: 'azur foncé' }],
  ['тёмнолазоревой', { en: 'dark azure', fr: 'azur foncé' }],
  ['колыбелочку', { en: 'little cradle', fr: 'petit berceau' }],
  // Then, words whose dictionary gloss names another word or another sense than the poems do.
  ['волненье', { en: 'agitation', fr: 'émoi, agitation' }],  // poems mean emotion, not only waves; EN: choppiness
  ['коне', { en: 'horse', fr: 'cheval' }],  // EN: gambling bank
  ['наступило', { en: 'to come, to begin', fr: 'arriver, commencer' }],  // EN and FR: to step on
  ['носилась', { en: 'to float, to hover', fr: 'flotter, planer' }],  // EN repeated: to rush
  ['гробом', { en: 'coffin, grave', fr: 'tombe, cercueil' }],  // «за гробом»: beyond the grave
  ['искушай', { en: 'to tempt', fr: 'tenter' }],  // EN: to experience
  ['изменившим', { en: 'to betray', fr: 'trahir' }],  // EN: to change
  ['изменивший', { en: 'to betray', fr: 'trahir' }],  // EN: to change
  ['заводи', { en: 'to start, to raise', fr: 'entamer' }],  // «не заводи слова»
  ['бывалые', { en: 'former, bygone', fr: 'd’autrefois' }],  // EN: worldly-wise
  ['барабан', { en: 'drum', fr: 'tambour' }],  // FR: cylindre
  ['усачи', { en: 'moustached man', fr: 'moustachu' }],  // EN truncated; FR: a fish
  ['егеря', { en: 'rifleman, jaeger', fr: 'chasseur (soldat)' }],  // EN: gamekeeper
  ['кружок', { en: 'circle, ring', fr: 'cercle' }],  // same sense, without the maths
  ['спою', { en: 'to sing', fr: 'chanter' }],  // FR: mûrir, to ripen
  ['бранное', { en: 'martial, of war', fr: 'guerrier' }],  // EN and FR: abusive
  ['брани', { en: 'battle', fr: 'bataille' }],  // EN: scolding
  ['точит', { en: 'to sharpen', fr: 'aiguiser' }],  // FR: verser
  ['закалён', { en: 'hardened, tempered', fr: 'aguerri, trempé' }],  // participle, not infinitive
  ['юга', { en: 'south', fr: 'sud' }],  // FR: youga
  ['скучаешь', { en: 'to be bored; to miss', fr: 's’ennuyer' }],  // same, with "to miss"
  ['прерывать', { en: 'to interrupt', fr: 'interrompre' }],  // EN: to abort
  ['отводишь', { en: 'to turn away', fr: 'détourner' }],  // EN and FR: to lead away
  ['кашки', { en: 'clover', fr: 'trèfle' }],
  ['стройно', { en: 'slender, in order', fr: 'avec élégance' }],  // FR: mince; adverb here
  ['вплоть', { en: 'right up to', fr: 'jusque' }],  // EN truncated
  ['сменившись', { en: 'to exchange', fr: 'échanger' }],  // EN and FR: to change
  ['охраняя', { en: 'to guard', fr: 'garder, veiller sur' }],  // FR: sauvegarder
  ['оглянулась', { en: 'to look round', fr: 'regarder autour' }],  // FR: examiner
  ['вздрогнула', { en: 'to start, to flinch', fr: 'tressaillir' }],  // FR: commencer
  ['проклятая', { en: 'damned, cursed', fr: 'maudit' }],  // as the headword (ruled default)
  ['сгубишь', { en: 'to ruin, to destroy', fr: 'détruire, ruiner' }],  // EN: to wreck
  ['навею', { en: 'to waft, to bring on', fr: 'apporter (sommeil)' }],  // EN and FR: to blow
  ['внимать', { en: 'to hearken', fr: 'écouter' }],  // FR: percevoir
  ['напился', { en: 'to get drunk', fr: 's’enivrer' }],  // EN and FR: to quench thirst
  ['взыграла', { en: 'to surge, to blow up', fr: 'se déchaîner' }],  // EN and FR: to start
  ['загнала', { en: 'to drive into', fr: 'chasser dans' }],
  ['снежком', { en: 'snow', fr: 'neige' }],  // EN: snowball
  ['снежок', { en: 'snow', fr: 'neige' }],  // EN: snowball
  ['затею', { en: 'to start, to stir up', fr: 'entreprendre' }],  // EN and FR: enterprise, the noun
  ['взбейка', { en: 'to fluff up', fr: 'faire bouffer' }],  // FR: battre la crème
  ['лебёдка', { en: 'female swan', fr: 'cygne femelle' }],  // EN: pen
  ['сжатых', { en: 'reaped', fr: 'moissonné' }],  // EN: to press
  ['полосках', { en: 'strip (of a field)', fr: 'bande de terre' }],  // EN: stripe
  ['блестящие', { en: 'shining', fr: 'brillant' }],  // verb gloss; participle
  ['румяны', { en: 'rosy, ruddy', fr: 'vermeil' }],  // FR: rouge, rougeâtre
  ['грохочет', { en: 'to thunder', fr: 'gronder, tonner' }],  // EN: to crash; FR: s'écraser
  ['бьются', { en: 'to fight', fr: 'se battre' }],  // FR: battre
  ['дерутся', { en: 'to fight', fr: 'se battre' }],  // FR: déchirer
  ['биться', { en: 'to beat', fr: 'battre' }],  // EN: to fight
  ['орудья', { en: 'cannon', fr: 'canon' }],  // EN: tool; poems mean guns
  ['пронёсся', { en: 'to ring out, to rush', fr: 'retentir, filer' }],  // FR: transporter
  ['миром', { en: 'world; peace', fr: 'monde ; paix' }],  // EN and FR: peace alone
  ['сложите', { en: 'to lay down', fr: 'déposer' }],  // EN: to lay together
  ['скован', { en: 'chained, fettered', fr: 'enchaîné' }],  // EN and FR: to forge
  ['слилось', { en: 'to merge, to blend', fr: 'se fondre' }],  // FR: déverser
  ['затихает', { en: 'to fall quiet', fr: 's’apaiser' }],
  ['равняется', { en: 'to equal', fr: 'égaler' }],  // EN: to compete
  ['сгорая', { en: 'to burn', fr: 'brûler' }],
  ['зардел', { en: 'to glow red', fr: 'rougeoyer' }],  // EN: to blush
  ['заключить', { en: 'to enclose', fr: 'enfermer, étreindre' }],  // EN and FR: to conclude
  ['сыпались', { en: 'to fall, to scatter', fr: 'pleuvoir, tomber' }],  // FR: saupouder
  ['отражая', { en: 'to reflect', fr: 'refléter' }],  // EN: to repel
  ['обоймёт', { en: 'to embrace', fr: 'étreindre' }],  // EN: to come
  ['значит', { en: 'to mean', fr: 'signifier' }],  // FR: donc, alors
  ['нема', { en: 'mute', fr: 'muet' }],
  ['ставь', { en: 'to put, to place', fr: 'poser, mettre' }],  // FR: appliquer
  ['пробудишь', { en: 'to awaken', fr: 'éveiller' }],
  ['объяснился', { en: 'to declare love', fr: 'se déclarer' }],  // EN and FR: to explain
  ['прогнала', { en: 'to drive away', fr: 'chasser' }],  // EN: to drive
  ['безответны', { en: 'unanswered', fr: 'sans réponse' }],
  ['глоткам', { en: 'gulp, sip', fr: 'gorgée' }],  // EN and FR: throat
]);
