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
