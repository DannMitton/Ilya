# Lane 186: «все» and «всё» (r1, 2026-12-24)

Base: Shane fd5287b8. Head: cloud-lane-186 (same commit on claude/project-thread-vaj476). Node 22.24.0; the repository pins Node 24.

Tags: **Checked** = measured in this lane. **Not checked** = not measured. The readings are Claude's, from grammar and the sources named below. No Russian speaker has reviewed them.

## The problem (Checked)

Print usually drops the dots of ё, so «все» stands for two words. The library's 327 poems print «все» 85 times and «всё» 116 times. Ilya read every «все» as [fsʲɛ], "everyone": the vowel was wrong as well as the gloss. 45 of the 85 are всё. In «Все та же ль дивная истома» the word is [fsʲo], "still".

## The rule

`apps/web/src/lib/vse-yo.ts`. The plural все is only ever a nominative or inanimate accusative plural (English Wiktionary, «все»; via kaikki.org, CC BY-SA 4.0). «все» reads всё when one of these holds:

1. A fixed phrase of всё follows: ещё, же, равно, нет, так же, та же, это, «, что». Wiktionary, «всё», adverb: "still" («Он всё тот же»), "always, all the time".
2. The next word is a neuter singular it agrees with (всё прошлое).
3. It closes a phrase after на, за, во, or про (на всё готов).
4. Its clause has a singular verb or subject, and nothing plural that все could go with.

One plural in the clause keeps the printed все. So does a clause with no evidence. A word that came from «всѣ» is never touched: before 1918 the plural was spelled всѣ and всё was spelled все.

The word reads as any other restored ё, with the same mark.

## How far to trust it (Checked)

- **The library:** I labelled each of the 85 by hand first. The rule restores 43 and changes no line labelled все. Two more are corrected in the library text (below).
- **Text it was not tuned on:** Russian Wiktionary's example sentences that print ё somewhere (kaikki.org, 7,263 sentences, dots removed). Of 5,682 printed «всё», it restores 4,178 (74%) and leaves the rest as printed. Of 2,068 printed «все», it changes 200. I read an earlier run's 206 of these: most are всё printed without its dots, and about 15 to 20 were true plurals (just under 1%). Example: «вот эти все, что юлят во все стороны». I fixed some of those patterns afterwards, so this set is no longer fully unseen.
- It misses more often than it errs: a miss leaves today's print.

## Settled by a printed source

| Line | Source |
|---|---|
| «Сгубила все неравная борьба» (Плещеев) | The library's own copy of the 1858 edition is in the old spelling and prints все, not всѣ. So it is всё. The same holds for lines in 419e40dd3c, cb6998d772, d821a19eea, and 43ce5bb096. |
| «Там, в стороне, где скрыли всё цветы» (Эллис) | LiederNet, TextId 18427, prints всё. In the Italian original (Guerrini, TextId 18426) many flowers have grown beside the grave. |
| «С правежами беда, всё с побоями» (Островский) | LiederNet, TextId 12325, prints всё. |

The last two cannot be reached by a safe rule, so I corrected `textModern` in `tools/poems/library.json` and recorded the source in each entry. `textEdition` keeps the original print. The poem file's hash is now cc053188.

## Unsettled, left as printed

- «Зрелые зёрна все размётывал!» (А. К. Толстой, 6454ee115e): "all the ripe grains" or "kept scattering". LiederNet, TextId 15847, prints «все», but prints no dots elsewhere in the line, so it settles nothing.
- «Сравненья все перебирая» (Герман, 32249e717e): "all the comparisons" or "always". The plural noun keeps все.
- Gloss only: «И все хочу тогда обнять» and «всё с побоями» print "everything". The first may mean "keep wanting", and the second means "always". The IPA is right either way.

- «Все-то девицы расплакалися» (494e86cbc0) is все, and prints [fʲsʲɛ] with no stress and no gloss, because «Все-то» is not in the dictionary. Not changed: it is a separate fault.

## Also changed

- **The card's ё switch.** The switch did not appear on a ё Ilya had restored, so nothing on screen could turn всё back to все, though LEARN promises it. It now appears for всё, моём, нём, and чём. Not for ещё, where еще is no word.
- **Marks singers have already saved.** A saved switch said only "switched". A singer who had already corrected все to всё would have been flipped back to все. New marks store the letter chosen, and an old mark on such a word keeps всё. No migration is needed.
- **Rhyme.** A line-final всё is not turned back to все by a rhyme on мне.
- Two ceilings rise in `scripts/ratchets.json`: `pipeline.ts` 875 to 879, `InspectorPanel.svelte` 2387 to 2388.

