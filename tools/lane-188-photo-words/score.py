"""Score word reads against the truth. python3 score.py variant [variant...]"""
import json,re,sys,os,glob
T=os.environ['TRUTH'].rstrip('/')+'/'
def stem(id):
    n=int(id)
    p=2 if n==6464 else 3 if n==6465 else n-6463
    if p==2: return 'p02'
    if p==3: return 'f1-001'
    if 7<=p<=21: return f'f1-{p-5:03d}'
    if p in(22,23,24,25): return {22:'f1-017',23:'f1-020',24:'f1-018',25:'f1-019'}[p]
    if 26<=p<=45: return f'f2-{p-22:03d}'
    return None
norm=lambda s:re.sub(r'[^а-яѣѳіѵ]','',s.lower().replace('ё','е'))
P={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
    m=re.match(r'([A-G])([b#n]*)(\d)',s);return 12*(int(m[3])+1)+P[m[1]]+{'':0,'b':-1,'#':1,'n':0}[m[2]]
T6858=open(T+'IMG_6858.truth.txt').read().strip()
def truth(id):
    if id in('6858','9858'):
        o=[]
        for t in T6858.split('|'):
            a,b=t.split(' ',1);o.append((midi(a),norm(b)))
        return o
    s=stem(id)
    if not s: return None
    d=json.load(open(T+s+'.truth.json'))
    return [(n.get('midi',0),norm(n.get('syllableText','') or '')) for n in d['verses'][0]['notes'] if n['type']=='note']
def notes(xml):
    a=xml.find('<part ');p=xml[a:xml.find('</part>',a)];o=[]
    for i,n in enumerate(re.findall(r'<note(?=[\s>])[^>]*>.*?</note>',p,re.S)):
        if '<rest' in n: continue
        g=lambda t,d='0':(re.search(f'<{t}>(.*?)</{t}>',n) or [0,d])[1]
        o.append((i,12*(int(g('octave'))+1)+P[g('step')]+int(float(g('alter')))))
    return o
def align(t,h):
    """truth i -> homr j by pitch; mismatch costs less than two gaps"""
    n,m=len(t),len(h);D=[[0]*(m+1) for _ in range(n+1)]
    for i in range(n+1):D[i][0]=i
    for j in range(m+1):D[0][j]=j
    c=lambda a,b:0 if a==b else .8 if abs(a-b)<=1 else 1.2 if abs(a-b)<=4 else 1.7
    for i in range(1,n+1):
        for j in range(1,m+1): D[i][j]=min(D[i-1][j-1]+c(t[i-1][0],h[j-1][1]),D[i-1][j]+1,D[i][j-1]+1)
    i,j=n,m;o={}
    while i and j:
        if D[i][j]==D[i-1][j-1]+c(t[i-1][0],h[j-1][1]): o[i-1]=j-1;i-=1;j-=1
        elif D[i][j]==D[i-1][j]+1:i-=1
        else:j-=1
    return o
def lev(a,b):
    r=list(range(len(b)+1))
    for i,x in enumerate(a):
        q=[i+1]
        for j,y in enumerate(b): q.append(min(q[j]+1,r[j+1]+1,r[j]+(x!=y)))
        r=q
    return r[-1]
def lcs(a,b):
    r=[0]*(len(b)+1)
    for x in a:
        q=[0]
        for j,y in enumerate(b): q.append(r[j]+1 if x==y else max(q[j],r[j+1]))
        r=q
    return r[-1]
def twords(id):
    if id in('6858','9858'): return None
    d=json.load(open(T+stem(id)+'.truth.json'));o=[];cur='';open_=False
    for n in d['verses'][0]['notes']:
        if n['type']!='note' or not n.get('syllableText'): continue
        ty=n.get('syllableType')
        cur+=norm(n['syllableText'])
        if ty not in('start','middle','begin'): o.append(cur);cur=''
    if cur:o.append(cur)
    return [w for w in o if w]
def score(v,id):
    t=truth(id)
    if t is None: return None
    rec=json.load(open(f'xml/{id}.json'))['got']
    if not rec: return None
    h=notes(rec[0]['xml']);r=json.load(open(f'out/{v}/{id}.json'))['p']
    by={}
    for w in (r or {'words':[]})['words']:
        for s in w['syllables']: by[s['note']]=norm(s['text'])
    al=align(t,h)
    syl=[(k,s) for k,(m,s) in enumerate(t) if s]
    seat=sum(1 for k,s in syl if k in al and by.get(h[al[k]][0])==s)
    order=lcs([s for _,s in syl],[by[k] for k in sorted(by)])
    tw=twords(id) or [];pw=[norm(''.join(s['text'] for s in w['syllables'])) for w in (r or {'words':[]})['words']]
    a=''.join(s for _,s in syl);b=''.join(by[k] for k in sorted(by))
    return dict(words=len(tw),wright=lcs(tw,pw) if tw else 0,syl=len(syl),read=order,seat=seat,wrote=len(by),lets=len(a),err=min(lev(a,b),len(a)),found=len(al),notes=len(t),pitch=sum(1 for i,j in al.items() if t[i][0]==h[j][1]))
if __name__=='__main__':
    vs=[a for a in sys.argv[1:] if not a.startswith('-')]
    ids=sorted(set.intersection(*[{os.path.basename(f)[:-5] for f in glob.glob(f'out/{v}/*.json')} for v in vs]))
    ids=[i for i in ids if truth(i) and score(vs[0],i)]
    tot={v:{} for v in vs}
    for i in ids:
        row=[i]
        for v in vs:
            s=score(v,i)
            if i!='9858':
                for k,x in s.items(): tot[v][k]=tot[v].get(k,0)+x
            row.append(f"{s['read']:3}/{s['syl']:<3} seat {s['seat']:3} err {s['err']:3}/{s['lets']:<3}")
        if '-q' not in sys.argv: print(*row,' | '.join(['']),f"pitch {s['pitch']}/{s['notes']}",sep=' | ')
    for v in vs:
        x=tot[v]
        if x: print(f"{v:10} pages {len([i for i in ids if i!='9858'])} syllables {x['syl']} read right {x['read']} ({100*x['read']/x['syl']:.1f}%) whole words {x['wright']}/{x['words']} ({100*x['wright']/x['words']:.1f}%) on right note {x['seat']} ({100*x['seat']/x['syl']:.1f}%) letter error {100*x['err']/x['lets']:.1f}%  notes pitch right {x['pitch']}/{x['notes']}")
