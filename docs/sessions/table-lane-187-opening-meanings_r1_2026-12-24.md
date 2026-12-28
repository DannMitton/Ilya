# Lane 187: the meaning a library word opens on

24 December 2026. Base: `cloud-lane-183` (`b8c63c82`). Gloss pass, Half 2, first step: the 338 headwords that have two or more English meanings and occur 10 or more times in the poem library.

## The rule

- The page gloss changes where the library lines settle it, or where the old gloss was cut, or named another thing.
- A word stays as it was where the lines split, or where the old gloss is right. It is listed under "Unsettled" where the split matters.
- **An everyday word stays as it was where its old gloss is right in everyday Russian**, even if every library line means something else. That question is Dann's. Those words are listed under "Waiting on Dann". I drew the line at a Zipf frequency of 4.5 for the headword (the `wordfreq` package, all forms added together). That number is mine.
- Where a second common meaning joins the first, the everyday meaning still comes first.
- French comes from the singer supplement, then from French Wiktionary, and is new only where neither has it. New French is a draft for Dann.

Evidence for each sense: English Wiktionary (Kaikki export, 2026-10-30) and French Wiktionary (Kaikki export, 2026-12-18), read beside the lines. Reading the lines is Claude's work. **No Russian speaker has reviewed this table.** Fable reviewed the choices, and its verdict was to send them with amendments. Those are applied, except the two under "Waiting on Dann".

How far the lines were read: every line for the 80 headwords that looked doubtful; for the other 258, the first 26 different lines of each, cut to a few words around the word. The function words (не, на, как, and so on) were skimmed.

## Changed

| Headword | Places changed | Before | Now | Why |
|---|---|---|---|---|
| знать | 63 | to know: to be / savoir | **to know / savoir** | The headword already printed "to know"; its forms printed a cut fragment. |
| стать | 56 | to stand / se mettre à | **to become, to begin / devenir, se mettre à** | The headword printed "to become"; its forms printed "to stand". Many lines mean begin («стал» with a verb). In 1 of 56 places it means stopped («Веденец середь моря стал»). |
| грудь | 30 | chest / mamelle, poitrine | **chest/breast / poitrine** | The headword already printed this; its other forms did not. |
| мир | 15 | peace / paix | **world/peace / monde/paix** | The headword already printed both meanings; its other forms printed "peace" alone («бродит по миру»). |
| сон | 38 | sleep / sommeil | **dream/sleep / rêve/sommeil** | The headword already printed both; its other forms printed "sleep" alone («в снах печальных»). |
| злой | 8 | wicked, evil / mal, mauvais | **evil/angry / méchant/fâché** | The headword already printed this; its other forms did not. |
| край | 14 | border, edge / bord, marge, limite | **edge/land / bord/pays** | The headword already printed both; its other forms printed "border" («в краях чужих»). |
| власть | 10 | authority / gouvernement | **power / pouvoir** | The headword already printed this; its other forms printed "authority" and « gouvernement ». |
| страсть | 28 | passion / passion, martyre | **passion / passion** | The headword already printed this; its other forms printed « passion, martyre ». |
| царь | 5 | tsar, Russian / tsar | **tsar / tsar** | The headword already printed this; its other forms printed a cut fragment. |
| шум | 2 | noise, radio static / bruit | **noise / bruit** | The headword already printed this; its other forms printed "radio static". |
| огонь | 26 | fire / feu, flamme | **fire / feu** | The headword already printed this; its other forms carried a stray space. |
| свет | 57 | light / lumière | **light/world / lumière/monde** | The lines split: light («при свете лунных вечеров») and the world («лучший молодец на свете»). "Light" stays first. |
| хоть | 33 | although / bien que | **although, at least / bien que, au moins** | Most lines mean "at least" («хоть раз», «хоть на миг»); six or so mean "although". "Although" stays first. |
| чужой | 13 | someone else’s / d'autrui | **another’s, foreign / d’autrui, étranger** | The lines split: foreign («в чужой стране») and another’s («в чужой избе»). "Another’s" stays first. |
| родной | 36 | native / natif | **native, dear / natal, cher** | Mostly native («мой край родной»), and dear or kin («моё дитя родное»). "Native" stays first. |
| красный | 14 | red / beau | **red, beautiful / rouge, beau** | EN and FR named different meanings (red, « beau »). Folk lines mean beautiful («красная девица»), others red («красным шёлком»). |
| многий | 32 | much / beaucoup | **many, much / beaucoup** | Mostly things one counts («много звуков», «много раз»). |
| ласка | 20 | caress, endearment / belette | **caress, endearment / caresse** | FR named the weasel. Every line means a caress. |
| коса | 16 | braid, plait / faux | **braid, plait / tresse** | FR named the scythe. Fifteen lines of sixteen mean hair; «Зазвенят здесь косы» means scythes. |
| торжество | 10 | festival / festival | **triumph / triomphe** | No line means a festival («час торжества моего», «твоей красы провижу торжество»). |
| нега | 13 | luxury, comfort / confort, réconfort | **bliss, languor / volupté, langueur** | No line means comfort or luxury («с негой полной страсти», «призыва к неге»). |
| тосковать | 13 | to be / être | **to pine, to grieve / languir (T)** | The old text was cut to "to be" and « être ». |
| забвение | 15 | forgetting / oubli, oblivion | **oblivion / oubli** | The state, not the act («поросло травой забвенья», «покоя и забвенья»). |
| глухой | 14 | deaf / sourd | **deaf, remote / sourd, reculé (T)** | "Deaf" stays first. The lines mean remote («в лесу глухом», «в глухой степи») or muffled («шум его глухой»), and « sourd » covers muffled too. One line means deaf («глух к призывам правды»). |
| струя | 11 | jet, air blast / cours d’eau | **stream, current / courant, flot** | Water in every line («струи Арагвы и Куры»). |
| гроза | 24 | thunder / tonnerre, orage | **thunderstorm / orage** | A storm in every line («гроза утихла», «поток, усиленный грозой»). |
| туча | 23 | rain cloud / nuage de pluie | **cloud, storm cloud / nuage, nuée** | Not always rain («в тучах прячутся скалы»). FR « nuée » is the literary word for a large, dark cloud. |
| мечта | 44 | fantasy, daydream / rêve | **dream, daydream / rêve** | "Fantasy" was narrow. FR already said « rêve ». |
| одинокий | 17 | solitary, single / isolé | **solitary, lonely / seul, solitaire** | "Single" misleads («живу печальный, одинокой»). |
| земной | 11 | earth / terrestre | **earthly / terrestre** | EN was a noun. The adjective is "earthly". |
| прекрасный | 20 | beautiful / mignon, joli | **beautiful / beau** | FR « mignon, joli » means cute. EN says beautiful. |
| бедный | 23 | poor / malheureux | **poor / pauvre, malheureux** | FR lacked « pauvre ». The lines mean both («беден был её наряд», «сердце бедное»). |
| верный | 8 | true, faithful / exact, juste | **true, faithful / fidèle, juste** | FR « exact, juste » missed faithful («верная супруга»). |
| старый | 14 | old / ancien | **old / vieux** | FR « ancien » said of people («старый гусляр») means former. |
| скоро | 25 | soon / rapidement, vite | **soon, quickly / bientôt, vite** | FR said quickly where EN said soon. The lines mean both («скоро ль», «забыть так скоро»). |
| тоска | 42 | melancholy / angoisse | **melancholy, longing / mélancolie, langueur** | FR « angoisse » and EN "melancholy" named different feelings. Longing is the third sense («тоску по родине»). |
| тихий | 27 | quiet, still / pacifique, calme | **quiet, still / calme, doux** | FR « pacifique » is not said of a night or a voice. |
| ненавистный | 10 | hated, odious / haineux | **hated, odious / odieux, haïssable** | FR « haineux » means full of hate. The word means hated. |
| поцелуй | 13 | kiss / bisou | **kiss / baiser** | FR « bisou » is a child’s or a casual kiss. |
| ведь | 13 | after all / certes, si | **after all / après tout** | FR « certes, si » did not match EN. |
| внимать | 17 | to listen / percevoir, prendre | **to listen, to heed / écouter** | FR « percevoir, prendre » was a cut fragment. |
| вид | 10 | look, looks / vue | **look, appearance / aspect, air** | A person’s look in most lines («твой унылый вид»). EN repeated itself; FR said view. |
| взгляд | 8 | glance, look / aspect, regard | **glance, look / regard** | FR « aspect » is not a glance. |

### The same meaning, printed whole

The old text was cut to a fragment, or carried a stray space, bracket, or note from the source.