## The French glosses (RULED by Dann, 2026-12-24 20:19 UTC, as built: « toujours », and « pourtant » for «всё же»)

- всё the adverb: EN "still", FR « toujours ».
- «всё же»: EN "still", FR « pourtant ».

## Every reading that moved (Checked)

32,549 words compared. 45 went from все to всё, and 16 printed «всё» changed gloss only. Nothing else moved.

### From все to всё

| Poem | Line | IPA now | Gloss now |
|---|---|---|---|
| 36f13ef599 | Спит все тем же мёртвым сном. | ˈfʲsʲo | still / toujours |
| 36f13ef599 | Все объято мёртвым сном. | ˈfʲsʲo | everything / tout |
| 419e40dd3c | Про юную пальму все снится ему, | ˈfʲsʲo | still / toujours |
| c1964bc3bd | Все закружилось с быстротой; | ˈfʲsʲo | everything / tout |
| cb6998d772 | И снится ей все, что в пустыне далекой, | ˈfʲsʲo | still / toujours |
| d235f6570b | Все так же ль там сияют розы | ˈfʲsʲo | still / toujours |
| d235f6570b | Все та же ль дивная истома, | ˈfʲsʲo | still / toujours |
| d235f6570b | Все так же ль дорог гость случайный? | ˈfʲsʲo | still / toujours |
| 1d04179eea | Это горе все не горе. | ˈfʲsʲo | still / toujours |
| 419cc03424 | Нет, все не то! Начну сначала! | ˈfʲsʲo | everything / tout |
| 419cc03424 | Ему признаюсь я! Смелей! Он все узнает! | ˈfʲsʲo | everything / tout |
| 419cc03424 | Быть может, это все пустое, | ˈfʲsʲo | everything / tout |
| d821a19eea | Стариков, попов — позабудешь все! | ˈfʲsʲo | everything / tout |
| 157f06debb | С правежами беда, всё с побоями. | ˈfʲsʲo | everything / tout |
| 4df4aae954 | Кругом все крепко спит, | ˈfʲsʲo | everything / tout |
| 4df4aae954 | Все мирно, тихо спит. | ˈfʲsʲo | everything / tout |
| 4df4aae954 | Кругом все мирно, тихо спит. | ˈfʲsʲo | everything / tout |
| b50289f2fb | Все благо; бдения и сна | ˈfʲsʲo | everything / tout |
| cd162ef7cf | Все прошлое я вновь переживаю, | ˈfʲsʲo | everything / tout |
| cd162ef7cf | Погибло все: и честь моя, и слава. | ˈfʲsʲo | everything / tout |
| cd162ef7cf | Все поймешь ты, | ˈfʲsʲo | everything / tout |
| cd162ef7cf | Все ты мне простишь. | ˈfʲsʲo | everything / tout |
| d1998fe4b5 | Уж полночь близится, а Германа все нет, все нет... | ˈfʲsʲo | still / toujours |
| d1998fe4b5 | Уж полночь близится, а Германа все нет, все нет... | ˈfʲsʲo | still / toujours |
| d1998fe4b5 | Все, что я в мире любила, | ˈfʲsʲo | everything / tout |
| f89215ab76 | Все дремлет вокруг, | ˈfʲsʲo | everything / tout |
| f89215ab76 | Все манит к свиданью. | ˈfʲsʲo | everything / tout |
| 32249e717e | И все хочу тогда обнять, | ˈfʲsʲo | everything / tout |
| d8376688d5 | На все, на все для вас готов я! | nɑ ˈfʲsʲo | everything / tout |
| d8376688d5 | На все, на все для вас готов я! | nɑ ˈfʲsʲo | everything / tout |
| a3a34ac4bb | Все пролетело… далече… мимо… | ˈfʲsʲo | everything / tout |
| f673c86df5 | Все равно любимая отцветет черемухой. | ˈfʲsʲo | everything / tout |
| e10e5bdb03 | Ты молодая, а я все прожил. | ˈfʲsʲo | everything / tout |
| 543f4075a5 | Все укатилось под вихрем бойким | ˈfʲsʲo | everything / tout |
| e5ad61764d | И все еще больна ты мною… | ˈfʲsʲo | still / toujours |
| 7f571e4227 | Сгубила все неравная борьба — | ˈfʲsʲo | everything / tout |
| 43ce5bb096 | Чудный гость подходил все к постели моей; | ˈfʲsʲo | still / toujours |
| 6730487bc5 | Внимало все тогда | ˈfʲsʲo | everything / tout |
| de6aca3259 | Она все тут с клюкой своей, | ˈfʲsʲo | still / toujours |
| de6aca3259 | Она все в жизни потеряла! | ˈfʲsʲo | everything / tout |
| 2724bcc395 | Все же лечу я к вам памятью жадною, | ˈfʲsʲo ʒɨ | still / pourtant |
| 9a42516b57 | Все отнял у меня казнящий Бог: | ˈfʲsʲo | everything / tout |
| 13527f2e92 | Все это песня соловья | ˈfʲsʲo | everything / tout |
| 4bf14b62f7 | Мне все б хотелось почивать. | ˈfʲsʲop | still / toujours |
| c644e26152 | Там, в стороне, где скрыли всё цветы, | ˈfʲsʲo | everything / tout |

