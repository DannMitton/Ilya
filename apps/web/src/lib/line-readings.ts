/**
 * WORDS READ FROM THEIR LINE (lane 217, 2026-12-25; Dann: rarity never excuses a wrong reading).
 *
 * Some spellings are two readings, and only the line tells which: «полет» is полёт, "flight", in «И горний ангелов полет» and
 * по́лет, "he weeds", in a garden; «таю» is та́ю, "I melt", in «Как я таю, как изнываю» and таю́, "I hide", in «Мцыри». Other words
 * have one meaning and two accepted stresses, and the poet's metre or rhyme chose one: «в волнах» is в волна́х where it rhymes with
 * прах. The dictionary keeps one default, and the default stays. This table lists the PHRASES where the other reading is right.
 *
 * WHAT A ROW IS. A phrase as the print has it, with the settled word carrying its stress (та́ю) or its ё (полёт); then what settles
 * it; then, where the word is another word than the default, whose meaning to take: a lemma, or a key of `LINE_MEANINGS`. The phrase
 * matches wherever those words stand together in one line of any text. Case, punctuation, and ё against е do not count.
 *
 * HOW LONG A PHRASE. Where grammar settles the word («Не грусти́», «по утра́м»), the phrase is as short as the grammar allows, so it
 * answers in poems the library doesn't have. Where only metre or rhyme settles it, the phrase is long enough to be that poem's own line.
 *
 * WHAT OUTRANKS IT. The singer's own stress mark, the singer's ⟨ё⟩, and an accent in the print itself. A ё put back here is marked
 * restored, as any other is, so the ⟨ё⟩ on the letter row switches it back.
 *
 * WHAT DOES NOT GO IN. A word with one right stress belongs in `exact-words-corrected.ts`; a rule about neighbours that needs no list
 * belongs in `context-reading.ts`, or, where it only puts back a ё (слезы, звезды, щеки), in `plural-yo.ts`, which runs first. An ordinary inversion at the start of a line (Или, Между) is not a fault, and neither is a stress the
 * preposition takes from its noun (по́ морю).
 *
 * FOUND by scanning all 327 poems of the library: a word whose stress falls on a weak place of a line whose metre is otherwise
 * regular, each one then read in its stanza. `line-readings.test.ts` pins every row and the library lines behind it.
 * A row can only write ё where the print may leave it out; every ё in a phrase is therefore a word to restore.
 * LEFT UNSETTLED, so the default stands: На холмах Грузии (холма́х, хо́лмах); тупоумные москали; не видали беды; на злату казну;
 * вы резвитесь; упрямы вы; Сменит не раз; Так мы далеки; Нам люди вменят; И жемчугов ряд; Легки крылышки;
 * скорбью сердце полно.
 */
import { countModernVowelLetters } from '@ilya/dictionary';
import type { ContextReadingWord, HomographLookup } from './context-reading';

type Evidence = 'grammar' | 'metre' | 'rhyme';
export type LineReading = readonly [phrase: string, settledBy: Evidence, meaning?: string];

/**
 * Meanings a row can name where the dictionary has none for the reading, or has another word's: seven names (марта is its "of March", буян its brawler, кура its hen, лета its "of
 * summer", маша its "waving", один its "one", грязной its "dirty"), and seven words whose sense in these lines the dictionary lacks or
 * opens elsewhere. The French is RULED by Dann 2026-12-26.
 */
