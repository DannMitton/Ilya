import os,sys,hashlib
root=sys.argv[1];rows=[]
for d,_,fs in os.walk(root):
    for f in fs:
        p=os.path.join(d,f);rows.append((os.path.relpath(p,root),os.path.getsize(p),hashlib.sha256(open(p,'rb').read()).hexdigest()))
rows.sort()
for r in rows: print(f'{r[2]}  {r[1]}  {r[0]}')