### Printed «всё», gloss only

| Poem | Line | IPA now | Gloss now |
|---|---|---|---|
| c1964bc3bd | Всё лучше перед кем-нибудь | ˈfʲsʲo | still / toujours |
| c1964bc3bd | Всё тот же был зубчатый лес. | ˈfʲsʲo | still / toujours |
| c1964bc3bd | Не распускал, всё ждал лучей | ˈfʲsʲo | still / toujours |
| 21fcad8421 | Всё тебя нет! | ˈfʲsʲo | still / toujours |
| 2b5b69c536 | Всё думает он думу, | ˈfʲsʲo | still / toujours |
| fc92eca074 | Что всё я твой: сюда, сюда! | ˈfʲsʲo | still / toujours |
| 08850c59d7 | Вечерний алый свет сливается всё боле; | ˈfʲsʲo | still / toujours |
| 89551fc855 | О, не грусти, ты всё мне дорога, | ˈfʲsʲo | still / toujours |
| a563c6db13 | Всё бледней становилась она, | ˈfʲsʲo | still / toujours |
| 69cc8ee2d1 | Всё плачу я. | ˈfʲsʲo | still / toujours |
| aa8f4e3f0e | На нее б я всё глядел, | ˈfʲsʲo | still / toujours |
| 359aac693d | Мне всё чудится: будто скамейка стоит, | ˈfʲsʲo | still / toujours |
| 71e565b977 | Всё та же ночь и мрак унылый, | ˈfʲsʲo | still / toujours |
| c71febb7ff | Дума всё та же, одна, роковая, — | ˈfʲsʲo | still / toujours |
| c77f0faedf | Всё жарче рдея и горя! | ˈfʲsʲo | still / toujours |
| ddd3f34a83 | И всё выше помчусь серебристым путем | ˈfʲsʲo | still / toujours |

### The 39 «все» that stay, beside «Все-то»

| Poem | Line |
|---|---|
| 0127a63ffe | Ну-те ж все разом |
| 307359f1d3 | И удалились все прочь, |
| c1964bc3bd | Три дня все поиски по нем |
| c1964bc3bd | И все природы голоса |
| 358424d49b | Меня ребенком все зовут! |
| 358424d49b | Меня ребенком все зовут! |
| 4df4aae954 | Не бойся, все давно заснули. |
| cd162ef7cf | Да мысль, что все винят меня! |
| f1ea0cad95 | Все дела вершил. |
| 1fa79e19f0 | Любви все возрасты покорны, |
| 1fa79e19f0 | Любви все возрасты покорны, |
| 7351c66f05 | А родные все, на нас глядючи, |
| 7351c66f05 | Дерева-то все, с тихой ласкою, |
| cd6ea3ec30 | И все дни протекали, бывало, |
| 168f591269 | Все луга и болота, |
| 168f591269 | Все луга и болота, |
| 168f591269 | А и все сенные покосы. |
| 494e86cbc0 | В роще девицы все врозь разбрелись, |
| cc3641fa35 | Все бессмертные - |
| 0a506bc0cd | Я б все товары ваши новгородские, |
| 32249e717e | Сравненья все перебирая, |
| c70fe11b02 | Ох, то-то все вы, девки молодые, |
| 41ce30c63c | Оставьте нас! Уйдите все! |
| 4cbfafb723 | Рука предать огню все радости мои!.. |
| 3674545528 | И все счастливые мечты |
| 6454ee115e | Зрелые зёрна все размётывал! |
| 89551fc855 | Любовь их все, как солнце, озарила, |
| 89551fc855 | И звёздный блеск, и все красы вселенной, |
| 89551fc855 | В одну любовь мы все сольёмся вскоре, |
| 48d644c99a | Тебя так любят все! Один твой тихий вид |
| 361f290ba0 | И потянулись все по просеке лесной, |
| 8c11277286 | А годы проходят — все лучшие годы! |
| e07e423df5 | Все лица весело глядят. |
| c5d4ad1986 | И нам ответят все народы: |
| ece9fd1db0 | И все твои печальные созданья |
| de6aca3259 | При счастье все дружатся с нами; |
| c861f5a33b | Все тебе не рады! |
| 4bf14b62f7 | Мы все сойдем под вечны своды — |
| 81a18124e9 | Все наши встречи, разговоры, |

