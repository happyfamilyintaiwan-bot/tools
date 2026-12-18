import sys,pathlib,json
import numpy as np
from PIL import Image
from scipy import ndimage
d=pathlib.Path(sys.argv[1]);res={}
for f in sorted(d.glob('*.jpg')):
    a=np.asarray(Image.open(f).convert('L'))
    q=4;s=a[::q,::q]
    b=ndimage.uniform_filter(s.astype(float),15)
    m=b<165
    m=ndimage.binary_opening(m,np.ones((9,9)))
    m=ndimage.binary_fill_holes(m)
    lab,n=ndimage.label(m)
    out=[]
    for i,sl in enumerate(ndimage.find_objects(lab)):
        h=(sl[0].stop-sl[0].start)*q;w=(sl[1].stop-sl[1].start)*q
        area=(lab[sl]==i+1).sum()*q*q
        if h>a.shape[0]*0.4 and w>a.shape[1]*0.15 and w<a.shape[1]*0.45 and area>0.6*h*w:
            # mean brightness to exclude pure black covers: rubbings have white strokes
            sub=a[sl[0].start*q:sl[0].stop*q, sl[1].start*q:sl[1].stop*q]
            white=(sub>140).mean()
            out.append(dict(box=[sl[1].start*q,sl[0].start*q,sl[1].stop*q,sl[0].stop*q],white=round(float(white),3)))
    out.sort(key=lambda o:-o['box'][0])  # right to left
    res[f.name]=out
    print(f.name,[(o['box'],o['white']) for o in out])
json.dump(res,open(sys.argv[2],'w'))