export const LINE_MEANINGS: Record<string, { en: string; fr: string; lemma?: string; pos: string }> = {
	Кура: { en: 'Kura (river)', fr: 'Koura (fleuve)', pos: 'name' },
	Лета: { en: 'Lethe', fr: 'Léthé', pos: 'name' },
	Марта: { en: 'Martha', fr: 'Marthe', pos: 'name' },
	Буян: { en: 'Buyan (island)', fr: 'Bouïane (île)', pos: 'name' },
	Маша: { en: 'Masha', fr: 'Macha', pos: 'name' },
	Один: { en: 'Odin', fr: 'Odin', pos: 'name' },
	Грязной: { en: 'Gryaznoy', fr: 'Griaznoï', pos: 'name' },
	года: { en: 'years', fr: 'années', lemma: 'год', pos: 'noun' },
	довольно: { en: 'enough, stop', fr: 'assez, ça suffit', lemma: 'полно', pos: 'intj' },
	туман: { en: 'vapours, mist', fr: 'vapeurs, brume', lemma: 'пар', pos: 'noun' },
	навес: { en: 'canopy', fr: 'voûte, dais', lemma: 'полог', pos: 'noun' },
	лапы: { en: 'hind legs', fr: 'pattes de derrière', lemma: 'дыбы', pos: 'noun' },
	женщины: { en: 'womenfolk', fr: 'bonnes femmes', lemma: 'бабьё', pos: 'noun' }, // a scornful collective; the dictionary has only бабий, "womanish"
	достоин: { en: 'to be worth, to deserve', fr: 'valoir, mériter', lemma: 'стоить', pos: 'verb' },
	// Same stress as the default; only the meaning is the line's own. French ruled by Dann, 2026-12-28.
	Лила: { en: 'Lila', fr: 'Lila', pos: 'name' },
	зреть: { en: 'to ripen', fr: 'mûrir', lemma: 'спеть', pos: 'verb' },
	зерно: { en: 'grain', fr: 'blé', lemma: 'хлеб', pos: 'noun' },
	пировать: { en: 'to hold, to give', fr: 'tenir, donner', lemma: 'править', pos: 'verb' },
	забвение: { en: 'to forget oneself', fr: 's’oublier', lemma: 'забыться', pos: 'verb' },
	догадка: { en: 'to guess', fr: 'deviner', lemma: 'гадать', pos: 'verb' },
	зримо: { en: 'visible', fr: 'visible', lemma: 'видный', pos: 'adj' },
	мгновенье: { en: 'moment, instant', fr: 'instant, moment', lemma: 'миг', pos: 'noun' },
	оставить: { en: 'to abandon, give up', fr: 'abandonner, laisser', lemma: 'бросить', pos: 'verb' },
	встать: { en: 'to take up position', fr: 'prendre position', lemma: 'становиться', pos: 'verb' },
	прелестный: { en: 'lovely', fr: 'charmant', lemma: 'милый', pos: 'adj' },
	тянуться: { en: 'to wind, to trail', fr: 'onduler', lemma: 'виться', pos: 'verb' },
	время: { en: 'time, season', fr: 'temps', lemma: 'пора', pos: 'noun' },
	// Decided by Claude, whom Dann asked to judge the French (2026-12-29): the meaning is the line's own, and the dictionary opens on another.
	коса: { en: 'to come undone', fr: 'se défaire', lemma: 'распуститься', pos: 'verb' },
	прошлое: { en: 'to relive', fr: 'revivre', lemma: 'переживать', pos: 'verb' },
	локон: { en: 'tight', fr: 'serré', lemma: 'крутой', pos: 'adj' },
	мясо: { en: 'raw', fr: 'cru', lemma: 'сырой', pos: 'adj' },
	хижина: { en: 'hut, home', fr: 'chaumière, hutte', lemma: 'куща', pos: 'noun' },
	желание: { en: 'wish, inclination', fr: 'envie, désir', lemma: 'охота', pos: 'noun' },
	добыча: { en: 'hunt', fr: 'chasse', lemma: 'охота', pos: 'noun' },
	духота: { en: 'to be sultry', fr: 'être étouffant', lemma: 'парить', pos: 'verb' },
	заросль: { en: 'thicket', fr: 'fourré, bois épais', lemma: 'чаща', pos: 'noun' },
	облака: { en: 'bank, row', fr: 'banc, rangée', lemma: 'гряда', pos: 'noun' },
	цветы: { en: 'to pick', fr: 'cueillir', lemma: 'рвать', pos: 'verb' },
	канава: { en: 'ditch', fr: 'fossé', lemma: 'ров', pos: 'noun' },
	твёрдость: { en: 'firmness, strength', fr: 'fermeté, force', lemma: 'крепость', pos: 'noun' },
	покой: { en: 'calm, tranquil', fr: 'tranquille, paisible', lemma: 'покойный', pos: 'adj' },
	гребень: { en: 'to comb', fr: 'peigner', lemma: 'чесать', pos: 'verb' },
	смысл: { en: 'to mean, to signify', fr: 'signifier', lemma: 'значить', pos: 'verb' },
	набожность: { en: 'devout woman', fr: 'dévote', lemma: 'богомолка', pos: 'noun' },
	могила: { en: 'slab', fr: 'dalle', lemma: 'плита', pos: 'noun' },
	вуаль: { en: 'to cover, to veil', fr: 'couvrir, voiler', lemma: 'покрывать', pos: 'verb' }, // English ruled by Dann, 2026-12-30; the noun покрывало keeps "bedspread" elsewhere
	усыпать: { en: 'to strew, to bestrew', fr: 'parsemer, joncher', lemma: 'усыпать', pos: 'verb' }, // the dictionary's own two, whole
};

