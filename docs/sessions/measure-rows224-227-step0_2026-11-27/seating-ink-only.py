import json, numpy as np
from PIL import Image
key=json.load(open('/home/claude/out/key.json')); st=json.load(open('/home/claude/out/step0.json'))
img=np.array(Image.open('/home/claude/out/p4.png').convert('L')); H,W=img.shape
INK=img<160; MARGIN=1.5

def core_top(y0,y1):
    """Top of the densest contiguous ink band in [y0,y1). Ink only; same method for both lines."""
    y0=int(max(0,y0)); y1=int(min(H,y1))
    s=INK[y0:y1].copy(); per=s.sum(1); s[per>0.55*W]=False; per=s.sum(1)
    if per.max()==0: return None
    mx=per.max(); idx=np.where(per>=0.5*mx)[0]
    runs=[];a=idx[0]
    for p,q in zip(idx,idx[1:]):
        if q!=p+1: runs.append((a,p)); a=q
    runs.append((a,idx[-1]))
    c0,c1=max(runs,key=lambda r:r[1]-r[0])
    return y0+c0, y0+c1

print(f"{'sys':>3} {'rusCore':>8} {'keyRus':>7} {'diff':>5} {'rOff':>6} | {'latCore':>8} {'lOff':>6}")
print('-'*58)
ro=[];lo=[];dd=[];near=0
for i,c in enumerate(st['cores']):
    s=str(i+1); sp=c['space']; staff=c['y0']-MARGIN*sp
    mid=(key['key'][s][1]+key['ger'][s][0])/2
    r=core_top(staff+0.15*sp, mid)
    l=core_top(mid, key['ger'][s][1]+0.9*sp)
    if not r or not l: print(f'{s:>3} NONE'); continue
    rt=r[0]; lt=l[0]
    rOff=(rt-staff)/sp; lOff=(lt-staff)/sp
    ro.append(rOff); lo.append(lOff); dd.append(rt-key['key'][s][0])
    if abs(rt-c['y0'])<=1: near+=1
    print(f"{s:>3} {rt:>8} {key['key'][s][0]:>7} {rt-key['key'][s][0]:>5} {rOff:>6.2f} | {lt:>8} {lOff:>6.2f}")
ro=np.array(ro); lo=np.array(lo); dd=np.array(dd)
print()
print(f"ink core top minus key: mean {dd.mean():+.1f} px, sd {dd.std():.1f}, range {dd.min():+d}..{dd.max():+d}")
print(f"ink core top within 1 px of Ilya's band edge: {near} of 16   (the KEY was 13 of 16)")
print(f"RUSSIAN core-top offset: {ro.min():.2f}..{ro.max():.2f}  spread {ro.max()-ro.min():.2f}  sd {ro.std():.3f}")
print(f"LATIN   core-top offset: {lo.min():.2f}..{lo.max():.2f}  spread {lo.max()-lo.min():.2f}  sd {lo.std():.3f}")
print(f"SEPARATED, ink only, same method both lines: {ro.max()<lo.min()}   gap {lo.min()-ro.max():+.2f} spaces")
