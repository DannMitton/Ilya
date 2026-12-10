import subprocess,json,os,collections
O='docs/sessions/n204-baseline_b2869772/capture/family1-melody';N='docs/sessions/n204-baseline_acddaa6e/capture/family1-melody'
J='apps/web/src/lib/melody/strophic-byte-baseline.json'
g=lambda *a:subprocess.run(['git',*a],capture_output=True,text=True).stdout
diff=[];same=0
for f in sorted(os.listdir(N)):
    if not f.endswith('.svg'): continue
    if os.path.exists(f'{O}/{f}'):
        if open(f'{O}/{f}','rb').read()!=open(f'{N}/{f}','rb').read(): diff.append(f)
        else: same+=1
new=[f for f in os.listdir(N) if f.endswith('.svg') and not os.path.exists(f'{O}/{f}')]
print('svg differ',len(diff),'same',same,'new',len(new)); print('new:',new)
commits=g('log','--reverse','--format=%h','b2869772..HEAD','--',J).split()
moved=collections.defaultdict(list)
prev=json.loads(g('show','b2869772:'+J))
for c in commits:
    cur=json.loads(g('show',f'{c}:{J}'))
    for k in set(prev)|set(cur):
        if prev.get(k)!=cur.get(k): moved[k].append(c)
    prev=cur
un=[];by=collections.Counter()
for f in diff:
    p=f[:-len('.pages.svg')].replace('__','/')
    if p in moved:
        by[tuple(moved[p])]+=1
    else: un.append(p)
print('class A by commit-set:',{','.join(k):v for k,v in by.items()}); 
print('commits:');[print(' ',g('log','-1','--format=%h %s',c).strip()[:110]) for c in sorted({c for k in by for c in k})]
print('not in A:',len(un));[print(' ',u) for u in un]