export const LINE_READINGS: readonly LineReading[] = [
	// ── Grammar settles these in any text ──
	['не грусти́', 'grammar', 'грустить'],
	['по утра́м', 'grammar'],
	['без у́стали', 'grammar', 'усталь'],
	['в Крыму́', 'grammar'],
	['воле суде́б', 'grammar'],
	['поиски по нём', 'grammar'],
	['благо́м пылу', 'grammar', 'благой'],
	['любви не сто́ю', 'grammar', 'достоин'],
	['не сто́ит труда', 'grammar', 'достоин'],
	['по́лно пугаться', 'grammar', 'довольно'],
	['хле́б с полей', 'grammar', 'зерно'],
	['пир буду пра́вить', 'grammar', 'пировать'],
	['поздней осени поро́ю', 'grammar', 'время'],
	['забы́ться с ними', 'grammar', 'забвение'],
	['не думал не гада́л', 'grammar', 'догадка'],
	['сколько здесь ни ви́дно', 'grammar', 'зримо'],
	['всё больше ви́дно', 'grammar', 'зримо'],
	['за ми́гом', 'grammar', 'мгновенье'],
	['люди бро́сили', 'grammar', 'оставить'],
	['бро́сьте же борьбу', 'grammar', 'оставить'],
	['бро́сь ходить', 'grammar', 'оставить'],
	['бро́сь за счастием', 'grammar', 'оставить'],
	['бро́сил дом', 'grammar', 'оставить'],
	['я так мила́', 'grammar', 'прелестный'],
	['как вы ми́лы', 'grammar', 'прелестный'],
	['стано́вится он перед', 'grammar', 'встать'],
	['вили́ся за ней вереницей', 'grammar', 'тянуться'],
	['станет спе́ть', 'grammar', 'зреть'], // the ear of rye, not a singer
	['младая Ли́ла', 'grammar', 'Лила'],

	// The stress is the default's; the line settles only the meaning.
	['распусти́лась коса', 'grammar', 'коса'],
	['прошлое я вновь пережива́ю', 'grammar', 'прошлое'],
	['кру́че локон', 'grammar', 'локон'],
	['сыру́ю кость', 'grammar', 'мясо'],
	['родная ку́ща', 'grammar', 'хижина'],
	['нет охо́ты', 'grammar', 'желание'],
	['с охо́ты', 'grammar', 'добыча'],
	['не па́рил зной', 'grammar', 'духота'],
	['в ча́ще', 'grammar', 'заросль'],
	['в тёмной ча́ще', 'grammar', 'заросль'],
	['облаков летучая гряда́', 'grammar', 'облака'],
	['рву́ я цветы', 'grammar', 'цветы'],
	['во рву́', 'grammar', 'канава'],
	['разума кре́пость', 'grammar', 'твёрдость'],
	['старость поко́йную', 'grammar', 'покой'],
	['че́шет гриву', 'grammar', 'гребень'],
	['покрыва́ла черты', 'grammar', 'вуаль'],
	['чешу́ волосыньки', 'grammar', 'гребень'],
	['плач мой зна́чит', 'grammar', 'смысл'],
	['надзором богомо́лки', 'grammar', 'набожность'],
	['могильных пли́т', 'grammar', 'могила'],
	['меж пли́т', 'grammar', 'могила'],
	// ── Pushkin ──
	['ангелов полёт', 'metre'], // Пророк, iambic tetrameter; "flight", where по́лет is "he weeds"
	['мудрыя змеи́', 'grammar'],
	['грудь рассёк', 'grammar'], // no rhyme on е here; «Мцыри» rhymes рассек with человек and keeps it
	['обходя моря́ и зе́мли', 'rhyme'], // земли, внемли
	['жги сердца́ людей', 'metre'],
	['в забытые воро́ты', 'rhyme', 'ворота'], // Няне: воро́ты, забо́ты; the gate, where во́роты are collars
	['младенчестве моём', 'grammar'],
	['ног я признаю́сь', 'metre', 'признаваться'],
	['не по ле́там', 'rhyme', 'года'], // Признание: ле́там, приме́там
	['наши ле́та', 'rhyme', 'года'], // Прощание: ле́та, поэ́та
	['младые ле́та', 'rhyme', 'года'], // Адели: ле́та, све́та
	['но по́лно час настал', 'metre', 'довольно'],
	['событий по́лно', 'metre'],
	['вы ми́лы', 'rhyme'], // Ты и вы: ми́лы, си́лы
	['в странствии в волна́х', 'rhyme'], // волна́х, прах
	['белой над волна́ми', 'rhyme'], // волна́ми, берега́ми
	['шумящими волна́ми', 'rhyme'], // волна́ми, скала́ми
	['заветными скала́ми', 'rhyme'],
	['стро́йны тополы', 'metre'],
	['водой поу́тру шла', 'metre'],
	['замени́т душе моей', 'metre'],
	['плечо преклонён', 'metre', 'преклонить'],
	['принёс и ослабел и лёг', 'rhyme'], // Анчар: лёг, ног
	['сушу́ на солнце', 'metre', 'сушить'],

	// ── Tchaikovsky, «Евгений Онегин» and «Пиковая дама» ──
	['медленная Ле́та', 'rhyme', 'Лета'], // Ле́та, поэ́та
	['домашним кру́гом', 'metre', 'круг'],
	['разлюблю тотча́с', 'metre'],
	['мечтам и го́дам', 'metre'],
	['не оцени́т тоски', 'metre'],
	['к блаженству маня́т', 'metre'],
	['руки́ белоснежной', 'grammar'],
	['сказки для бабья́', 'rhyme', 'женщины'], // бабья́, друзья́
	['когда счастли́во', 'rhyme'], // счастли́во, шаловли́ва
	['тысячам дево́чкам', 'metre'],
	['луга древа́', 'metre'],
	['дразнит и мани́т', 'metre'],

	// ── Lermontov, «Мцыри» (iambic tetrameter) ──
	['Арагвы и Куры́', 'metre', 'Кура'],
	['Арагва и Кура́', 'metre', 'Кура'],
	['тучах прячутся скалы́', 'metre'],
	['к груди́ другой', 'grammar'],
	['скважине стены́', 'grammar'],
	['важностью лица́', 'grammar'],
	['блеск ружья́', 'grammar'],
	['волны́ касалися', 'grammar'],
	['встал на дыбы́', 'grammar', 'лапы'],
	['мне знако́м', 'grammar', 'знакомый'],
	['в сомненье погружён', 'rhyme'], // погружён, сон
	['ко́локола звон', 'grammar'],
	['стрекозы́ живая трель', 'grammar'],
	['тихо сквозь пары́', 'grammar', 'туман'],
	['хрусталь волны́', 'grammar'],
	['больного при́зрел и в стена́х', 'metre'],
	['в сумрачных стена́х', 'metre'],
	['люди во́льны как орлы', 'metre'],
	['внизу глубо́ко подо мной', 'metre'],
	['тут не раздался́', 'rhyme'], // раздался́, голоса́
	['на пли́ту я как мог', 'metre'],
	['прах вился́ столбом', 'metre'],
	['под свежим по́логом', 'grammar', 'навес'],
	['узнал его тотча́с', 'metre'],
	['по ко́рням шепчущих', 'metre'],
	['заоблачном краю́', 'grammar'],
	['чащи выскочил и лёг', 'rhyme'], // лёг, песок

	// ── Lermontov, other poems ──
	['блаженстве безгрешных духо́в', 'rhyme', 'дух'], // Ангел: духо́в, садо́в
	['ты о друго́м', 'rhyme', 'другой'], // Любовь мертвеца: друго́м, огнём
	['святыней сло́ва', 'rhyme'], // сло́ва, друго́го
	['по́лны свежей мглой', 'metre'],
	['тюрьмы высо́ко', 'rhyme'], // Узник: высо́ко, далёко
	['задумался глубо́ко', 'rhyme'], // Утёс: глубо́ко, одино́ко

	// ── Glinka and Shirkov, «Руслан и Людмила», «Иван Сусанин» ──
	['го́да половина', 'grammar', 'год'],
	['меч окровавле́нный', 'rhyme'], // окровавле́нный, надме́нной
	['злато и жемчу́г', 'rhyme'], // жемчу́г, подру́г
	['тяжёлая кати́тся', 'rhyme'], // кати́тся, роди́тся
	['любовь волше́бствами', 'metre'],
	['зову духо́в', 'metre', 'дух'],
	['промчалась громова́я', 'metre'],
	['меня изгна́ла за тобой', 'metre'],
	['на златых струна́х', 'metre'],
	['ме́ста не дам', 'grammar'],
	['в те́ни сладостных', 'metre'],
	['тосковать мне де́вице', 'metre'],

	// ── Borodin and Stasov, «Князь Игорь» ──
	['окуну в реку́', 'metre'],
	['солнце солнце кра́сно', 'metre'],
	['кра́сно солнце', 'metre'],
	['недруга спасу́', 'grammar', 'спасти'],
	['лишь звёзды неба очи', 'metre'],

	// ── Musorgsky, Rimsky-Korsakov, and their librettists ──
	['жених назва́нный', 'metre'],
	['слишком ску́чны', 'metre'],
	['в туманной да́ли зорька', 'metre', 'даль'],
	['себе в волна́х', 'rhyme'], // волна́х, паруса́х
	['гости зе́мли объезжали', 'metre'],
	['неприметна невидна́', 'rhyme'], // невидна́, страна́
	['де́вицу в живых', 'metre'],
	['отплачу тебе добро́м', 'rhyme', 'добро'], // добро́м, пото́м
	['чуть де́вица по сердцу', 'metre'],
	['юною деви́чьей красотою', 'metre'],
	['Григория Грязно́го', 'grammar', 'Грязной'],
	['большой реки́', 'grammar'],
	['скатна же́мчуга', 'grammar'],
	['чужих в чужих земля́х', 'metre'],
	['есть облачко высо́ко', 'metre'],
	['чужие зе́мли', 'grammar'],
	['росящемся лесу́', 'grammar'],
	['де́виц мне милее', 'metre'],
	['за синие моря́', 'metre'],
	['играл и зво́нки песни', 'metre', 'звонкий'],
	['стрелы о́стры', 'metre'],
	['их О́дин бог', 'metre', 'Один'], // the Norse god, not оди́н, "one"
	['его тотча́с и в руки', 'metre'],
	['сне́га вешнего', 'grammar'],
	['след ноги́', 'grammar'],

	// ── Songs and romances ──
	['усы́пят наше бедное кладбище', 'metre', 'усыпать'], // «Завещание», iambic: autumn leaves strew the graveyard, where усыпя́т is "lull to sleep"
	['я та́ю как изнываю', 'metre', 'таять'], // «Почудились мне будто голоса»; таю́, "I hide", stays in «Мцыри» and in two other poems
	['борону и со́ху', 'metre'], // Кольцов, «Песня пахаря»: every line ends on an unstressed syllable
	['его вспо́ит вскормит', 'metre'],
	['накормлю досы́та', 'metre'],
	['зёрна насыпаю', 'metre'],
	['поцелуй горяче́й', 'rhyme', 'горячий'], // горяче́й ("more hotly"), поскоре́й
	['красну де́вицу', 'metre'],
	['солнца кра́снова', 'metre', 'красный'], // красного, as said and sung
	['я́сна сокола', 'grammar', 'ясный'],
	['ах о́бнял он', 'metre'],
	['как поу́тру заря', 'metre'],
	['к твоей груди́ младой', 'grammar'],
	['девичьей груди́ прелестной', 'grammar'],
	['пускай она мне измени́т', 'metre'],
	['Скажи мне Ма́рта', 'grammar', 'Марта'],
	['Скажи Ма́рта', 'grammar', 'Марта'],
	['Ма́рта и Бертран', 'grammar', 'Марта'],
	['острова Буя́на', 'grammar', 'Буян'],
	['Ма́ша проходила', 'grammar', 'Маша'],
	['Ма́ша Ма́ша', 'grammar', 'Маша'],
	['люби́м ли', 'grammar', 'любить'],
	['взгляд косы́ кольцо', 'grammar'],
	['лентой первито́е', 'rhyme'], // первито́е, голубо́е
	['он идёт поёт', 'grammar'],
	['он руку берёт', 'rhyme'], // берёт, поёт
	['неба вода́ми любуются', 'metre'],
	['к лазурным вода́м', 'metre'],
	['сло́ва страшного', 'grammar'],
	['сводом мо́ста', 'rhyme'], // мо́ста, про́сто
	['деньги прокути́т', 'rhyme'], // прокути́т, говори́т
	['пахари таща́т', 'rhyme'], // таща́т, спеша́т
	['дали глубо́ко', 'rhyme'], // глубо́ко, далёко
	['были бли́зки сердцу', 'metre'],
	['мои я́сны унылы', 'metre'],
	['разговор живы́й', 'metre', 'живой'],
	['деревья гру́стны', 'metre'],
	['пламень развился́', 'metre'],
	['де́вица не ходит', 'metre'],
	['де́вица в кручине', 'metre'],
	['слышит ли де́вица', 'metre'],
	['благовония слы́шны', 'rhyme'], // слы́шны, пы́шны
	['обильны и пы́шны', 'rhyme'],
	['светло и глубо́ко', 'rhyme'], // глубо́ко, издалёка
	['темно и глубо́ко', 'rhyme'],
	['но ве́щей правдою', 'metre', 'вещий'],
	['бока впился́', 'metre'],
	['ключ мёртвой воды́', 'grammar'],
	['коли́ другая', 'metre', 'коли'],
	['если звёзды меркнут', 'grammar'],
	['злые стёкла', 'grammar'],
	['лезли в кле́ти', 'rhyme'], // кле́ти, де́ти
	['златые зёрна', 'grammar'],
	['вили гнёзда', 'grammar'],
	['не вешать ружья́', 'grammar'],
	['по́лно не вешать', 'grammar', 'довольно'],
	['по́лно горе', 'grammar', 'довольно'],
	['вся в седина́х', 'metre'],
	['тяжёлой доро́гой', 'metre', 'дорога'],
	['спасительной доро́гой', 'rhyme', 'дорога'], // доро́гой, стро́гой
	['не простирал руки́', 'grammar'],
	['во всех страна́х', 'rhyme'], // страна́х, города́х
	['разлюбил меня мило́й', 'rhyme'], // мило́й, весно́й
	['загадочней полно́чи', 'rhyme', 'полночь'], // полно́чи, о́чи
	['чем сердце по́лно', 'metre'],
	['сердце по́лно вдохновенья', 'metre'],
	['небо по́лно красоты', 'metre'],
	['вели́ко ль', 'metre'],
	['по роще рассыпа́лся', 'metre', 'рассыпаться'],
	['птичек хо́ры', 'metre', 'хор'],
	['родит беды́', 'rhyme'], // беды́, звезды́
	['золотого я кольца́', 'grammar'],
	['ми́ла друга', 'grammar', 'милый'],
	['до́бры люди', 'metre'],
	['очерк лица́', 'grammar'],
	['милого лица́', 'grammar'],
	['вы ле́та мощь', 'grammar', 'лето'],
	['о звёзды маргариток', 'grammar'],
	['были звёзды очей', 'grammar'],
	['все дружа́тся', 'metre'],
	['заалело в таинственной да́ли', 'rhyme', 'даль'], // да́ли, печа́ли
	['алели щёки', 'grammar'],
	['рдея и горя́', 'rhyme', 'гореть'], // горя́, заря́
	['голос горя́', 'rhyme', 'гореть'],
	['исторглось из груди́', 'metre'],
	['прилив жемчугу́', 'rhyme'], // жемчугу́, могу́
	['жаркие слёзы', 'grammar'],
	['без радости слёзы', 'metre'],
	['далёко на крыльях', 'metre'],
	['це́лую ночь', 'grammar', 'целый'],
	['праведных ду́ши', 'grammar'],
	['всё мне дорога́', 'rhyme', 'дорогой'], // дорога́, берега́
	['миров воззва́ла из ночи́', 'rhyme'], // ночи́, лучи́
	['любовью раздробле́нной', 'rhyme'], // раздробле́нной, вселе́нной: the rhyme keeps its е
	['волны́ плеснувшей', 'grammar'],
	['я благой не сто́ю', 'metre', 'достоин'],
	['мою реку́', 'rhyme'], // реку́, тоску́
	['лице моём', 'grammar'],
	['песнях дев и жён', 'rhyme'], // жён, сон
];

