"""Package selected unmodified MVT layers from the pinned OpenFreeMap snapshot."""
import base64,gzip,json,pathlib,sys
def varint(data,i):
 value=0;shift=0
 while True:
  b=data[i];i+=1;value|=(b&127)<<shift
  if b<128:return value,i
  shift+=7
def fields(data):
 i=0
 while i<len(data):
  start=i;tag,i=varint(data,i);wire=tag&7
  if wire==2:
   n,i=varint(data,i);end=i+n
  elif wire==0:_,end=varint(data,i)
  elif wire in (1,5):end=i+(8 if wire==1 else 4)
  else:raise ValueError(wire)
  yield tag>>3,data[i:end],data[start:end]
  i=end
keep={b'water',b'park',b'boundary',b'transportation',b'building',b'place',b'transportation_name'}
tiles={}
for p in pathlib.Path(sys.argv[1]).glob('*.pbf'):
 layers=[]
 for tag,layer,raw in fields(p.read_bytes()):
  if tag==3 and next(v for t,v,_ in fields(layer) if t==1) in keep:layers.append(raw)
 tiles[p.stem]=base64.b64encode(gzip.compress(b''.join(layers),mtime=0)).decode()
pathlib.Path('vector-pack.json').write_text(json.dumps(tiles,separators=(',',':')))
