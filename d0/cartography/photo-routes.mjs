/* Build a finite offline route catalogue for the public photo landmarks.
   Inputs: existing D0 transportation tiles and both TfL route 78 sequence JSONs. */
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {VectorTile} from '@mapbox/vector-tile'
import {PbfReader} from 'pbf'

const landmarks=JSON.parse(fs.readFileSync(new URL('../photo-landmarks.json',import.meta.url)))
const tiles=JSON.parse(fs.readFileSync(new URL('../vector-pack.json',import.meta.url)))
const distance=(a,b)=>Math.hypot((a[0]-b[0])*69300,(a[1]-b[1])*111200)
const graphs={Walk:new Map(),Car:new Map()}
function link(graph,a,b,cost){
 if(!graph.has(a.id))graph.set(a.id,{point:a.point,edges:new Map()})
 graph.get(a.id).edges.set(b.id,cost)
}
for(const [key,packed] of Object.entries(tiles)){
 const [z,x,y]=key.split('-').map(Number)
 if(z!==14)continue
 const layer=new VectorTile(new PbfReader(gunzipSync(Buffer.from(packed,'base64')))).layers.transportation
 for(let i=0;i<layer.length;i++){
  const f=layer.feature(i),p=f.properties
  if(f.type!==2||p.indoor||p.access==='no'||['driveway','parking_aisle','yard'].includes(p.service))continue
  const road=['primary','secondary','tertiary','minor','service','trunk'].includes(p.class)
  const walk=(road&&p.class!=='trunk'||p.class==='path'&&!['cycleway','platform','corridor'].includes(p.subclass))&&(!p.foot||['yes','permissive','designated'].includes(p.foot))
  if(!road&&!walk)continue
  for(const line of f.loadGeometry()){
   let previous
   for(const [j,v] of line.entries()){
    const gx=x*f.extent+v.x, gy=y*f.extent+v.y,scale=f.extent*2**z
    const point=[gx/scale*360-180,Math.atan(Math.sinh(Math.PI*(1-2*gy/scale)))*180/Math.PI]
    const level=j===0||j===line.length-1?0:p.layer||p.level||0
    const node={id:[gx,gy,level].join('/'),point}
    // A footway that ends at another footway's interior vertex retains its
    // mapped elevation. Keep its endpoint junction available at that grade.
    if(walk && (j===0||j===line.length-1) && (p.layer||p.level)){
     const elevated={id:[gx,gy,p.layer||p.level].join('/'),point}
     link(graphs.Walk,node,elevated,0);link(graphs.Walk,elevated,node,0)
    }
    if(previous){
     const cost=distance(previous.point,point)
     if(walk){link(graphs.Walk,previous,node,cost);link(graphs.Walk,node,previous,cost)}
     if(road&&p.oneway!==-1)link(graphs.Car,previous,node,cost)
     if(road&&p.oneway!==1)link(graphs.Car,node,previous,cost)
    }
    previous=node
   }
  }
 }
}
function nearest(graph,point){
 const candidates=[]
 for(const [id,v] of graph){const meters=distance(point,v.point);if(meters<=110)candidates.push({id,meters})}
 candidates.sort((a,b)=>a.meters-b.meters)
 return candidates.filter(p=>p.meters<=candidates[0].meters+15).slice(0,8)
}
for(const [mode,g] of Object.entries(graphs)){
 // Adjacent lines in a display tile can round a shared junction to neighbouring
 // grid cells. Join only same-level vertices within one metre.
 for(const [id,node] of g){
  const [x,y,level]=id.split('/').map(Number)
  for(const [dx,dy] of [[0,1],[1,-1],[1,0],[1,1]]){
   const other=[x+dx,y+dy,level].join('/'),v=g.get(other)
   if(!v)continue
   const d=distance(node.point,v.point)
   if(d>=1||mode==='Car')continue
   node.edges.set(other,d);v.edges.set(id,d)
  }
 }
 const seen=new Set();let largest=new Set()
 const adjacent=new Map()
 for(const [id,node] of g){
  if(!adjacent.has(id))adjacent.set(id,new Set())
  for(const next of node.edges.keys()){
   if(!g.has(next))continue
   if(!adjacent.has(next))adjacent.set(next,new Set())
   adjacent.get(id).add(next);adjacent.get(next).add(id)
  }
 }
 for(const id of g.keys()){
  if(seen.has(id))continue
  const group=new Set([id]);seen.add(id)
  for(const n of group)for(const next of adjacent.get(n))if(!seen.has(next)){group.add(next);seen.add(next)}
  if(group.size>largest.size)largest=group
 }
 for(const id of g.keys())if(!largest.has(id))g.delete(id)
 if(mode==='Car'){
  const reverse=new Map([...g.keys()].map(id=>[id,[]]))
  for(const [id,v] of g)for(const next of v.edges.keys())reverse.get(next)?.push(id)
  function reach(seed,back){
   const found=new Set([seed])
   for(const id of found)for(const n of (back?reverse.get(id):g.get(id).edges.keys()))if(g.has(n))found.add(n)
   return found
  }
  let core=new Set()
  for(const seed of [...g.keys()].filter((_,i)=>i%1000===0)){
   if(core.has(seed))continue
   const forward=reach(seed,false),back=reach(seed,true)
   const both=new Set([...forward].filter(id=>back.has(id)))
   if(both.size>core.size)core=both
  }
  for(const id of g.keys())if(!core.has(id))g.delete(id)
 }
}
// Compact local network for routes involving user-placed pins.
const networks={}
for(const [mode,graph] of Object.entries(graphs)){
 const ids=new Map([...graph.keys()].map((id,i)=>[id,i]))
 networks[mode]=[...graph.values()].map(node=>[Math.round(node.point[0]*1e6),Math.round(node.point[1]*1e6),...[...node.edges.keys()].filter(id=>ids.has(id)).map(id=>ids.get(id))])
}
fs.writeFileSync(new URL('../pin-network.json',import.meta.url),JSON.stringify(networks))
const cache=new Map()
function route(mode,from,to){
 const key=[mode,from,to].join('|')
 if(cache.has(key))return cache.get(key)
 const g=graphs[mode],starts=nearest(g,from),ends=nearest(g,to)
 if(!starts.length||!ends.length)return null
 const destinations=new Map(ends.map(e=>[e.id,e.meters]))
 const pending=new Set(starts.map(p=>p.id)),dist=new Map(starts.map(p=>[p.id,p.meters*2])),parent=new Map()
 let end,best=Infinity
 while(pending.size){
  let id,min=Infinity
  for(const k of pending)if(dist.get(k)<min){id=k;min=dist.get(k)}
  if(min>=best)break
  if(destinations.has(id)){
   const total=min+destinations.get(id)*2
   if(total<best){best=total;end=id}
  }
  pending.delete(id)
  for(const [next,w] of g.get(id).edges){
   if(g.has(next)&&min+w<(dist.get(next)??Infinity)){dist.set(next,min+w);parent.set(next,id);pending.add(next)}
  }
 }
 let result=null
 if(dist.has(end)){
  const coordinates=[]
  for(let k=end;k;k=parent.get(k))coordinates.push(g.get(k).point.map(n=>+n.toFixed(6)))
  if(coordinates.length>1)result={meters:Math.round(coordinates.reduce((sum,p,i)=>sum+(i?distance(p,coordinates[i-1]):0),0)),coordinates:coordinates.reverse()}
 }
 cache.set(key,result);return result
}
const services=process.argv.slice(2,4).map(path=>{
 const data=JSON.parse(fs.readFileSync(path)),line=JSON.parse(data.lineStrings[0])[0]
 const stops=data.stopPointSequences[0].stopPoint.map(s=>({name:s.name,point:[s.lon,s.lat]}))
 return {line,stops}
})
const central=process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4])):null
const bank=[-.088899,51.513356],hanger=[-.292704,51.530177]
const monument={key:'the-monument',point:[-.0859,51.51]}
const cityPlaces=[...landmarks,monument]
// Insert access points on street segments. A long bridge span can have no
// mapped vertex near a landmark even when the landmark lies on the span.
for(const graph of Object.values(graphs)){
 const access=[bank,...cityPlaces.map(t=>t.point),...services.flatMap(s=>s.stops.filter(t=>landmarks.some(l=>distance(l.point,t.point)<1400)).map(t=>t.point))]
 const segments=[]
 for(const [a,node] of graph)for(const b of node.edges.keys()){
  if(!graph.has(b)||(a>b&&graph.get(b).edges.has(a)))continue
  const end=graph.get(b).point
  const dx=(end[0]-node.point[0])*69300,dy=(end[1]-node.point[1])*111200,len=dx*dx+dy*dy
  if(len===0)continue
  const splits=[]
  for(const point of access){
   const x=(point[0]-node.point[0])*69300,y=(point[1]-node.point[1])*111200
   const f=(x*dx+y*dy)/len
   if(f<=0||f>=1||Math.hypot(x-f*dx,y-f*dy)>110)continue
   splits.push({f,id:a+'~'+b+'~'+f,point:[node.point[0]+f*(end[0]-node.point[0]),node.point[1]+f*(end[1]-node.point[1])]})
  }
  if(splits.length)segments.push({a,b,splits})
 }
 for(const {a,b,splits} of segments){
  const nodes=[{id:a,point:graph.get(a).point},...splits.sort((a,b)=>a.f-b.f),{id:b,point:graph.get(b).point}]
  const back=graph.get(b).edges.has(a)
  for(let i=1;i<nodes.length;i++){
   const left=nodes[i-1],right=nodes[i],meters=distance(left.point,right.point)
   link(graph,left,right,meters)
   if(back)link(graph,right,left,meters)
  }
 }
}
function transit(a,b){
 let best,score=Infinity
 for(const {line,stops} of services){
  for(const [i,start] of stops.entries()){
   if(distance(a,start.point)>800)continue
   for(const end of stops.slice(i+1)){
    if(distance(b,end.point)>1300)continue
    const first=route('Walk',a,start.point),last=route('Walk',end.point,b)
    if(!first||!last)continue
    const nearestIndex=p=>line.reduce((n,c,i)=>distance(c,p)<distance(line[n],p)?i:n,0)
    const l=nearestIndex(start.point),r=nearestIndex(end.point)
    const ride=l<=r?line.slice(l,r+1):line.slice(r,l+1).reverse()
    const meters=ride.reduce((sum,p,i)=>sum+(i?distance(p,ride[i-1]):0),0)
    const cost=first.meters+last.meters+meters*.3
    if(ride.length>1&&cost<score){score=cost;best={meters:Math.round(first.meters+last.meters+meters),board:start.name,alight:end.name,legs:[first.coordinates,ride,last.coordinates]}}
   }
  }
 }
 return best||null
}
const catalog={}
for(const [i,a] of landmarks.entries())for(const b of landmarks.slice(i+1)){
 const entry={}
 for(const mode of ['Walk','Car']){
  const result=route(mode,a.point,b.point)
  if(result)entry[mode]={meters:result.meters,legs:[result.coordinates]}
 }
 entry.Transit=transit(a.point,b.point)
 catalog[a.key+'/'+b.key]=entry
 console.log(a.title,b.title,Object.entries(entry).map(([k,v])=>[k,v?.meters]))
}
fs.writeFileSync(new URL('../photo-routes.json',import.meta.url),JSON.stringify(catalog))








