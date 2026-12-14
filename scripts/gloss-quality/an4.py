import csv,sys,re,collections,json
sys.argv=[sys.argv[0],'/dev/null']
exec(open('an.py').read().split("cls=collections")[0])
csv.field_size_limit(10**9)
rows=csv.DictReader(open('/tmp/whole-dump.tsv'),delimiter='\t')
NAME_FR=re.compile(r'\b(nom de famille|prénom|fleuve|rivière|ville|village|dieu|déesse|patronyme)\b',re.I)
NAME_EN=re.compile(r'\b(surname|given name|river|city|town|village|god|goddess|patronymic)\b',re.I)
C=collections.defaultdict(lambda:[0,set(),collections.Counter()])
tot=0;lem=0
for r in rows:
  tot+=1
  w,l,en,fr,T=r['word'],r['l'],r['enPage'],r['frPage'],r['frT']
  L=l.lower() if l else w
  def add(k): C[k][0]+=1; C[k][1].add(L); C[k][2][(L,en,fr,T)]+=1
  if fr and translit(fr,w,l) and not (en and translit(en,w,l,False)): add('FR transliteration (machine)' if T else 'FR transliteration (Wiktionnaire)')
  if fr and LETTER.search(fr): add('FR letter name')
  if en and LETTER.search(en): add('EN letter name')
  if fr and LABEL_FR.search(fr): add('FR grammar label')
  if en and LABEL_EN.search(en): add('EN grammar label')
  if fr and NAME_FR.search(fr) and not NAME_EN.search(en or ''): add('FR name sense, EN not')
  if fr and re.search(r'nom de famille|prénom',fr) and not re.search(r'surname|given name|diminutive',en or '',re.I): add('FR is a name, EN common word')
  if en and not fr: add('FR blank, EN printed')
print('forms',tot)
for k,(n,ls,c) in sorted(C.items()):
  print(f'\n## {k}: {n} forms, {len(ls)} lemmas')
  for (L,en,fr,T),m in c.most_common(18): print(f'  {m:4} {L} | {en} | {fr} {T}')
