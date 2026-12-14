import csv,sys,re,unicodedata,collections,json
VOC=set(json.load(open('/home/user/work/frvocab.json')))
rows=list(csv.DictReader(open(sys.argv[1]),delimiter='\t'))
FR={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'io','ж':'j','з':'z','и':'i','й':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'ou','ф':'f','х':'kh','ц':'ts','ч':'tch','ш':'ch','щ':'chtch','ъ':'','ы':'y','ь':'','э':'e','ю':'iou','я':'ia'}
EN={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya'}
def tr(w,m): return ''.join(m.get(c,c) for c in w.lower())
def norm(s): s=unicodedata.normalize('NFD',s.lower()); return re.sub(r'[^a-z]','',''.join(c for c in s if not unicodedata.combining(c)))
def lev(a,b):
  p=list(range(len(b)+1))
  for i,ca in enumerate(a,1):
    c=[i]
    for j,cb in enumerate(b,1): c.append(min(p[j]+1,c[j-1]+1,p[j-1]+(ca!=cb)))
    p=c
  return p[-1]
def translit(gloss,word,lemma,fr=True):
  g=re.split(r'[,;(]',gloss)[0].strip()
  if not g or ' ' in g: return False
  if fr and g.lower() in VOC: return False
  n=norm(g)
  if len(n)<3: return False
  for w in {word,lemma}:
    if not w: continue
    for m in (FR,EN):
      t=norm(tr(w,m))
      if t and lev(n,t)/max(len(n),len(t))<=0.34: return True
  return False
LETTER=re.compile(r'\blett(er|re)\b|cyrilli',re.I)
LABEL_FR=re.compile(r'\b(génitif|datif|accusatif|nominatif|instrumental|locatif|prépositionnel|pluriel de|singulier de|forme (de|courte|alternative)|participe|ancienne orthographe|variante)\b',re.I)
LABEL_EN=re.compile(r'\b(alternative|form of|genitive|dative|accusative|nominative|instrumental|prepositional|plural of|participle|pre-reform|Used in|The Cyrillic|letter)\b',re.I)
cls=collections.defaultdict(lambda:[0,collections.Counter()])
occ=0
for r in rows:
  if r['poem']=='dann': continue
  occ+=1
  w,l,en,fr=r['word'],r['l'] or r['lemma'],r['enPage'],r['frPage']
  def add(k): cls[k][0]+=1; cls[k][1][(w,en,fr)]+=1
  if fr and translit(fr,w,l): add('FR transliteration')
  if en and translit(en,w,l,False): add('EN transliteration')
  if fr and LETTER.search(fr): add('FR letter name')
  if en and LETTER.search(en): add('EN letter name')
  if fr and LABEL_FR.search(fr): add('FR grammar label')
  if en and LABEL_EN.search(en): add('EN grammar label')
  if en and not fr: add('FR blank, EN printed')
  if fr and not en: add('EN blank, FR printed')
  if not en and not fr: add('both blank')
print('occurrences',occ, 'distinct words', len({r['word'] for r in rows if r['poem']!='dann'}))
for k,(n,c) in sorted(cls.items()):
  print(f'\n## {k}: {n} occurrences, {len(c)} distinct')
  for (w,en,fr),m in c.most_common(int(sys.argv[2]) if len(sys.argv)>2 else 25): print(f'  {m:4} {w} | {en} | {fr}')