if(central){
 const line=central.lineStrings.map(s=>JSON.parse(s)[0]).find(points=>[bank,hanger].every(p=>points.some(q=>distance(p,q)<40)))
 if(!line)throw Error('No Central line branch serving both stations')
 const index=p=>line.findIndex(q=>distance(p,q)<40)
 const west=index(hanger),east=index(bank)
 const rail=west<east?line.slice(west,east+1).reverse():line.slice(east,west+1)
 const poi={}
 for(const a of cityPlaces){
  const walk=route('Walk',a.point,bank)
  if(walk){
   const legs=[walk.coordinates,rail]
   poi[a.key+'/hanger-lane']={Transit:{legs,meters:walk.meters+Math.round(rail.reduce((sum,p,i)=>sum+(i?distance(p,rail[i-1]):0),0)),description:'Walk to Bank · westbound Central line to Hanger Lane station',rail:true}}
   poi['hanger-lane/'+a.key]={Transit:{...poi[a.key+'/hanger-lane'].Transit,legs:[rail.slice().reverse(),walk.coordinates.slice().reverse()],description:'Central line to Bank · walk to destination',railFirst:true}}
  }
  for(const b of cityPlaces.filter(b=>a!==b)){
   if(catalog[a.key+'/'+b.key])continue
   const options={}
   for(const mode of ['Walk','Car']){
    const path=route(mode,a.point,b.point)
    if(path)options[mode]={meters:path.meters,legs:[path.coordinates]}
   }
   options.Transit=transit(a.point,b.point)
   poi[a.key+'/'+b.key]=options
  }
 }
 fs.writeFileSync(new URL('../poi-routes.json',import.meta.url),JSON.stringify(poi))
}

