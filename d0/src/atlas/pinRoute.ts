import network from '../../pin-network.json'
import type {Mode,Route} from './RouteTracker'
const cache=new Map<string,Route|undefined>()
const meters=(x:number,y:number)=>Math.hypot(x*.0693,y*.1112)
export function pinRoute(a:number[],b:number[],mode:Mode):Route|undefined{
 if(mode==='Transit')return
 const key=[mode,...a,...b].join('/')
 if(cache.has(key))return cache.get(key)
 const nodes=network[mode]
 function snap(p:number[]){
  let best=80,index=-1
  nodes.forEach(([x,y],i)=>{const d=meters(x-p[0]*1e6,y-p[1]*1e6);if(d<best){best=d;index=i}})
  return index
 }
 const start=snap(a),end=snap(b)
 let result:Route|undefined
 if(start>=0&&end>=0&&start!==end){
  const pending=new Set([start]),dist=new Map([[start,0]]),parent=new Map<number,number>()
  while(pending.size){
   let current=-1,min=Infinity
   for(const id of pending){const score=dist.get(id)!+meters(nodes[id][0]-nodes[end][0],nodes[id][1]-nodes[end][1]);if(score<min){current=id;min=score}}
   if(current===end)break
   pending.delete(current)
   const [x,y,...edges]=nodes[current]
   for(const id of edges){const d=dist.get(current)!+meters(x-nodes[id][0],y-nodes[id][1]);if(d<(dist.get(id)??Infinity)){dist.set(id,d);parent.set(id,current);pending.add(id)}}
  }
  if(dist.has(end)){
   const line:number[][]=[]
   for(let n:number|undefined=end;n!==undefined;n=parent.get(n))line.push([nodes[n][0]/1e6,nodes[n][1]/1e6])
   result={snap:[Math.round(meters(nodes[start][0]-a[0]*1e6,nodes[start][1]-a[1]*1e6)),Math.round(meters(nodes[end][0]-b[0]*1e6,nodes[end][1]-b[1]*1e6))],meters:Math.round(dist.get(end)!),legs:[line.reverse()]}
  }
 }
 if(cache.size>=96)cache.clear()
 cache.set(key,result);return result
}