const ACUTE = '\u0301';
const fold = (w: string) => w.normalize('NFC').toLowerCase().replaceAll(ACUTE, '').replace(/ё/g, 'е');

interface Target {
	at: number;
	/** The syllable the mark is on, or that of the ё. */
	stress: number;
	/** The spelling with its ё, where the row puts one back. */
	yo: string | null;
}
interface Row {
	words: string[];
	targets: Target[];
	meaning?: string;
}

/** A ё in a row is a target only where the word has no acute and the row means it: every ё a row writes is one the print may leave out. */
function parse([phrase, , meaning]: LineReading): Row {
	const marked = phrase.normalize('NFC').split(' ');
	const targets = marked.flatMap((w, at): Target[] => {
		const plain = w.replaceAll(ACUTE, '');
		const accent = w.indexOf(ACUTE);
		if (accent > 0) return [{ at, stress: countModernVowelLetters(w.slice(0, accent)) - 1, yo: null }];
		const yo = plain.indexOf('ё');
		return yo < 0 ? [] : [{ at, stress: countModernVowelLetters(plain.slice(0, yo + 1)) - 1, yo: plain.toLowerCase() }];
	});
	return { words: marked.map(fold), targets, meaning };
}

/** The rows by their first word, so a line asks only for the phrases that could start at each of its words. */
const ROWS = new Map<string, Row[]>();
for (const row of LINE_READINGS.map(parse)) ROWS.set(row.words[0], [...(ROWS.get(row.words[0]) ?? []), row]);