| Headword | Places changed | Before | Now | Why |
|---|---|---|---|---|
| говорить | 56 | to speak, to talk / employer un mode | **to speak, to say / parler, dire** | |
| должен | 13 | Used to express / obligé de, censé | **must, obliged to / devoir, obligé de** | |
| умереть | 23 | to die of natural / mourir | **to die / mourir** | |
| умирать | 10 | to die of natural / mourir, se mourir | **to die / mourir** | |
| бежать | 20 | to run, to be / courir | **to run, to flee / courir, fuir** | |
| оставить | 16 | to leave, to leave / laisser, laisser | **to leave, to abandon / laisser, abandonner** | |
| принести | 16 | to bring / apporter | **to bring / apporter** | |
| томить | 13 | to weary / lasser | **to weary, to torment / lasser, tourmenter (T)** | |
| течь | 10 | to flow, to run / fuir , couler | **to flow, to run / couler** | |
| идти | 36 | to go / aller , marcher | **to go / aller, marcher** | |
| пойти | 15 | to go / aller , marcher | **to go / aller, marcher** | |
| пройти | 19 | to pass, to go / passer , traverser | **to pass, to go / passer, traverser** | |
| уйти | 13 | to leave / quitter , partir | **to leave / partir, quitter** | |
| стоять | 18 | to stand / se dresser, être | **to stand / se tenir, se dresser** | In 3 of 18 places the word is сто́ить, to be worth, filed under the wrong headword. That is a lemma fault, not fixed here. |
| сидеть | 22 | to sit / siéger, être assis | **to sit / être assis** | |
| гореть | 21 | to burn / bruler | **to burn / brûler** | |
| твердить | 12 | to keep repeating / répéter de | **to keep repeating / répéter** | |
| верить | 10 | to believe, to trust / croire à. Note | **to believe, to trust / croire** | |
| видать | 10 | to see / voir souvent | **to see / voir** | |
| имя | 13 | personal name / nom, prénom | **name / nom** | |
| юноша | 10 | youngster, male / adolescent, jeune | **young man / jeune homme** | |
| жажда | 11 | thirst / soif, besoin de | **thirst, craving / soif, désir** | |
| жаркий | 10 | hot, make one feel / chaud, ardent | **hot, ardent / chaud, ardent** |  |
| горький | 11 | bitter ) / amer, âcre | **bitter / amer, âcre** | |
| светлый | 18 | light , bright / lumineux | **bright / lumineux, clair** | "Light" can read as weightless. |
| голубой | 18 | light blue, sky / bleu, plus | **light blue / bleu ciel** | |
| ночной | 37 | night, nighttime / nuit | **night, nocturnal / nocturne** | |
| золотой | 19 | gold / doré, d’or, en or | **gold, golden / doré, d’or, en or** | |
| большой | 6 | big, large, great / grand, de taille | **big, large, great / grand** | |
| такой | 27 | so / tel, de ce genre | **such, so / tel** | |
| какой | 19 | how / quel, lequel | **what, which / quel** | |
| время | 17 | time / temps qui passe | **time / temps** | |
| голос | 29 | voice / voix, son produit | **voice / voix** | |
| конь | 20 | horse / cheval mâle | **horse / cheval** | |
| луч | 27 | ray, beam / rayon lumineux | **ray, beam / rayon** | |
| русь | 18 | Rus / Russie dans un | **Rus, Russia / Rus, Russie** | |

### Exact forms

| Form | Places changed | Before | Now | Why |
|---|---|---|---|---|
| зло | 4 | wicked, evil / mal | **evil / mal** | EN and FR: adjective; the noun means evil |
| зла | 4 | wicked, evil / mal, mauvais | **evil / mal** | The noun, evil, in every library line |
| злу | 0 |  /  | **evil / mal** | The noun, as зла |
| зол | 5 | wicked, evil / mal, mauvais | **evil / mal** | Genitive plural of зло in most library lines |
| ласок | 0 |  /  | **caress, endearment / caresse** | EN: weasel; poems mean caresses |
| косичка | 0 |  /  | **plait, pigtail / tresse** | FR: scythe |
| тучка | 2 | cloudlet, small / nuage de pluie | **little cloud / petit nuage** | EN truncated: cloudlet, small |
| светик | 1 | Used as a term of / lumière, clarté | **darling / chéri** | Term of endearment; EN truncated: Used as a term of |
| ребята | 11 | child, kid, baby / enfant | **lads, fellows / les gars** | Address to soldiers or friends, not children |
| пускай | 10 | to let go / laisser | **let / que** | Particle, as пусть; not to let go |
| прощай | 9 | to forgive / pardonner, excuser | **farewell / adieu** | The parting word, not to forgive |
| прощайте | 1 | to forgive / pardonner, excuser | **farewell / adieu** | The parting word, not to forgive |
| смотри | 1 | see, v., q.v., refer / regarder | **to look, to gaze / regarder** | EN: "see, v., q.v., refer" |
| чти | 1 | to read / honneur | **to honor, to revere / honorer** | Imperative of чтить; EN: to read |
| милу | 3 | angular mil / gentil, agréable | **dear/sweet / cher/doux** | EN: angular mil; the short adjective милый |
| горько | 8 | bitter ) / amer, âcre | **bitterly / amèrement** | Adverb, as легко |
| светила | 3 | to shine / luire | **luminary, star / astre** | EN: to shine; the noun, as светило |
| больше | 10 | big, large, great / grand, de taille | **more / plus** | EN: big; comparative of много |
| лучше | 2 | good, nice, fine / bon, beau | **better / mieux** | EN: good; comparative |
| лучший | 2 | good, nice, fine / bon, beau | **best / meilleur** | EN: good; superlative |
| скорей | 10 | fast, quick / rapide | **quickly / vite** | EN: fast; the adverb of haste |
| скорее | 3 | fast, quick / rapide | **quickly / vite** | EN: fast; the adverb of haste |
| тем | 5 | theme, subject / thème, sujet | **that / celui-là** | From the fifty-song trial. A form of тот in all five lines («тем же мёртвым сном», «тем ядом») |
| ели | 1 | is/to eat / est/manger | **spruce, fir tree / sapin** | From the fifty-song trial. The trees («Не шумите, ели») |

## Waiting on Dann

May an everyday word open on the library's meaning? These words did not change.

| Word | Prints now | Would print | Library lines |
|---|---|---|---|
| месяц | month / mois | moon / lune | 19 of 19 |
| доля | part, portion, share / part | fate, lot / sort, destin | 11 of 11 |
| чистый | clean, tidy / propre, pur | pure, clear / pur, clair | 21 of 22: «поле чистое» is the open field |
| образ | shape, form / figure, forme | image / image | 14 of 14 |
| нога | leg / jambe | foot, leg / pied, jambe | 11 of 12: «на одной ноге» means leg |

Fable would change образ, чистый, and нога now, because "image", "pure", and "foot" are everyday meanings too. I held them, because the question is the same one. A third answer fits all five: print both, everyday meaning first ("month, moon" / « mois, lune »).

## Unsettled: unchanged

| Word | Prints now | Why it stays |
|---|---|---|
| отдать | to give back / redonner | The lines split between giving up («отдай любви») and giving back («отдайте мне покой»). |
| узнать, узнавать | to recognize / reconnaître | The lines split between learning («и я любовь узнал душой») and recognizing («милой моей не узнал»). |
| страшно | terribly / terriblement | The lines split between the adverb («страшно бледен») and "I am afraid" («страшно мне»). |
| лето | summer / été | «младые лета» are years, and «медленная Лета» is the river Lethe. |
| порою | time / temps | «порою сладко блещет» means at times; «осени порою» means the season. |
| шуметь | to make a noise / bruire | Leaves rustle and waves roar. The old gloss covers both. |
| знать | (as a verb) to know | In «знать, такая моя долюшка» and three other lines it means evidently. One spelling, one stress. |
| чем | what (instr.) / par quoi | Two lines mean than or the more («чем ярче играла луна»). |

## Found, not fixed: на́до

«надо» is two words. Before мной and мною it means above, and has no stress (12 places). In the other 15 places it means must, and carries a stress: на́до. *Ilya* treats every «надо» as the first, so it prints "above" / « au-dessus de », and prints [nɑdɑ] with no stress. The cause is the clitic list in `packages/phonology/src/engine.ts`. The sound changes with the fix, so it needs its own lane. Poems: `45c9b1d0c5`, `cd6ea3ec30`, `c70fe11b02`, `e10e5bdb03`, `d5ae36ba10`, `2616b2cdae`, `f9b2d62414`.

## Found, not fixed: the exclamation «О!»

«О» prints "about" / « de/sur » in all 166 places. In 114 of them *Ilya* reads it as the exclamation and sings a stressed [o]. By my reading about 99 of those are the exclamation («О милый мой») and 15 are the preposition at the start of a line («О тайнах неба и земли», «О них тогда я позабыл»). The rule in `pipeline.ts` (`isOInterjection`) takes any «о» that opens a line for the exclamation, so those 15 also have the wrong sound. Printing "oh" on that rule alone would put a wrong meaning under them. The sound and the meaning need one fix together.

## Second batch: meanings that printed cut off

Reported by the fifty-song trial. The page allows 20 characters, and long meanings stopped in the middle of a phrase ("news, piece of", « lune, satellite de »).

1. **A cut second meaning is left out** where a whole one stands before it: "news", « lune ». The rule (`dropCutSense` in `gloss.ts`) acts only where the text was cut, and only after a word that cannot end a meaning, so "why, what for" stays.
2. **Stray spaces and brackets are cleared**: "to come , to arrive", "bitter )".
3. **One long meaning with nothing before it is written out by hand.** Those are in the table. Fable reviewed them, and 26 of 112 changed on its advice. Several of these words also opened on another word's meaning: некогда, грыз, икры, забился, and промысле.

Together: 983 sung words change, 349 of them only by a stray space or bracket. No stress and no IPA changes. The rule reaches the whole dictionary; only the library words were read. A meaning cut after an ordinary word ("to weary, to grow") is not caught.

«прозябанье» in Pushkin's "The Prophet" is the growth of the vine. English Wiktionary has only the modern sense, to vegetate, so this one rests on the line, not on a cited dictionary.

