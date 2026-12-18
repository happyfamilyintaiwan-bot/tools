import json,re
k=json.load(open('ext-reikihi/kundoku.json'))
mh=''.join(it['gen'] for it in k['items'])
mh=re.sub(r'[，。、；：！？「」『』（）\s]','',mh)
src=open('jinxie.txt').read()
# 序 part from 隸釋-like opening in 金薤? jinxie only has from 其文曰; get preface too
pre=open('jinxie_pre.txt').read() if __import__('os').path.exists('jinxie_pre.txt') else ''
def clean(s):
    s=re.sub(r'\{\{SK anchor\|([^}]*)\}\}',r'\1',s)
    s=re.sub(r'\{\{SK notes\|缺一字\}\}|\{\{SK notes\|闕一字\}\}|\{\{SK notes\|缺\}\}|\{\{SK notes\|闕\}\}','〓',s)
    s=re.sub(r'\{\{SKchar2?\|\d+\}\}','※',s)
    s=re.sub(r'\{\{[^}]*\}\}','',s)
    return re.sub(r'[\s　]','',s)
jx=clean(pre+src.split('右漢魯相')[0])
print(len(mh),len(jx))
V={'夀':'壽','徳':'德','顔':'顏','隂':'陰','宫':'宮','来':'來','㑹':'會','䝉':'蒙','刋':'刊','咏':'詠','觧':'解','鍾':'鐘','开':'并','亓':'并','厯':'歷','修':'脩','太':'大','於':'於'}
def n(c): return V.get(c,c)
# DP align
A=mh;B=jx;INF=10**9
m,nn=len(A),len(B)
import sys
sys.setrecursionlimit(10000)
D=[[0]*(nn+1) for _ in range(m+1)];T=[[0]*(nn+1) for _ in range(m+1)]
for i in range(1,m+1): D[i][0]=i;T[i][0]=1
for j in range(1,nn+1): D[0][j]=j;T[0][j]=2
for i in range(1,m+1):
    for j in range(1,nn+1):
        a,b=A[i-1],B[j-1]
        c=0 if (a=='〓' or b in '〓※' or n(a)==n(b)) else 1
        best=(D[i-1][j-1]+c,0)
        if D[i-1][j]+1<best[0]: best=(D[i-1][j]+1,1)
        if D[i][j-1]+1<best[0]: best=(D[i][j-1]+1,2)
        D[i][j],T[i][j]=best
i,j=m,nn;out=[];log=[]
while i>0 or j>0:
    t=T[i][j]
    if t==0:
        a,b=A[i-1],B[j-1]
        if a=='〓' and b not in '〓※': out.append(('fill',b))
        elif a!='〓' and n(a)!=n(b) and b not in '〓※': out.append(('diff',a+'/'+b))
        else: out.append(('keep',a))
        i-=1;j-=1
    elif t==1: out.append(('mh_only',A[i-1]));i-=1
    else: out.append(('jx_only',B[j-1]));j-=1
out.reverse()
print('cost',D[m][nn])
txt=''.join(x[1] if x[0] in('keep','fill','mh_only') else (x[1].split('/')[0] if x[0]=='diff' else '') for x in out)
print('merged len',len(txt))
for idx,(kind,v) in enumerate(out):
    if kind in('diff','mh_only','jx_only'): print(idx,kind,v,''.join(x[1][:1] for x in out[max(0,idx-6):idx+6]))
json.dump(out,open('lq_align.json','w'),ensure_ascii=False)
open('lq_text.txt','w').write(txt)
print(txt)
