import score as S,json,glob,os,sys
from score import *
names={os.path.basename(f)[:-11] for f in glob.glob(T+'*.truth.json')}
def tr(n):
    d=json.load(open(T+n+'.truth.json'));ns=[x for x in d['verses'][0]['notes'] if x['type']=='note'];t=[(x.get('midi',0),norm(x.get('syllableText') or '')) for x in ns];o=[];c=''
    for x in ns:
        if x.get('syllableText'):
            c+=norm(x['syllableText'])
            if x.get('syllableType')!='start':o.append(c);c=''
    return t,[w for w in o+[c] if w]
TR={n:tr(n) for n in names};tot={}
vs=sys.argv[1:]
for f in sorted(glob.glob('scan/xml/*.json')):
    id=os.path.basename(f)[:-5]
    if not all(os.path.exists(f'scan/out/{v}/{id}.json') for v in vs): continue
    x=json.load(open(f))['got'][0]['xml'];h=notes(x)
    def fit(n):
        a=align(TR[n][0],h);return sum(TR[n][0][i][0]==h[j][1] for i,j in a.items())/max(len(TR[n][0]),len(h),1)
    n=max(TR,key=fit);t,tw=TR[n]
    if fit(n)<.7: print(id,'no truth',n,round(fit(n),2));continue
    al=align(t,h);row=[]
    for v in vs:
        p=json.load(open(f'scan/out/{v}/{id}.json'))['p'] or {'words':[]};by={s['note']:norm(s['text']) for w in p['words'] for s in w['syllables']}
        syl=[(k,s) for k,(m,s) in enumerate(t) if s];pw=[norm(''.join(s['text'] for s in w['syllables'])) for w in p['words']]
        r=[len(syl),lcs([s for _,s in syl],[by[k] for k in sorted(by)]),sum(1 for k,s in syl if k in al and by.get(h[al[k]][0])==s),len(tw),lcs(tw,pw)];row.append(r);tot[v]=[a+b for a,b in zip(tot.get(v,[0]*5),r)]
    print(id,n,round(fit(n),2),row)
print('syllables, read right, on right note, words, words right',tot)
