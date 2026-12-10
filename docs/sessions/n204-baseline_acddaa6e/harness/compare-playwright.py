import sys,collections
def load(p):
    d=collections.defaultdict(list)
    for l in open(p):
        c=l.rstrip('\n').split('\t')
        if len(c)<5: continue
        d[(c[0],c[4])].append((c[1],c[2],c[3]))
    return d
old=load('../n204-baseline_b2869772/capture/family10-playwright/pw-run1.results.tsv')
r1=load('capture/family10-playwright/pw-run1.results.tsv')
r2=load('capture/family10-playwright/pw-run2.results.tsv')
bad=lambda v:v[0][0] not in('passed','skipped')
print('keys old/new1/new2',len(old),len(r1),len(r2),'rows',sum(map(len,old.values())),sum(map(len,r1.values())),sum(map(len,r2.values())))
st=lambda d,k:d[k][0][0] if k in d else None
print('--run1 vs run2 differing')
for k in sorted(set(r1)|set(r2)):
    if st(r1,k)!=st(r2,k): print(k[0],st(r1,k),st(r2,k),k[1][:100])
print('--fails in run1 / run2')
for k in sorted(r1):
    if bad(r1[k]): print('R1',k[0],st(r1,k),'| R2',st(r2,k),'| old',st(old,k),'|',r1[k][0][2],k[1][:90])
for k in sorted(r2):
    if bad(r2[k]) and not bad(r1[k]): print('R2only',k[0],st(r2,k),'| old',st(old,k),'|',r2[k][0][2],k[1][:90])
print('--removed/renamed (in old not in new):',len([k for k in old if k not in r1]))
print('--new (not in old):',len([k for k in r1 if k not in old]),'of which failing run1',len([k for k in r1 if k not in old and bad(r1[k])]))
print('--old failing:')
for k in sorted(old):
    if bad(old[k]): print(k[0],st(old,k),'now',st(r1,k),'|',old[k][0][2],k[1][:80])