function* matches(line: readonly { cleanWord: string }[]): Generator<{ row: Row; target: Target; i: number }> {
	const words = line.map((w) => fold(w.cleanWord));
	for (let start = 0; start < words.length; start++) {
		for (const row of ROWS.get(words[start]) ?? []) {
			if (!row.words.every((w, k) => words[start + k] === w)) continue;
			for (const target of row.targets) yield { row, target, i: start + target.at };
		}
	}
}

interface LineWord {
	cyrillic: string;
	cleanWord: string;
	stressSource: string;
	pos?: string;
	punctuation?: string;
	printedAccent?: boolean;
	lineYo?: boolean;
	preReformSource?: string | null;
}

/** `cyrillic` with the ё of `yo` put in, letter by letter; the case and the punctuation stay. */
function dotted(cyrillic: string, yo: string): string {
	let k = 0;
	return [...cyrillic].map((c) => {
		if (!/\p{L}/u.test(c)) return c;
		const want = yo[k++];
		return want !== 'ё' ? c : c === 'е' ? 'ё' : c === 'Е' ? 'Ё' : c;
	}).join('');
}

/** Before the singer's marks: puts back each ё its line asks for. `rebuild` reads the ё spelling and marks it restored. */
export function restoreLineYo<W extends LineWord>(lines: W[][], rebuild: (spelling: string, was: W) => W): void {
	for (const line of lines) {
		const wanted = new Map<number, string>();
		for (const { target, i } of matches(line)) if (target.yo) wanted.set(i, target.yo);
		for (const [i, yo] of wanted) {
			const was = line[i];
			if (/ё/i.test(was.cleanWord) || was.printedAccent || was.preReformSource) continue;
			line[i] = { ...rebuild(dotted(was.cyrillic, yo), was), lineYo: true };
		}
	}
}

