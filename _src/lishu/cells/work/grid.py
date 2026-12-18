import sys,json,re,pathlib
from PIL import Image,ImageDraw,ImageFont
sid,imgdir,panels_f,kun,cfg_f,outdir=sys.argv[1:7]
cfg=json.load(open(cfg_f))  # {"panels":[[page,idx],...], "rows":6, "cols":3, "skip":{...}}
P=json.load(open(panels_f))
txt=open(kun).read().strip() if kun.endswith('.txt') else ''.join(it['gen'] for it in json.load(open(kun))['items'] if it.get('head')!='題')
txt=re.sub(r'[，。、；：！？「」『』（）\s,.;:]','',txt)
seq=list(txt)
print('text chars',len(seq))
font=ImageFont.truetype('/System/Library/Fonts/Hiragino Sans GB.ttc',60)
cells=[];ti=0
over=cfg.get('override',{})  # "page:idx" -> {"rows":..}
for page,idx in cfg['panels']:
    x0,y0,x1,y1=P[page][idx]['box']
    o=over.get(f'{page}:{idx}',{})
    rows=o.get('rows',cfg['rows']);cols=o.get('cols',cfg['cols'])
    cw=(x1-x0)/cols;rh=(y1-y0)/rows
    for c in range(cols):
        for r in range(rows):
            key=f'{page}:{idx}:{c}:{r}'
            if key in cfg.get('blank',[]): continue
            box=[round(x1-(c+1)*cw),round(y0+r*rh),round(x1-c*cw),round(y0+(r+1)*rh)]
            ch=seq[ti] if ti<len(seq) else '?'
            cells.append(dict(char=ch,page=page,box=box,i=ti,key=key));ti+=1
print('cells',len(cells),'leftover text',''.join(seq[ti:ti+20]))
json.dump(cells,open(f'{outdir}/{sid}_cells.json','w'),ensure_ascii=False)
# overlays per page
pathlib.Path(outdir).mkdir(exist_ok=True)
bypage={}
for c in cells: bypage.setdefault(c['page'],[]).append(c)
for page,cs in bypage.items():
    im=Image.open(f'{imgdir}/{page}').convert('RGB');dr=ImageDraw.Draw(im)
    for c in cs:
        dr.rectangle(c['box'],outline=(255,0,0),width=4)
        dr.text((c['box'][0]+6,c['box'][1]+4),f"{c['char']}{c['i']}",font=font,fill=(255,40,40))
    im.thumbnail((1500,1500));im.save(f'{outdir}/{sid}_{page}',quality=78)