| Headword | Places | Before | Now | A line |
|---|---|---|---|---|
| венок | 12 | wreath, garland / couronne de | **wreath, garland / couronne de fleurs** | «Ужель венок тяжеле шлема» |
| домой | 10 | home, homewards / à la maison . Pour | **home, homewards / à la maison** | «Домой бегущих табунов» |
| покров | 8 | cover, covering / couvert, ce qui | **cover, veil / voile, couverture** | «Сырой покров их освежит» |
| манить | 8 | to beckon, to wave / faire un signe de | **to beckon, to lure / attirer, faire signe** | «Так и манит лоно вод» |
| зажечь | 8 | to set fire / incendier, mettre | **to light, to kindle / allumer, enflammer** | «Она явилась и зажгла» |
| гнать | 7 | to drive / conduire un | **to drive, to chase / chasser, pousser** | «Гонит ли прочь Убежал бы в смятении» |
| привыкнуть | 6 | to get used  / s’accoutumer | **to get used to / s’accoutumer** | «Но после к плену он привык» |
| дождаться | 6 | to wait until / attendre que | **to wait for / attendre** | «Ах Дождусь ли дождусь я» |
| разлюбить | 6 | to fall out of / tomber hors de | **to stop loving / cesser d’aimer** | «Привыкнув разлюблю тотчас» |
| некогда | 4 | there is no time / il n'y a pas le | **once, formerly / jadis, autrefois** | «Что некогда и я там жил» |
| смутный | 4 | disturbed by / troublé par | **vague, dim / vague, confus** | «Всё это смутной чередой» |
| повеять | 4 | to begin to blow / se mettre à | **to begin to blow / commencer à souffler** | «Повеяла навстречу мне» |
| влезать | 4 | to get into  / grimper | **to climb up / grimper** | «Я стал влезать на дерева» |
| залюбоваться | 4 | to stare in an / admirer | **to gaze, to admire / admirer** | «И засмотришься залюбуешься» |
| изжить | 4 | to get rid of / vivre au delà de | **to overcome / surmonter** | «Беду нажили как изжить будет» |
| суметь | 4 | to be able / être capable de | **to be able / être capable** | «Я мой позор сумею искупить» |
| можно | 3 | one can, one may / marque la | **one can, one may / on peut** | «А душу можно ль рассказать» |
| горный | 3 | mountain / relatif à la | **mountain / de montagne** | «Я видел горные хребты» |
| утренний | 3 | morning-, of the / matinal, du matin | **morning / matinal, du matin** | «Когда в час утренней зари» |
| говор | 3 | the sound of / murmure | **murmur / murmure** | «Под говор чудных снов» |
| самый | 3 | the very / met l'emphase sur | **the very / même** | «И в это самое мгновенье» |
| достаться | 3 | to fall to / atteindre | **to fall to one’s lot / échoir** | «Досталось мне пасти иное стадо» |
| засыпать | 2 | to fill / remplir | **to fall asleep / s’endormir** | «И грустно я так засыпаю» |
| насыпать | 2 | to strew, to pour / verser dans | **to pour, to strew / verser, répandre** | «Зерна насыпаю» |
| келья | 2 | cell / cellule dans un | **cell / cellule** | «От келий душных и молитв» |
| отвыкнуть | 2 | to get out of the / déshabituer | **to lose the habit / se déshabituer** | «Чтоб я в обители отвык» |
| скважина | 2 | chink, crack / trou dans la | **chink, hole / fente, trou** | «В глубокой скважине стены» |
| аул | 2 | aul / village du | **aul, village / aoul, village** | «В тени рассыпанный аул» |
| пробегать | 2 | to run past / courir pendant un | **to run past / passer en courant** | «Вдруг пробегало предо мной» |
| запеть | 2 | to start singing / se mettre à | **to start singing / se mettre à chanter** | «Запели птички и восток» |
| грыза | 2 | hernia, same as / hernie | **to gnaw / ronger** | «И грыз сырую грудь земли» |
| чернеть | 2 | to / noircir | **to show black / paraître noir** | «Вдали чернели две горы» |
| муж | 2 | endearing form of / mari | **hubby / petit mari** | «муженёк мой желанный вдосталь» |
| оживить | 2 | to bring back to / ressusciter, faire | **to revive / ranimer** | «Чуть тепло оживит дальний бор» |
| двор | 2 | yard / espace devant ou | **yard / cour** | «Ко двору приходит тучею» |
| вступить | 2 | to enter, to march / faire un pas dans | **to enter, to join / entrer, se joindre** | «В неё ты вступишь и злодей» |
| решиться | 2 | to make up one's / se décider | **to resolve, to dare / se résoudre, oser** | «Решился чарами привлечь» |
| наслаждаться | 2 | to enjoy, to be / jouir de | **to enjoy / savourer** | «И ею должна лишь только юность наслаждаться» |
| угодник | 2 | pleaser, someone / personne qui | **saint / saint** | «Молитвой тёплой к угодникам божьим» |
| полечь | 2 | to die or be / tomber au combat | **to fall in battle / tomber au combat** | «Полегло татаровей тьматьмущая» |
| оживлённый | 2 | to bring back to / ressusciter, faire | **to revive / ranimer** | «Тростник был оживлён божественным дыханьем» |
| ничуть | 2 | not a bit, not in / pas le moins du | **not at all / pas du tout** | «И тебя не встревожу ничуть» |
| выгнать | 2 | to drive away / pousser hors de | **to drive away / chasser** | «Он без дальних слов выгнал всех чернецов» |
| услыхать | 2 | to manage to hear / parvenir à | **to hear / entendre** | «Как услыхал твой голос нежный» |
| нездешний | 2 | not of these / pas de ce | **not of this world / d’un autre monde** | «Я здесь был рождён но нездешний душой» |
| лишиться | 2 | to be deprived of / priver, déposséder | **to lose / perdre** | «Лишилась вдруг» |
| зазвенеть | 1 | to begin to / se mettre à sonner | **to begin to ring / se mettre à tinter** | «Зазвенят здесь косы» |
| церковный | 1 | church / relatif à | **church / d’église** | «И башни и церковный свод» |
| выслушать | 1 | to hear out / écouter jusqu'à la | **to hear out / écouter** | «И гордо выслушав больной» |
| ночлег | 1 | lodging for the / nuitée | **night’s lodging / gîte pour la nuit** | «Покинув тайный свой ночлег» |
| дымок | 1 | small stream of / fumée, fumée de | **wisp of smoke / filet de fumée** | «Дымок струился голубой» |
| закипеть | 1 | to begin to boil / se mettre à | **to flare up, to boil / éclater, bouillonner** | «Бой закипел смертельный бой» |
| пробежать | 1 | to run past / courir pendant un | **to run past / passer en courant** | «В долине с ветром пробежал» |
| седок | 1 | passenger in a / passager | **rider / cavalier** | «Плохого сбросив седока» |
| закружиться | 1 | to begin to / se mettre à tourner | **to begin to whirl / se mettre à tourner** | «Все закружилось с быстротой» |
| сослужить | 1 | to serve , to do / rendre service | **to do a service / rendre service** | «Сослужу тебе потом» |
| поубавить | 1 | to reduce a / réduire un peu | **to reduce a little / réduire un peu** | «Я б казны им поубавил» |
| зазвучать | 1 | to begin to / se mettre à sonner | **to ring out / retentir** | «И везде зазвучит ликованье » |
| вступать | 1 | to enter, to march / faire un pas dans | **to enter, to join / entrer, se joindre** | «Я вступала в торжественный хор» |
| муженёк | 1 | endearing form of / mari | **hubby / petit mari** | «Меня не жаль покинуть муженьку» |
| разбрестись | 1 | to wander off in / s’éparpiller | **to wander off / s’éparpiller** | «В роще девицы все врозь разбрелись» |
| пошарить | 1 | to search for a / fouiller un moment | **to rummage around / fouiller un moment** | «Вы б по кустикам пошарили» |
| насмотреться | 1 | to see as much as / voir tout son soûl | **to see one’s fill / voir tout son soûl** | «Насмотрелся б чудес я невиданных» |
| вознести | 1 | to raise high / porter vers le | **to raise high / élever** | «Даруй ей избранника той бы спас вознёс» |
| выводить | 1 | to take out / conduire hors de | **to raise, to hatch / élever, faire éclore** | «Выводили бы птенцов» |
| учить | 1 | to teach / apprendre à | **to teach / enseigner, apprendre** | «Учил тебя я» |
| заводить | 1 | to take, to bring / mener à | **to strike up / entamer** | «Обиняком речь заводить» |
| заблестеть | 1 | to begin to / se mettre à briller | **to begin to shine / se mettre à briller** | «Скорее заблести» |
| ополчённый | 1 | to arm someone to / armer | **to arm, to array / armer** | «Он именем ужасным ополчён» |
| промысел | 1 | obtainment of / exploitation | **providence / providence** | «о дивном промысле господнем» |
| подкопать | 1 | to dig out the / saper, miner | **to dig under / saper, miner** | «Он подкопы подкопал да под Казанкуреку» |
| загалдеть | 1 | to begin to make a / faire du vacarme | **to raise a racket / faire du vacarme** | «Завопили загалдели зли татарове» |
| дробиться | 1 | to break up into / émietter | **to break up / se briser** | «О скалы грозные дробятся с рёвом волны» |
| лишить | 1 | to be deprived of / priver, déposséder | **to lose / perdre** | «Всего лишиться всё отдать» |
| застучать | 1 | to begin to knock / se mettre à | **to begin to knock / se mettre à frapper** | «К нам в окошко застучит» |
| заехать | 1 | to call in on the / passer en chemin | **to drop in / passer en chemin** | «Через год опять заеду» |
| предчувствовать | 1 | to have a / avoir | **to sense, to foresee / pressentir** | «Но предчувствуя разлуку» |
| прозябать | 1 | verbal noun of / végéter | **growth, sprouting / croissance, pousse** | «И дольней лозы прозябанье» |
| овдовевший | 1 | to become a / veuver, devenir | **widowed / devenu veuf** | «Как овдовевшая супруга» |
| калитка | 1 | small door in a / petite porte | **wicket gate / portillon** | «Под калиткою моей» |
| внутри | 1 | in or into the / dedans | **inside / dedans** | «Но что внутри себя я схоронил сурово» |
| безотчётный | 1 | not subject to / incontrôlable | **instinctive / instinctif** | «Душа безотчётной отвагой» |
| окошечко | 1 | window / diminutif de | **little window / petite fenêtre** | «Не смотрела бы из окошечка» |
| пригорюниться | 1 | to start being / s’attrister | **to grow sad / s’attrister** | «Пригорюнившись на завалине» |
| завертеть | 1 | to begin to / faire tournoyer | **to set whirling / faire tournoyer** | «В тучах дом мой завертел» |
| предназначенный | 1 | to appropriate / affecter à | **destined, intended / destiné** | «Предназначенное расставанье» |
| темя | 1 | crown of the head / vertex, sommet de | **crown of the head / sommet du crâne** | «Думы мои думы Боль в висках и темени» |
| яблонный | 1 | apple tree / qui provient du | **apple tree / de pommier** | «Словно яблонный цвет седина» |
| затрепетать | 1 | to begin to tremble / se mettre à | **to begin to tremble / se mettre à trembler** | «По листам затрепетало» |
| запрыгать | 1 | to begin to jump / se mettre à | **to begin to jump / se mettre à sauter** | «Сердце запрыгает» |
| ночевать | 1 | to spend the / nuiter, passer la | **to spend the night / passer la nuit** | «Ночевала тучка золотая» |
| почернеть | 1 | to / noircir | **to turn black / noircir** | «Почернел ты весь» |
| выплакать | 1 | to obtain by / obtenir en pleurant | **to weep out / soulager en pleurant** | «Задушить грусть печаль выплакать» |
| жар-птица | 1 | firebird, phoenix / phénix de la | **firebird / oiseau de feu** | «Там жарптицы поют по ночам» |
| всплыть | 1 | to rise to the / faire surface | **to surface, to rise / faire surface** | «Всплыл как живое виденье» |
| разглаживать | 1 | to smooth with a / lisser | **to smooth out / lisser** | «Разглаживаю и губы» |
| никакой | 1 | not any of / aucun | **no, not any / aucun** | «Знать не дано мне никакой» |
| камелия | 1 | camellia / camélia – arbre ou | **camellia / camélia** | «О прохладной красе камелий» |
| зарыдать | 1 | to begin to / éclater en sanglots | **to burst out sobbing / éclater en sanglots** | «Перед толпой Он зарыдал» |
| икра | 1 | roe, spawn , also / frai, œufs de | **calves / mollets** | «Блещут икры полной прачки Фёклы» |
| растерянный | 1 | to lose little by / perplexe | **bewildered, lost / désemparé, égaré** | «В передней растерянным взглядом» |
| филин | 1 | eagle owl / nom générique des | **eagle owl / grand-duc** | «Я как филин на обломках» |
| забиться | 1 | to get clogged or / se mettre d’accord | **to hide, to huddle / se cacher, se tapir** | «Забился на чердак» |
| пятерня | 1 | all five fingers / la paume et les | **all five fingers / les cinq doigts** | «Пятерней чешу волосыньки» |
| детишки | 1 | endearing form of / enfant | **kids, little ones / enfants** | «На нагих детишек стиркою» |
| возопить | 1 | to start to / se mettre à crier | **to cry out / pousser un cri** | «Возрыдала б возопила» |
| аня | 1 | a diminutive of / Ania, diminutif du | **Anya / Ania** | «У Ани родится ребёнок» |
| тараторить | 1 | to speak very / déblatérer, parler | **to jabber, to babble / jacasser** | «Иль русалка тараторит» |
| отбить | 1 | to beat off  / repousser un | **to beat off / repousser** | «Что отбила дурака» |
| рябина | 1 | mountain ash, rowan / sorbier des | **mountain ash, rowan / sorbier** | «Чахлая рябина» |