## Tests (Checked)

- New: `vse-yo.test.ts` (37 tests, real dictionary) and `e2e/vse-yo.test.ts` (the page, the switch, and back, in Chromium).
- Web 7,975 passed, 6 skipped, and `analyze.test.ts` 25 passed, run apart. Phonology 830, dictionary 299, blurb 201, score-parser 1,015 with 5 skipped, integration 232. No baseline moved. Type check: 0 errors, 3 warnings. Ratchets OK.
- The web and integration suites ran on the final code. The other packages did not change.
- Playwright: core-loop, french-gloss-sigil, and poem-library, 44 passed, before one last line in the word card and one gloss rule (хотелось).

## Not checked

- The desk's check on the iMac, and Node 24.
- The rest of the Playwright suite, and every phone spec.
- Whether each printed «всё» in the library is right.
- всем, всех, and the other pairs (слезы/слёзы, звезды/звёзды, небо/нёбо).

## Follow-up: a word and its particle (96d3d08c, 629bcda4)

These two commits sit on a merge of `cloud-lane-193` (91aa26b9, 36f4e2da), which gives hyphenated words their stress. They are on
`claude/project-thread-vaj476` only. `cloud-lane-186` stays at 8e1c9d85, so the desk can verify it alone.

**Checked, 327 poems, before and after (`moved-hyphens-and-to_2026-12-24.tsv` in the project files):**

- «Все-то» and the other words with -то, -ка, -де, or -от print their host's meaning, in English and French. «татаре-то» stays
  blank, because the dictionary has no «татаре».
- -же, -ли, -ль, and -б after a hyphen printed stressed, as words of their own, in 5 library places («та-же», «Отворят-ли»). The
  hyphen left on the host counted as punctuation. They now read as «та же» and «отворят ли» do.
- «то» standing apart printed as the particle: no stress, [ʌ], "(then)". 34 places now read [ˈto], "that". Two stay the particle:
  «Во раздолье то, душа просится» and «Её то скорби полный взор». The second is unsettled: it may be the first half of «то … то».

**Beyond the library, by typed examples:** «дай-ка» printed "dyke", «его-же» "which", «я-то» "to take", «мы-то» "customs duty". The
particle now wins for the hosts listed in `hyphen-compound.ts` and before -ка for imperatives. «шей-ка», «лей-ка», and «чай-ка» stay
nouns, because a score divides them so. «ли» and «же» that now split off a listed host move the place of the words after them,
so a mark a singer saved later on such a line could land on the wrong word. No library poem has such a word.

**Then the pairs («Мать-земля», «Баю-баю», «Ей-ей»):** 64 pairs in 94 places have a meaning, each read in its line, with its source or
its two halves (`table-lane-186-pair-glosses_r1_2026-12-24.md`). The French is a draft for Dann. «Лёли-лёли» and «ку-гу» stay blank,
because no source supports a meaning. A word said twice («тихо-тихо») takes the word's own meaning. No IPA moved.

**Left:** 22 hyphenated words («Приютно-мирный») have no stress, and the first «то» of «то … то» prints "that", not "now".

**Tests:** web 8,031 passed and 6 skipped, with 2 INSIGHTS baseline failures explained (one fixture holds «то»), retaken, and passing;
type check 0 errors; Playwright core-loop, french-gloss-sigil, poem-library, and vse-yo, 45 passed. `voice/engine/analyze.test.ts` and
the rest of Playwright were not rerun. The desk has not checked these commits. After the pairs: web 8,039 passed and 6 skipped, dictionary 300 passed, type check 0 errors; no browser test was run for them.
