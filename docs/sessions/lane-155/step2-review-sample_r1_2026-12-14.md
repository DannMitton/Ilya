# Step 2: the bilingual review, a sample for Dann (r1, 2026-12-14)

Lane 155. Data: cloud-lane-155 aba4c5ed (dictionary d2d58582), read through the app's own path. Every line below is quoted from the poem library. "Now" is what the page prints today. The proposals are my drafts.

**What step 2 would cover:** the 255 repertoire forms where the French took a different word that shares the spelling; lane 149's 437-row disagreement list; and a sense check of the repertoire's 3,359 headwords in both languages. Fixes would go into `CURATED_GLOSSES` (hand-written, both languages, no Ⓣ).

## The sample: 25 words

| Line (poet, poem) | Word | EN now | FR now | EN proposed | FR proposed | Wrong in |
|---|---|---|---|---|---|---|
| Это горе все не горе. (Бельский) | горе | mountain | peine, chagrin | grief, sorrow | chagrin, malheur | EN |
| Выйдет в поле травка (Кольцов) | поле | floor | champ | field | champ | EN |
| Но с жизнью жаль расстаться мне. (Лермонтов) | жаль | to sting | tant pis | it’s a pity | c’est dommage | both |
| Дайте вина! (Кольцов) | вина | wine | culpabilité, faute | wine | vin | FR |
| Она, как червь, во мне жила (Лермонтов) | жила | to live | veine | to live | vivre | FR |
| Образ желанный, дорогой! (Чайковский) | дорогой | road | cher, coûteux | dear | cher | EN |
| Ласка нежная моя. (Бельский) | ласка | caress, endearment | belette | caress, endearment | caresse, tendresse | FR |
| Кто на тебе со славой пал? (Ширков) | пал | to fall | incendie, feu | to fall | tomber | FR |
| Пейте до дна! (Кольцов) | дна | floor, bed | matrice | bottom | fond | both |
| То трепетал, то снова гас (Лермонтов) | гас | to go out | brimeur, brute | to go out, to fade | s’éteindre | FR |
| Близ ложа моего печальная свеча (Пушкин) | ложа | bed, couch | loge | bed, couch | lit, couche | FR |
| И божья благодать сошла (Лермонтов) | божья | God’s, divine | maladie | God’s, divine | de Dieu, divin | FR |
| Моих зениц коснулся он. (Пушкин) | зениц | pupil | élève | pupil (of the eye) | prunelle | FR |
| На заре алой (Пушкин) | алой | crimson, scarlet | aloès | crimson, scarlet | vermeil, écarlate | FR |
| Бежал, и наконец, устав (Лермонтов) | устав | to get tired | code de loi | to get tired | se fatiguer | FR |
| Как друга глас, они смягчают муки (Ширков) | муки | flour, fine meal | farine | torment, anguish | tourment, souffrance | both |
| И умер бедный раб у ног (Пушкин) | раб | female slave | esclave, serf | slave | esclave | EN |
| Но не хватило сил (Жирарден) | хватило | to snatch and devour | saisir | to suffice | suffire | both |
| Поникла и умолкла! (Даргомыжский) | умолкла | to fall/become | tomber/devenir | to fall silent | se taire | both |
| Нам вестью лес о ней шумит отрадной (Толстой) | вестью | news, piece of | faire-part | news, tidings | nouvelle | both |
| Мимо острова Буяна (Бельский) | мимо | past, by | passé | past, by | devant, le long de | FR |
| Месяц задумчивый, звёзды далекие (Голенищев-Кутузов) | месяц | month | mois | moon, month | lune, mois | both |
| Скачет пёстрая сорока (Пушкин) | сорока | forty | pie | magpie | pie | EN |
| Белую ручку в окошко продень! (Римский-Корсаков) | окошко | window | guichet | little window | petite fenêtre | FR |
| Струился пар. (Лермонтов) | пар | pair, couple | vapeur d’eau | steam, mist | vapeur, brume | EN |

Of 25: English wrong in 13, French wrong in 19. I chose these words to show the kinds of error; they are not a random sample, so they say nothing about rates (the random sample is in the report: FR 4% wrong, EN 2%).

## Causes
- **Same spelling, different word** (вина, жила, пал, ложа, сорока, пар): Ilya prints one reading for every occurrence. Where the singer's stress tells the two apart (сорока́ "forty", соро́ка "magpie"; му́ки "torments", муки́ "flour"), Ilya could choose by stress. That is a mechanic. Where stress does not tell them apart (вина "wine" or "guilt"; горе "grief" or "on the mountain"), something has to decide, and that is a ruling.
- **The poetic sense is not first** (месяц "moon", горе "grief").
- **Truncation and labels** (умолкла "to fall/become", вестью "news, piece of").

## The ruling owed (one question)
When one spelling is two common words and stress cannot tell them apart (вина, горе, дорогой), what should the page print?