## Third batch, 25 December 2026: «объять» and the words that share its fault

Measured on cloud-lane-207 8a8a085a merged into this lane. «Объять» printed "to come". English Wiktionary reads
"to come (over), to envelop, to fill" for its first sense. The dictionary build removes the bracket, and the
20-character cut leaves the verb without its sense. 141 of 32552 sung words change, and no stress or IPA changes.

The search covered every library word whose first English sense had such a bracket, whose printed text named one sense
twice, or whose French was cut or named another thing. Words outside the poem library were not searched. The old
meaning stands before the new one, English then French. Fable read the choices, and 15 changed after that reading.
The French is a draft until Dann rules on it.

Not mended here, because the stress is wrong as well as the meaning: «полет» in "Пророк" (полёт), «вороты» in "Няне"
(воро́ты), «звонки» in "Всю ночь ждала его понапрасну" (зво́нки), and «таю» in "Почудились мне будто голоса" (та́ю).
The first two now print the right meaning.

| Headword | Places | Before (EN / FR) | After (EN / FR) | Line |
|---|---|---|---|---|
| выпить | 6 | to drink, to drink / boire | **to drink / boire** | «Выпьем до дна» |
| промчаться | 6 | to tear/ sweep / déchirer | **to rush past / passer en trombe** | «И промчался над княжной» |
| десятина | 1 | dessiatina / dixième, dixième | **dessiatina / déciatine** | «Пашней десятиной» |
| венец | 3 | crown / couronne, couronne | **crown / couronne** | «Как удручён своим венцом» |
| являться | 4 | to report / apparaître | **to appear / apparaître** | «Являлся мне и помнил я» |
| припасть | 5 | to fall down / se presser | **to press close to / se serrer contre** | «И снова я к земле припал» |
| недалеко | 1 | not far, not far / près, proche | **not far / près, proche** | «Недалеко в прохладной мгле» |
| сесть | 6 | to sit down / asseoir | **to sit down / s’asseoir** | «Я сел и вслушиваться стал» |
| таковой | 2 | such, such / tel est | **such / tel** | «Оставила Таков цветок» |
| замолкать | 1 | to become / fall / se taire | **to fall silent / se taire** | «И пел и снова замолкал» |
| лук | 1 | onion, onions / ognon | **bow / arc** | «Жаждой ты стрелкам луки стянуло» |
| сохранить | 5 | to save / protéger, défendre | **to keep, to preserve / conserver, garder** | «О да клялась я сохранить в душе» |
| подгонять | 1 | to drive / to urge / presser, hâter | **to drive, to urge on / presser, hâter** | «И кораблик подгоняет» |
| охлаждающий | 1 | to cool, to cool / refroidir | **cooling / rafraîchissant** | «Ни охлаждающая даль» |
| пролететь | 4 | to fly, to fly / voler | **to fly by / passer en volant** | «Иль мимо пролетит она» |
| оставлять | 1 | to leave, to leave / laisser, laisser | **to leave / laisser** | «У себя бы оставлял» |
| закатиться | 3 | to roll, to roll / rouler | **to set, to roll away / se coucher, rouler** | «Ты закатилась навсегда» |
| замуж | 4 | married / à un homme | **in marriage / en mariage** | «тому парубку что замуж» |
| забавляться | 1 | to amuse oneself / amuser, divertir | **to amuse oneself / s’amuser** | «Веселилися забавлялися» |
| свести | 1 | to lead, to take / conduire ensemble | **to bring together / réunir** | «И с Ваней опять свёл бог» |
| донести | 1 | to carry / porter jusqu’à | **to carry, to bring / apporter** | «Донесите к милу другу» |
| трубить | 1 | to blow / souffler | **to sound a trumpet / sonner, claironner** | «Чу кажется трубят» |
| сводить | 2 | to lead, to take / mener, emmener | **to lead, to avert / mener, détourner** | «С меня очей бывало не сводил» |
| длиться | 1 | to last / prolonger, durer | **to last / durer** | «Как томительно и вяло дни за днями длятся» |
| исходить | 1 | to issue, to come / émaner | **to walk all over / parcourir** | «Исходила младёшенька» |
| деваться | 4 | to disappear, to get / placer | **to get to, to vanish / passer, disparaître** | «Куда Садко девался запропал» |
| согласный | 1 | ready / harmonieux | **in agreement / d’accord** | «Слышишь Я согласна» |
| постоять | 3 | to stand / se dresser | **to wait, to stop / attendre** | «Постойте Как это Да вспомнила» |
| пожаловать | 1 | to grant / octroyer, gratifier | **to come, to grant / venir, octroyer** | «Добро пожаловать мой сын» |
| шапка | 1 | warm. soft / bonnet, chapka | **cap, hat / bonnet, chapka** | «Белые ножки шапкой прикрою» |
| икона | 1 | icon, usually / icône, image | **icon / icône, image** | «Усадил бы иконы я жемчугом» |
| ломаться | 1 | to break, to break / briser | **to clown about / faire le pitre** | «Кувыркайтесь ломайтесь дураки» |
| попасть | 2 | to hit / atteindre, frapper | **to get to, to end up / se retrouver** | «И рад  не рад быть может в омут попаду» |
| осветить | 1 | to light, to light / éclairer | **to light / éclairer** | «Лицо осветят» |
| довериться | 1 | to trust / confier | **to trust / se confier, se fier** | «О милая доверьтесь мне» |
| замок | 5 | castle / serrure | **castle / château** | «В замке дедов ожидая» |
| зайти | 3 | to go / passer quelque | **to go in, to drop in / entrer, passer** | «зайди в собор Преображенья» |
| подходить | 4 | to fit / approcher | **to approach / s’approcher** | «Он подходом подходил да под Казаньгородок» |
| ворот | 1 | collar / col | **gate / portail** | «Глядишь в забытые вороты» |
| внять | 1 | to listen / comprendre | **to hear, to heed / entendre, percevoir** | «И внял я неба содроганье» |
| полоть | 1 | to weed, to weed / désherber | **flight / vol** | «И горний ангелов полет» |
| менять | 2 | to swap, to barter / changer, échanger | **to change, to swap / changer, échanger** | «Меняя всё меняя нас» |
| свести | 1 | to lead, to take / conduire ensemble | **to lead, to avert / mener, détourner** | «Свести очей с неё нет силы» |
| уронить | 2 | to drop, usually / laisser tomber | **to drop, to let fall / laisser tomber** | «Урну с водой уронив об утёс её дева разбила» |
| сякнуть | 1 | to dry out / absorber | **to dry up / tarir** | «Чудо не сякнет вода изливаясь из урны разбитой» |
| ниспадать | 1 | to fall, to fall / tomber | **to fall / tomber** | «Не верь в глубину ниспадая» |
| носиться | 1 | to rush, to rush / se ruer | **to rush, to float / courir, flotter** | «В вечерний тихий час носился предо мной» |
| Шапкато | 1 | warm. soft / bonnet, chapka | **cap, hat / bonnet, chapka** | «Шапкато на нём во целу сажень» |
| погаснуть | 3 | to go out / sortir | **to go out, to fade / s’éteindre** | «Ещё и солнце не погасло» |
| тугой | 2 | tight, taut / dur | **tight, taut / tendu, serré** | «Теребя тугой аркан» |
| зайти | 1 | to go / passer quelque | **to set, to go in / se coucher, entrer** | «Но лишь солнце за рощу зайдёт» |
| выплыть | 1 | to swim out / nager au large | **to float out, emerge / émerger, surgir** | «Выплыл месяц вешний» |
| ронять | 2 | to drop, usually / laisser tomber | **to drop, to let fall / laisser tomber** | «В пруд роняя слёзы» |
| воспевать | 1 | to sing / chanter [les | **to sing, to glorify / chanter, glorifier** | «И я блажен и горд святыню воспевая» |
| рождаться | 1 | to be born / naitre | **to be born / naître** | «Рождался ли сын он рыдал в тишине» |
| задеть | 1 | to touch, to brush / agir sur, touche | **to touch, to brush / toucher, effleurer** | «И арфы шотландской струну бы задел» |
| объять | 3 | to come / entourer, envelopper | **to embrace, to seize / étreindre, saisir** | «Обойми поцелуй» |
| вещать | 3 | to broadcast / prédire, prophétiser | **to prophesy / prédire, prophétiser** | «Она вещает и поёт» |
| член | 1 | limb / membre d’une | **limb / membre** | «Холодит мои члены то страсть то испуг» |
| кутать | 1 | to muffle up / border les coins | **to wrap up / emmitoufler** | «Ты напрасно бережно кутаешь» |
| венчик | 1 | Viennese / couronne, couronne | **corolla, small crown / corolle, couronne** | «На венчиках цветов дрожали как огни» |
| вымытый | 1 | to wash, to wash / laver | **washed / lavé** | «Стёкла вымыты Опять тоска и тишь» |
| редеть | 1 | to thin, to thin / s’éclaircir | **to thin / s’éclaircir** | «Редела ночь любовница Кефала» |
| оглянуться | 1 | to look / glance / regarder | **to look back / se retourner** | «Оглянися я бог бог видений и грёз» |
| хватить | 1 | to snatch and devour / saisir | **to be enough / suffire** | «Придёшь ли Да приду Но не хватило сил» |
| податься | 6 | to move / donner, transmettre | **to move, to yield / bouger, céder** | «Грудью подайся» |
| отдаваться | 1 | to give oneself up / rendre | **to yield, to echo / céder, résonner** | «И томной вдалеке свирелью отдавался» |
| представление | 1 | introduction / présentation | **performance, idea / représentation, idée** | «Бывало после представленья» |
| ладить | 1 | to get on / arranger | **to get on, to repeat / s’entendre, répéter** | «Так и ладят всё одно» |
| браться | 1 | to take something / prendre quelque | **to undertake / entreprendre** | «Я передать не берусь» |
| обводить | 1 | to lead / mener | **to encircle, to scan / entourer, parcourir** | «И обводили ровным взглядом» |
| подходить | 1 | to approach / approcher | **to approach / s’approcher** | «Не подходите к ней с вопросами» |
| донестись | 1 | to get / be worn / porter jusqu’à | **to reach the ear / parvenir** | «По ветру к тебе донеслось» |

### Names, 25 December 2026

The dictionary describes a name and cuts the description, so «Борис» printed "a male given name" and «Марта» printed
"March". A name now prints as itself in the reader's letters (`name-glosses.ts`), in any text. Against the 1,216 names
that English Wiktionary spells out, the rule gives the same spelling for 1,126; most others are a second accepted
spelling (Nadya, Nadia). The names below are written out, because the song or the opera has a usual form.

| Name | EN / FR | Where |
|---|---|---|
| Марта | Martha / Marthe | Iolanta, by its line; elsewhere марта stays "March" |
| Буяна | Buyan (island) / Bouïane (île) | by its line; elsewhere буян stays "brawler" |
| Садко, Садка | Sadko / Sadko | «Садка» printed "fish pond" |
| Лель, Леля | Lel / Lel | printed nothing |
| Иоанна | Joan / Jeanne | The Maid of Orléans |
| милова, краснова | dear, sweet / cher, doux; red, beautiful / rouge, beau | printed surnames; folk forms of милого, красного |
| царёв, царёва | tsar’s / du tsar | printed a surname |
| любы | dear / cher | printed "a diminutive" |
| горючими | bitter, burning / amer, brûlant | printed "fuel, gasoline"; горючими слезами |
| труба | pipe, trumpet / tuyau, trompette | the shepherd's horn |
| Москва, Дунай, Днепр, Дон | Moscow, Danube, Dnieper, Don / Moscou, Danube, Dniepr, Don | printed « Moskova, rivière », "Danube is a river" |

cloud-lane-217 `d8fda682` is merged here. It settles the four stresses named under the third batch.

### Ruled by Dann, 26 December 2026

- An everyday word that means something else in the poems prints both, the everyday meaning first: месяц "month, moon"
  « mois, lune », доля "part, fate" « part, destin », чистый "clean, pure" « propre, pur », образ "shape, image"
  « forme, image », нога "leg, foot" « jambe, pied ».
- Every French row on the draft page, with five changed from what stands above: поцелуй « un baiser », нега
  « volupté, délice », полёт « vol, envol », внять « entendre, écouter », and бабьё « bonnes femmes ».

### The poems of batch 5, and a second reading, 26 December 2026

Batch 5 brings the library to 356 poems. Its 29 new poems were read word by word, first by Claude, then by Fable, who saw the
lines and not the reasons. Each fault was then looked up in every library line. 1,212 sung words changed, and no stress or
IPA changed. No Russian or French speaker has read these. New French here is a draft until Dann rules it.

«как» is the widest change: it opened on "how" in all 360 places, and most of them compare one thing with another.
Left as they were: «то» "(then)", «друг друга» word by word, «станем-ка», and three compounds joined from two halves.

A random 60 of the changed places went to a blind reader (Fable), old and new shuffled: 52 better, 1 the same, and 7 worse. Three of the
seven are «как» in a question or an exclamation, where "how" now comes second. «видно» was one, and it is mended.

The French was then looked up in WikDict and the French Wiktionnaire: 132 pairs are there, and 26 are drafts of choice. The sources are in
`/mnt/project-files/gloss-pass/lane-187/french-drafts-sources_2026-12-26.tsv`.

| Headword | Was | Now | Places | A line |
|---|---|---|---|---|
| как | how / comment | like, how / comme, comment | 360 | Как звон отдалённой свирели |
| милый | dear, sweet / gentil, agréable | dear, sweet / cher, doux | 105 | Комнатка тесная тихая милая |
| дева | maiden, maid, virgin / vierge | maiden, virgin / jeune fille, vierge | 37 | Но я вручить хочу деву невинную |
| чтоб | that...should / afin que, pour que | so that, that / afin que, pour que | 37 | Чтоб я в обители отвык |
| земля | Earth / Terre | earth / terre | 33 | О сырую землю |
| свиданье | appointment / rendez-vous | meeting, tryst / rendez-vous | 23 | Свиданья верного с тобой |
| узнать | to recognize / reconnaître | to learn, recognize / savoir, reconnaître | 22 | Немного пользы вам узнать |
| звучать | to sound right / sonner | to sound, to ring / sonner | 15 | А голос так дивно звучал |
| отдать | to give back / redonner | to give, to give up / donner, rendre | 15 | Не отдала бы сердца я |
| тревога | alarm, alert / anxiété, inquiétude | alarm, anxiety / alarme, inquiétude | 13 | В тревоге мирской суеты |
| проснуться | to awake, to wake up / se lever | to wake up / se réveiller | 13 | С диким смехом вдруг проснулся |
| безумный | crazy, mad, insane / déraisonnable | mad, insane / fou, insensé | 13 | В глазах угас Безумный бред |
| великий | large, big / grand, large | great, large / grand | 11 | Своих царей великих поминают |
| молодец | fine fellow, fine / jeune homme, gars | fine fellow / jeune homme, gars | 11 | Наши молодцы домой |
| роскошный | luxurious / luxueux | lush, luxurious / somptueux, luxueux | 11 | Любви роскошная звезда |
| дочь | daughter / fille, gamine, gosse | daughter / fille | 11 | Дочь бедную оплакивал он долго |
| волнение | choppiness / roulis des vagues | agitation, emotion / émoi, agitation | 10 | Души неопытной волненья |
| гулять | to walk / se promener | to stroll, to revel / se promener, fêter | 10 | Гуляет вольная луна |
| лик | face / face, visage. Note | face, countenance / face, visage | 10 | С коварной усмешкою лики злобныя |
| лихой | evil, hard, sinister / audacieux | evil, dashing / mauvais, fougueux | 10 | Да и лих его не имаючи |
| мирный | peace / pacifique | peaceful / paisible | 9 | И вспомнил я наш мирный дом |
| жар | heat / braise | heat, ardour / chaleur, ardeur | 9 | То жар бессильный и пустой |
| повсюду | everywhere, far / partout | everywhere / partout | 8 | Ты найдёшь меня повсюду |
| бросить | to throw / jeter, lancer | to throw, to abandon / jeter, abandonner | 8 | Люди бросили людям отдали |
| навстречу | in the opposite / dans le sens | towards, to meet / à la rencontre de | 7 | И как они навстречу дню |
| гой | Goy, gentile / goy | hey, hail / holà, ô | 7 | Гой ты Днепр мой Днепр широкий |
| бола | bola / bola | more / plus, davantage | 7 | Я к вам пишу  чего же боле |
| признанье | acknowledgement / reconnaissance | avowal, confession / aveu | 7 | Признанье в страсти пылкой и безумной |
| мимо | past, by / passé | past, by / devant, en passant | 7 | Мимо острова Буяна |
| Грозный | Grozny / Redoutable | stern, terrible / redoutable, terrible | 7 | Мой Димитрий мститель грозный |
| неволя | slavery / esclavage | captivity, bondage / captivité | 7 | Так почуешь в неволе злой |
| скакать | to ride a horse / gambader | to gallop, to leap / galoper, sauter | 7 | Скачет пёстрая сорока |
| чтобы | that...should / afin que, pour que | so that, that / afin que, pour que | 6 | чтобы замуж меня взял |
| жертва | sacrifice / victime | sacrifice, victim / sacrifice, victime | 6 | Он жертва случая и преступленья |
| согреть | to warm up / « chauffer » | to warm / réchauffer | 6 | Согрей у себя на груди |
| виться | to wave, to curl / onduler, boucler | to curl, to circle / onduler, tournoyer | 5 | Вились красуясь меж дерёв |
| пока | for the present / salut | while, for now / tant que, d’ici là | 5 | Тонул пока полдневный зной |
| плескать | to splash / applaudir | to splash / clapoter | 5 | Да в берега плескал поток |
| изменить | to change / changer, altérer | to change, to betray / changer, trahir | 5 | Мне изменил клянусь старик |
| создание | creation / création | creature, creation / créature, création | 5 | Прости небесное созданье что я нарушил твой покой |
| спеть | to sing / mûrir | to sing / chanter | 5 | Старый гусляр песнюдумку споёт |
| обнимать | to hug, to embrace / embrasser, prendre | to embrace, to hug / étreindre, enlacer | 5 | наш грешный мир объемлющий |
| тревожный | alarming, disturbing / inquiet, troublé | anxious, troubled / inquiet, troublé | 5 | Средины тревожная сила |
| сливаться | to flow together / confluer | to merge, to blend / se fondre, s’unir | 4 | Там где сливаяся шумят |
| озарённый | to light up / éclairer | lit up / illuminé | 4 | Озарена его лучом |
| дружный | friendly / amical | together, as one / tous ensemble | 4 | Бежали дружно и легко |
| горючее | fuel, gasoline / carburant | bitter, burning / amer, brûlant | 4 | Одна и грустна на утёсе горючем |
| плясать | to dance, to esp. / danser | to dance / danser | 4 | Песни петь плясать кончим мы |
| навевать | to blow / souffler | to waft, to bring / souffler | 4 | Грёзы любви навевая |
| бранный | abusive, offensive / injurieux | martial, of battle / guerrier | 4 | И бранной славы пир весёлый |
| злоба | bitterness / amertume | malice, spite / méchanceté, rancune | 4 | жертву алчности Бориса жертву злобы Годунова |
| видно | evidently / evidemment | evidently / apparemment | 4 | Ему постыла видно я |
| пролить | to spill / renverser, répandre | to spill, to shed / verser, répandre | 4 | в душу скорбную пролей |
| поникнуть | to droop, to wilt / se faner, flétrir | to droop / s’incliner, pencher | 4 | Поникла и умолкла |
| родить | to give birth / donner le jour | native, dear / natal, cher | 4 | Ещё вчера имел я хлеб и кров родимый |
| душевный | mental, psychic / psychique | of the soul, inner / de l’âme | 4 | Томимая весь день душевною борьбой |
| слить | to pour out / déverser | to merge, to pour / mélanger, verser | 4 | И ничего мы вместе не сольём |
| оторвать | to tear/pull away / déchirer | to tear/pull away / arracher | 3 | Грозой оторванный листок |
| виться | to wave, to curl / se friser | to curl, to circle / onduler, tournoyer | 3 | Дымилась прах вился столбом |
| родимый | to give birth / donner le jour | native, dear / natal, cher | 3 | Пройти в родимую страну |
| метаться | to rush about / jeter, lancer | to toss about / s’agiter | 3 | Металась прыгала она |
| забыться | to doze, to drop off / oublier | to doze, to drop off / s’assoupir | 3 | Тут я забылся Божий свет |
| дружина | bodyguard, retinue / armée d’un prince | troops, retinue / armée d’un prince | 3 | На дружины князя |
| сменить | to change / changer | to change, replace / changer, remplacer | 3 | Сменит не раз младая дева |
| закалённый | to temper / tremper | hardened, tempered / aguerri, trempé | 3 | И закалённому судьбой |
| сорвать | to pick, to pluck / déchirer | to pick, to tear off / cueillir, arracher | 3 | Я сорвала лазоревый |
| бывалый | worldly-wise / expérimenté | former, seasoned / ancien, expérimenté | 3 | Где же ты радость бывалая |
| шпага | rapier / désigne une épée | sword, rapier / épée | 3 | С гитарой и шпагой |
| русский | Russian, related / russe | Russian / russe | 3 | Мы стойкостью русской |
| пронестись | to rush / transporter | to sweep past / passer, filer | 3 | Пронеслася бы слава Новгорода |
| род | generation, birth / famille, clan | kin, clan / famille, clan | 3 | Немало их я выкрал на роду |
| часовой | hour / horaire | sentry / sentinelle | 3 | Анчар как грозный часовой |
| становиться | to stand / être, être debout | to become, to stand / devenir, être debout | 3 | Всё бледней становилась она |
| чаша | bowl / verre, coupe | cup, chalice / coupe, calice | 3 | Чаша утра |
| слабеть | to weaken, to grow / faiblir | to weaken / faiblir | 3 | Память о солнце в сердце слабеет |
| сплести | to weave / tisser | to weave, to plait / tresser | 3 | О сплетём же истомности тел |
| нищий | poor, beggarly / pauvre, misérable | beggar, destitute / mendiant, démuni | 3 | Старушка нищая стоит |
| лозунг | slogan, watchword / slogan | watchword, slogan / mot d’ordre | 3 | Он шепчет пароль свой и лозунг |
| горючий | combustible / combustible | bitter, burning / amer, brûlant | 2 | В неё горючею росой |
| хоровод | khorovod / ronde, danse en rond | round dance / ronde | 2 | Проснулся день и хоровод |
| ласкаться | to caress / se caresser | to cuddle, to nestle / câliner | 2 | Ко мне ласкалась Чешуёй |
| навеять | to blow / souffler | to waft, to bring / souffler | 2 | Стрелы вражьи ты навеял |
| признание | acknowledgement / reconnaissance | avowal, confession / aveu | 2 | С признаньем сладостным в устах |
| пролить | to spill / renverser | to spill, to shed / verser, répandre | 2 | Слезу пролить над ранней урной |
| грозный | severe, harsh, cruel / redoutable | stern, terrible / redoutable, terrible | 2 | Льдины грозные льдины плывут |
| проклятый | to curse, to damn / maudit | accursed, damned / maudit | 2 | С убийцей вместе проклята |
| забыть | to doze, to drop off / oublier | to doze, to drop off / s’assoupir | 2 | О если б сном забыться я могла |
| конченный | to finish, to end / finir, terminer | finished, over / fini, terminé | 2 | Итак всё кончено Судьбой неумолимой |
| светлеть | to lighten / pâlir | brighter / plus clair | 2 | Снега вешнего светлей |
| проклятый | damned, cursed / maudit | accursed, damned / maudit | 2 | Проклятый мир Презренный мир |
| поплестись | to push off / partir | to trudge off / se traîner | 2 | и в дальний путь поплёлся |
| скупой | avaricious / avare, avidement | miserly, meagre / avare | 2 | В пустыне чахлой и скупой |
| долой | down / loin, dehors | away, off / loin, dehors | 2 | Не стряхнуть вас разом с плеч долой |
| гадать | to tell fortunes / dire la bonne | to tell fortunes / prédire l’avenir | 2 | Поджидаючи да гадаючи |
| закрыть | to cover, to hide / fermer | to close, to cover / fermer | 2 | Закрывши глаза без движенья |
| пора | time / temps | at times / parfois | 2 | И он порою сладко блещет |
| невозможно | impossibly / impossiblement | impossible / impossible | 2 | А вечно любить невозможно |
| засыпанный | to fill up / remplir | covered, buried / recouvert, enseveli | 2 | Засыпан я |
| бедняк | poor man, pauper / clochard | poor man, pauper / pauvre | 2 | Бедняк иссохший чуть живой |
| осторожно | carefully / soigneusement | carefully / prudemment | 2 | Это ты осторожно так обнял меня |
| проклятье | damnation / malédiction | curse / malédiction | 2 | Умолкнут стоны и проклятья |
| голубчик | my dear, my / mon cher | my dear / mon cher | 2 | Он спешит голубчик мой |
| видный | evidently / evidemment | visible / visible | 2 | И сколько здесь ни видно нас |
| выход | going out, coming / sortie | way out, exit / sortie, issue | 2 | Так к выходу их силе нужен путь |
| мозг | brain / moelle | brain / cerveau | 2 | Сожжётся мозг и разорвётся грудь |
| разорваться | to break, to tear / briser | to burst, to tear / éclater, se déchirer | 2 | Сожжётся мозг и разорвётся грудь |
| опасный | dangerous, perilous / redoutable | dangerous / dangereux | 2 | Да готовясь в бой опасный |
| отвратить | to avert, to ward / éviter | to avert / détourner | 2 | Удар жестокий отврати |
| сыпаться | to fall, to pour / saupouder, verser | to pour, to fall / tomber, verser | 2 | Сыпались звёзды сверкая |
| гласить | to say, to read / dire | to proclaim, to say / dire | 2 | Бегут и блещут и гласят |
| биться | to fight / combattre | to beat, to fight / battre, se battre | 1 | Как сердце билося живей |
| метать | to rush about / jeter, lancer | to toss about / s’agiter | 1 | Метаться медленней дышать |
| свидание | appointment / rendez-vous | meeting, tryst / rendez-vous | 1 | Сладкий свидания час |
| забыться | to doze, to drop off / oublier | to forget oneself / s’oublier | 1 | Позвал гостей Хочу забыться с ними |
| грозный | Grozny / Redoutable | stern, terrible / redoutable, terrible | 1 | Тяжка десница грозного судии |
| гадать | to tell fortunes / dire la bonne | to guess / supposer | 1 | Не думал не гадал я |
| править | to govern, to rule / gouverner, diriger | to rule, to steer / gouverner, diriger | 1 | Иль к безумью правишь бег |
| молодец | brave man, clever / jeune homme, gars | fine fellow / jeune homme, gars | 1 | Двух молодцев |
| отдать | to give oneself up / redonner | to give oneself up / se livrer | 1 | Ты не смеешь отдаться безумствам любви |
| сливаться | to flow together / déverser | to merge, to blend / se fondre, s’unir | 1 | Я душою сливаюсь с твоею душой |
| жарколечко | heat, ring / braise, anneau | heat, ring / chaleur, anneau | 1 | Жарколечко на руке |
| девакрасота | maiden, beauty / vierge, beauté | maiden, beauty / jeune fille, beauté | 1 | Влюблён я девакрасота |
| пора | time / temps | time, season / temps | 1 | Как поздней осени порою |
| безумномятежной | crazy, rebellious / déraisonnable | mad, rebellious / fou, rebelle | 1 | С тоской глубокой и страстью безумномятежной |
| наступить | to tread, to step on / marcher sur, fouler | to come, to begin / arriver, commencer | 1 | И смерть пришла наступило за гробом свиданье |
| объясниться | to explain oneself / expliquer, clarifier | to declare oneself / se déclarer | 1 | Он робко в любви объяснился |
| прогнать | to drive / pousser devant | to drive away / chasser | 1 | Она прогнала его прочь |
| замолкнуть | to become / fall / se taire | to fall silent / se taire | 1 | Мои стремления замолкнут безответны |
| подавленный | to suppress / réprimer | crushed, downcast / abattu, découragé | 1 | Я сам себе кажусь подавленным страданьем |
| затерянный | to mislay, to lose / égarer | lost / perdu | 1 | Среди безбрежности затерянным созданьем |
| томящийся | to pine / languir | languishing / languissant | 1 | Томящимся в брожении пустом |
| глотка | throat, gullet / pharynx | sip, gulp / gorgée | 1 | А чашу жизни пьём мы по глоткам |
| выпитый | to drink / boire | drained, drunk up / bu | 1 | О том что выпито мы все жалеем боле |
| бить | to fight / battre, frapper | to beat, to fight / battre, se battre | 1 | Но биться пульс не может перестать |
| миг | moment, instant / rapidement | moment, instant / instant, moment | 1 | За мигом миг хватая и губя |
| искушать | to experience / tenter | to tempt / tenter | 1 | Не искушай меня без нужды |
| разочарованный | to disappoint / décevoir | disappointed / déçu | 1 | Разочарованному чужды |
| изменивший | to change / changer, altérer | unfaithful / infidèle | 1 | Раз изменившим сновиденьям |
| барабанщик | drummer / tambour | drummer / joueur de tambour | 1 | Из гроба встаёт барабанщик |
| барабан | drum / cylindre | drum / tambour | 1 | И в тёмных гробах барабан |
| егерь | gamekeeper / chasseur à pied | chasseur, gamekeeper / chasseur à pied | 1 | Встают молодцы егеря |
| усач | A man with a / barbeau | man with a moustache / moustachu | 1 | Встают усачи кирасиры |
| юг | south / youga | south / sud | 1 | И с севера с юга летят |
| адъютант | aide-de-camp / adjudant | aide-de-camp / aide de camp | 1 | И едут за ним адъютанты |
| собирать | to gather / collecter | to gather / rassembler | 1 | Потом он в кружок собирает |
| Франция | France / France, pays | France / France | 1 | И Франция тот их пароль |
| Елена | Yelena / Hélène | Helena / Hélène | 1 | Тот лозунг Святая Елена |
| усопнуть | to die / mourir | deceased / défunt | 1 | Встаёт император усопший |
| точить | to sharpen / verser | to sharpen / aiguiser | 1 | Точит свой кинжал |
| казак | Cossack, cossack / kazak | Cossack / cosaque | 1 | И казак душой |
| скучать | to be bored / s'ennuyer | to be bored, to miss / s’ennuyer | 1 | Стану думать что скучаешь |
| ставить | to put, to place / appliquer | to put, to place / mettre, poser | 1 | Ставь перед собой |
| зеленеть | to become, turn / verdir | to turn green / verdir | 1 | Надо мной чтоб вечно зеленея |
| прерывать | to abort, to cut / interrompre | to interrupt / interrompre | 1 | Мой стон молил не прерывать |
| решётка | lattice / grille | bars, grating / grille | 1 | Сижу за решёткой в темнице сырой |
| махать | to wave, to flap / brandir | to wave, to flap / agiter | 1 | Мой грустный товарищ махая крылом |
| давать | to give / donner | to give, let’s / donner, allez | 1 | И вымолвить хочет Давай улетим |
| синеть | to turn/become blue / bleuir | to turn blue / bleuir | 1 | Туда где синеют морские края |
| светлеть | to lighten / pâlir | to brighten / s’éclaircir | 1 | Светлеет сердце вновь |
| Лила | to pour, to spill / verser | Lila / Lila | 1 | Очам моим младая Лила |
| заснувший | to fall asleep / s'endormir | sleeping / endormi | 1 | Души заснувшей пробудила |
| отводить | to lead away / emmener | to turn away / détourner | 1 | Ты взор с холодностью отводишь |
| чей-то | someone's / à quiconque | someone’s / de quelqu’un | 1 | Чьито души веселя |
| кашка | porridge, gruel / bouillie | clover, porridge / trèfle, bouillie | 1 | За лугами красной кашки |
| смениться | to turn, to change / changer | to exchange / échanger | 1 | И сменившись с ней колечком |
| колечко | ring / diminutif de | little ring / petit anneau | 1 | И сменившись с ней колечком |
| вздрогнуть | to start / commencer | to start, to shudder / tressaillir | 1 | Вздрогнула мать оглянулась тревожно |
| полно | full, complete / plein, parfait | enough, stop / assez, ça suffit | 1 | Полно пугаться мой друг |
| замолчать | to become / fall / se taire | to fall silent / se taire | 1 | Да замолчи же молю |
| глядь | lo and behold! / et voilà | lo and behold / et voilà | 1 | Глядь так и есть В темноте мужика |
| мужик | man / homme, mec, type | peasant, man / moujik, homme | 1 | Глядь так и есть В темноте мужика |
| напиться | to quench thirst / se désaltérer | to drink, get drunk / boire | 1 | Пьян напился |
| взыграть | to start / commencer | to rage, to play / faire rage, jouer | 1 | Взыграла |
| снежок | snowball / neige | snow, snowball / neige | 1 | Я тебя голубчик мой снежком |
| затея | enterprise / entreprise | to start up / entreprendre | 1 | Затею |
| взбейка | to beat up / battre la crème | to fluff up / secouer, tapoter | 1 | Взбейка постель |
| лебёдка | pen / cygne femelle | swan / cygne | 1 | Лебёдка |
| запевать | to set/give the / entonner | to start singing / entonner | 1 | Запевай |
| снег | snowball / neige | snow, snowball / neige | 1 | Да снежок |
| удалой | bold, prow / audacieux | bold, daring / audacieux | 1 | Станемка в кружки да удалой |
| сжатый | to press, to squeeze / moissonner | reaped / moissonné | 1 | Снопики на сжатых полосках |
| пьяница | drunkard, drunk / ivrogne | drunkard / ivrogne | 1 | Горького пьяницу в мраке ночном |
| блестящий | to shine / briller | shining, brilliant / brillant | 1 | Сон не смыкает блестящие очи |
| обвитый | to wind around / enrouler autour | entwined / enlacé | 1 | Стан твой как тучей обвит |
| тюремный | prison / relatif à la prison | prison / de prison | 1 | В вешнюю ночь за тюремной оградой |
| бесценный | priceless / qui n’a pas de | priceless / inestimable | 1 | Рыцарь пришёл за бесценной наградой |
| грохотать | to crash, to roll / s'écraser | to rumble, to roar / gronder | 1 | Грохочет битва блещут брони |
| орудие | tool, instrument / outil | gun, tool / canon, outil | 1 | Орудья жадные ревут |
| биться | to fight / battre, frapper | to beat, to fight / battre, se battre | 1 | Пылает полдень люди бьются |
| драться | to fight, to scuffle / déchirer | to fight / se battre | 1 | Закат бледнее но дерутся |
| брань | scolding / bataille | battle, scolding / bataille, injure | 1 | И пала ночь на поле брани |
| стенание | groaning, moaning / gémissant | groaning, moaning / gémissement | 1 | Стенанья к небу поднялись |
| поссорить | to embroil / brouiller | to set at odds / brouiller | 1 | Жизнь вас поссорила я помирила |
| сложить | to lay together / composer | to lay down, to fold / déposer, plier | 1 | В землю потом свои кости сложите |
| править | to govern, to rule / gouverner, diriger | to hold, to give / tenir, donner | 1 | Пир буду править в полуночный час |
| походный | march, marching / marche | marching / de marche | 1 | С своей походною клюкой |
| поседеть | to become gray / grisonner | to turn grey / grisonner | 1 | Она в угрозах поседела |
| одолеть | to overcome / surmonter | to overcome / vaincre | 1 | Она уж многих одолела |
| хлеб | bread / pain | grain / blé | 1 | Сбирают вместе хлеб с полей |
| голодать | to starve, to go / être affamé | to starve / avoir faim | 1 | В награду вместе голодают |
| поживать | to live / vivre un certain | to live, to get on / vivre | 1 | Как другие поживают |
| сойтись | to meet, to come / se réunir | to gather, to meet / se réunir | 1 | Другие праздновать сошлись |
| смениться | to turn, to change / changer | to turn, to change / changer, échanger | 1 | Вино сменилось им в забаву |
| дрожащий | to shiver / grelotter, trembler | trembling / tremblant | 1 | Рукой дрожащею от злости |
| злость | spite, malice / méchanceté, malice | anger, spite / colère, rage | 1 | Рукой дрожащею от злости |
| скованный | to forge / forger | chained, bound / enchaîné | 1 | Скован друг |
| слиться | to flow together / déverser | to merge, to blend / se fondre, s’unir | 1 | Блаженство всё слилось у них |
| залитый | to flood / inonder | flooded, bathed / inondé | 1 | Всё небо залито огнями |
| заряжать | to load / charger un canon | to load / charger | 1 | Ружьё заряжает джигит |
| награждённый | to reward, to award / récompenser | rewarded / récompensé | 1 | Всегда награждён |
| погубить | to wreck / détruire | to ruin, to destroy / perdre, détruire | 1 | Пускай его смерть и погубит |
| кой | how, which, who / comment | which, what / quel | 1 | По коей нищий я иду |
| заключить | to conclude / conclure | to enclose, to end / enfermer, conclure | 1 | И всю природу заключить |
| обставить | to surround / arranger | to arrange / arranger | 1 | Всё обставил чудно |
| гривна | grivna / torque, collier | coin (10 kopecks) / pièce (10 kopecks) | 1 | Будет гривна со ста |
| отражать | to repel, to ward / réfléchir | to reflect, to repel / réfléchir, repousser | 1 | Образ её отражая |
| кузнечик | bush-cricket / sauterelle | grasshopper / sauterelle | 1 | Крики кузнечиков резвых |
| изволить | to desire, to wish / vouloir, désirer | to deign, to wish / daigner, vouloir | 1 | Где изволил пропадать |
| гонец | courier / coursier, messager | messenger / messager | 1 | Мы молодой весны гонцы |
| опустошённый | to devastate / vider | laid waste / dévasté | 1 | И сад был весь опустошён |
| колючий | thorny, spiny / mordant | thorny, prickly / épineux | 1 | Венок колючий для него |

### «как», «чтоб», and the second senses that did harm, 26 December 2026

A blind reading of 60 of the places above, old and new shuffled, found 52 better, 1 the same, and 7 worse. These rows mend the worse ones as groups: 152 places change. No stress and no IPA changes.

- **«как»** occurs in 360 places. Claude read every one of them in its line. In a question, an exclamation, or a clause that says how, it now prints "how" (109 places). Elsewhere it keeps "like, how". The rule and its exceptions are in `apps/web/src/lib/joining-words.ts`.
- **«чтоб», «чтобы»** print "that" after a verb of wanting, asking, or believing, and "in order to" before an act with nobody named to do it.
- **A second sense that no line uses is gone** (закрыть, кашка, заключить, отражать, становиться, бросить). The lines that do mean it have it as their own.

A second blind reading, of 60 other places, found 58 better, 1 the same, and 1 worse («Я так мила», now "lovely"). The reader was Fable (another Claude model). No Russian speaker has read these. The «безумно», "lovely", and "in order to" rows were made after that reading, from its notes, and have not been read blind.

| Word | Before | Now | Places | Line |
|---|---|---|---|---|
| как | like, how / comme, comment | how / comme, comment | 93 | Как удручён своим венцом |
| чтоб | so that, that / afin que, pour que | that / que | 3 | Чтоб я в обители отвык |
| виться | to curl, to circle / onduler, tournoyer | to wind, to circle / onduler, tournoyer | 7 | Вились красуясь меж дерёв |
| чтоб | so that, that / afin que, pour que | in order to / afin de, pour | 9 | Чтоб жить хоть мысленно опять |
| как | like, how / comme, comment | how / comment | 16 | Не знаю как начать |
| бросить | to throw, to abandon / jeter, abandonner | to abandon, give up / abandonner, laisser | 6 | Люди бросили людям отдали |
| бросить | to throw, to abandon / jeter, abandonner | to throw / jeter, lancer | 2 | Причудливо она играет бросит |
| безумный | mad, insane / fou, insensé | madly / follement | 3 | Безумно я люблю Татьяну |
| милый | dear, sweet / cher, doux | lovely / charmant | 2 | И говорю ей как вы милы |
| виться | to curl, to circle / onduler, tournoyer | to wind, to trail / onduler | 1 | Светлой и длинной вилися за ней вереницей |
| закрыть | to close, to cover / fermer | to close / fermer | 2 | Закрывши глаза без движенья |
| становиться | to become, to stand / devenir, être debout | to become / devenir | 2 | Всё бледней становилась она |
| чтобы | so that, that / afin que, pour que | that / que | 2 | Прося чтобы Бог тебя вечно |
| становиться | to become, to stand / devenir, être debout | to stand / être debout | 1 | Становится он перед нею |
| кашка | clover, porridge / trèfle, bouillie | clover / trèfle | 1 | За лугами красной кашки |
| заключить | to enclose, to end / enfermer, conclure | to enclose / enfermer | 1 | И всю природу заключить |
| отражать | to reflect, to repel / réfléchir, repousser | to reflect / réfléchir | 1 | Образ её отражая |

### Ruled by Dann, 28 December 2026

Dann ruled the 30 French choices on six cards (07:10 to 07:13 UTC). 29 stand as drafted. «гулять» prints « flâner, festoyer », not « se promener, fêter » as the row above says. At 07:14 UTC Dann ruled the dictionary list too, with two changes: «отражать» prints « refléter », and «гадать», where it means "to guess", prints « deviner ». No French on the page waits.

### Hyphenated words, 28 December 2026

Lane 186's table of 64 hyphenated words (`f7669bd9`) joins this lane, in `packages/dictionary/src/curated-compound-glosses.ts`. Dann ruled seven of the French meanings on 28 December (07:23 UTC). Four more follow section 4 of `last-small-wordings_r1_2026-12-26.md`. A meaning in the table outranks the joined meanings of the two halves, which `hyphen-pairs.ts` still gives to every other pair. It changes 81 places. The table on `f7669bd9` has the evidence for each row.

| Word | Before | Now | Places |
|---|---|---|---|
| самдруг | (blank) / (blank) | the two of us / à deux | 1 |
| матьземля | mother, earth / mère, terre | mother earth / terre mère | 1 |
| ласкательнонежные | (blank) / (blank) | caressing and tender / caressant et tendre | 1 |
| прозрачнозолотист | transparent, goldish / transparent, doré | transparent, golden / transparent et doré | 1 |
| ковыльтраве | feathergrass, grass / stipe, herbe | feather grass / stipe plumeuse | 1 |
| волгуматушку | Volga, mother / Volga, mère | Mother Volga / mère Volga | 1 |
| ширьпростор | expanse, open space / vaste étendue | wide open expanse / vaste étendue | 1 |
| спиусни | sleep! / dors ! | sleep, fall asleep! / dors, endors-toi ! | 4 |
| злоюстрадною | (blank) / (blank) | harsh and toilsome / dur et pénible | 1 |
| мостумосточку | (blank) / (blank) | little bridge / petit pont | 1 |
| игорькнязь | Igor, prince / Igor, prince | Prince Igor / prince Igor | 1 |
| мореокиан | (blank) / (blank) | sea and ocean / mer et océan | 1 |
| долядолюшка | (blank) / (blank) | fate, dear fate / destin, cher destin | 1 |
| горекручину | grief, sorrow / peine, chagrin | grief and sorrow / peine et chagrin | 1 |
| царевичамалютку | tsarevich, baby / tsarévitch, bébé | baby tsarevich / petit tsarévitch | 1 |
| князюбоярину | prince, boyar / prince, boyard | prince and boyar / prince et boyard | 1 |
| дымуогне | smoke, fire / fumée, feu | smoke and fire / fumée et feu | 1 |
| милнадёжа | dear/sweet, hope / cher/doux, espoir | dear beloved / cher bien-aimé | 1 |
| чужчуженин | (blank) / (blank) | stranger / étranger, inconnu | 1 |
| приютномирный | (blank) / (blank) | snug and peaceful / doux et paisible | 2 |
| ильменьозеру | (blank) / (blank) | Lake Ilmen / lac Ilmen | 1 |
| песнюдумку | song, thought / chanson, pensée | lyric song / chanson lyrique | 1 |
| угличград | (blank) / (blank) | town of Uglich / ville d’Ouglitch | 1 |
| казаньгородок | Kazan, small city / Kazan, cité | town of Kazan / ville de Kazan | 1 |
| казанкуреку | (blank) / (blank) | Kazanka River / rivière Kazanka | 1 |
| татарето | (blank) / (blank) | Tatar / Tatar | 1 |
| тьматьмущая | (blank) / (blank) | countless multitude / foule innombrable | 1 |
| кровьруда | blood, ore / sang, minerai | blood / sang | 1 |
| печальтрава | sadness, grass / tristesse, herbe | herb of sorrow / herbe de tristesse | 1 |
| сномдремотою | dream/sleep / rêve/sommeil | sleep and drowsiness / sommeil, somnolence | 1 |
| вихрембурею | whirlwind, storm / tourbillon, orage | whirlwind and storm / tourbillon, tempête | 1 |
| гуслярупевуну | (blank) / (blank) | gusli singer / chanteur au gousli | 1 |
| схимникветер | (blank) / (blank) | monk-like wind / vent, tel un moine | 1 |
| случилосьсталось | to happen, to become / arriver | to come to pass / arriver, advenir | 1 |
| любовькалинушка | (blank) / (blank) | love, viburnum / amour, viorne | 1 |
| поосеннему | autumn / d’automne | as in autumn / comme en automne | 3 |
| дымкеневидимке | haze / brume | invisible haze / brume invisible | 1 |
| долгодолго | a long time / longtemps | a long, long time / très longtemps | 1 |
| лазурноглубокие | (blank) / (blank) | deep azure / d’un azur profond | 1 |
| звучномерными | loudly, rhythmic / à voix haute, rythmé | sonorous, measured / sonore et cadencé | 1 |
| утёсавеликана | rock, giant / falaise, géant | giant crag / rocher géant | 1 |
| скукегорести | boredom, sorrow / ennui, chagrin | boredom and sorrow / ennui et chagrin | 1 |
| дубравамать | oakwood, mother / bosquet de chênes | mother oakwood / mère chênaie | 1 |
| степьтрава | steppe, grass / steppe, herbe | steppe grass / herbe de la steppe | 1 |
| зарявечер | dawn, evening / aurore, soir | evening glow / lueur du soir | 1 |
| ночьволшебница | night, female wizard / nuit, magicien | enchantress night / nuit magicienne | 1 |
| огоньдушу | fire, soul / feu, âme | soul of fire / âme de feu | 1 |
| девушказорька | girl, dawn / jeune fille, aurore | maiden dawn / jeune fille aurore | 1 |
| чародеемцарём | sorcerer, tsar / ensorceleur, tsar | sorcerer tsar / tsar enchanteur | 1 |
| ручкумалютку | small hand, baby / petite main, bébé | tiny little hand / toute petite main | 1 |
| полнымполны | full / plein | full to the brim / plein à ras bord | 1 |
| поэтмужчина | poet, man / poète, homme | male poet / homme poète | 1 |
| визгливовульгарное | shrill, vulgar / strident, vulgaire | shrill and vulgar / strident et vulgaire | 1 |
| дунканакороля | (blank) / (blank) | King Duncan / roi Duncan | 1 |
| ейей | to her / à elle | truly, I swear / vraiment, je le jure | 15 |
| малютокдеточек | baby, child / bébé, enfant | little children / petits enfants | 1 |
| жарколечко | heat, ring / chaleur, anneau | fiery ring / anneau de braise | 1 |
| змеютоску | snake, melancholy / serpent, mélancolie | snake of melancholy / serpent, mélancolie | 1 |
| девакрасота | maiden, beauty / jeune fille, beauté | beautiful maiden / belle jeune fille | 1 |
| ангельскипрекрасной | (blank) / (blank) | angelic, beautiful / d’une beauté d’ange | 1 |
| притворнонежна | mock, gentle / prétendu, doux | falsely tender / faussement tendre | 1 |