type Entry = NonNullable<NonNullable<ReturnType<HomographLookup>>['allEntries']>[number];

/** The meaning a row's word takes: its own where the stress alone moves, else the named lemma's, else the reading the dictionary has there. */
function meaningOf(word: ContextReadingWord, stress: number, meaning: string | undefined, lookup: HomographLookup): Entry | null {
	const own = LINE_MEANINGS[meaning ?? ''];
	if (own) return { g: { en: own.en, fr: own.fr }, p: own.pos, l: own.lemma ?? meaning };
	const here = (lookup(word.cleanWord)?.allEntries ?? []).filter((e) => (e.s ?? e.stress) === stress);
	if (!meaning) return here.some((e) => (e.l ?? e.lemma) === word.lemma) ? null : here[0] ?? null;
	const there = lookup(meaning);
	const named = (e: Entry) => (e.l ?? e.lemma) === meaning;
	return here.find(named) ?? there?.allEntries?.find(named) ?? there?.allEntries?.[0] ?? (there as Entry | null);
}

/** After the singer's marks: sets each stress its line asks for, with its meaning. Returns the words it settled, which no other rule then moves. */
export function applyLineReadings(line: ContextReadingWord[], lookup: HomographLookup): Set<number> {
	const settled = new Set<number>();
	for (const { row, target, i } of matches(line)) {
		const word = line[i];
		if (target.yo || word.printedAccent || !['dictionary', 'supplement'].includes(word.stressSource) || settled.has(i)) continue;
		settled.add(i);
		const reading = meaningOf(word, target.stress, row.meaning, lookup);
		word.stress = target.stress;
		word.originalStress = target.stress;
		word.originalStressSource = word.stressSource;
		if (!reading) continue;
		word.gloss = reading.g ?? reading.gloss;
		const own = LINE_MEANINGS[row.meaning ?? ''];
		if (own) word.lineGloss = { en: own.en, fr: own.fr };
		word.pos = reading.p ?? reading.pos ?? word.pos;
		word.lemma = reading.l ?? reading.lemma ?? word.lemma;
	}
	return settled;
}
