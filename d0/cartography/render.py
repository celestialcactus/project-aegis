import pathlib,json,base64,io,sys,subprocess,concurrent.futures,math
from PIL import Image,ImageDraw,ImageFont
root=pathlib.Path(sys.argv[1]);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def render(p):
 z=int(p.stem.split('-')[0]);im=Image.new('RGB',(768,768),'#344952');d=ImageDraw.Draw(im);labels=[];build=[]
 rows=json.loads(subprocess.check_output(['node','cartography/decode.mjs',str(p)]))
 for kind,c,name,admin,height,rank,typ,rings in rows:
  for raw in rings:
   pts=list(map(tuple,raw))
   if len(pts)<1:continue
   if kind in ['place','transportation_name','water_name','poi']:
    if z<=4 and kind=='place' and c not in ('country','continent') and (rank or 100)>2:continue
    if name and (kind!='place' or c!='country' or z<=6):
     pt=pts[len(pts)//2];labels.append(((-1 if c in ('country','continent') else {'place':0,'water_name':1,'poi':2,'transportation_name':3}[kind]),rank or 100,name,pt))
    continue
   if len(pts)<2:continue
   if kind=='building':
    if len(pts)>2:d.polygon(pts,fill='#506873',outline='#364f5c');build.append((pts,height))
   elif kind in ('water','park','landcover','landuse') and len(pts)>2:
    color='#132d3c' if kind=='water' else '#36574f' if kind=='park' or c in ('wood','grass','forest','park') else '#2b404a'
    d.polygon(pts,fill=color)
   elif kind=='waterway':d.line(pts,fill='#285268',width=2)
   elif kind=='boundary' and admin in (2,4):d.line(pts,fill='#748989',width=2)
   elif kind=='transportation':
    major=c in ('motorway','trunk','primary','secondary');w=(6 if major else 3) if z>=10 else (3 if major else 1)
    d.line(pts,fill='#22343f',width=w+2);d.line(pts,fill='#c7a677' if major else '#738992',width=w)
 def label(img):
  draw=ImageDraw.Draw(img);boxes=[]
  for _,__,name,(x,y) in sorted(labels):
   w=draw.textlength(name,font=font);box=(x-w/2-12,y-17,x+w/2+12,y+17)
   if min(box[0],box[1])<0 or max(box[2],box[3])>=768 or any(box[0]<b[2] and box[2]>b[0] and box[1]<b[3] and box[3]>b[1] for b in boxes):continue
   boxes.append(box);draw.text((x,y),name,font=font,anchor='mm',fill='#d7e5e2',stroke_width=2,stroke_fill='#223640')
 def encode(img):
  label(img);buf=io.BytesIO();img.save(buf,'WEBP',quality=84,method=2);return base64.b64encode(buf.getvalue()).decode()
 alt=None
 if z==14:
  iso=im.copy();draw=ImageDraw.Draw(iso)
  for pts,h in sorted(build,key=lambda b:sum(p[1] for p in b[0])/len(b[0])):
   if not h or h<=0:continue
   dy=min(55,h*.42);top=[(x+dy*.32,y-dy) for x,y in pts]
   for i in range(len(pts)-1):draw.polygon([pts[i],pts[i+1],top[i+1],top[i]],fill='#395362')
   draw.polygon(top,fill='#849c9e',outline='#68858d')
  alt=encode(iso)
 return p.stem,[encode(im),alt]
with concurrent.futures.ThreadPoolExecutor(4) as ex:tiles=dict(ex.map(render,sorted(root.glob('*.pbf'))))
pathlib.Path('london-tiles.json').write_text(json.dumps(tiles,separators=(',',':')))
