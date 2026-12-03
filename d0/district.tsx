import {useEffect,useRef,useState} from 'react'
import {geoEqualEarth,geoArea,geoGraticule10,geoOrthographic,geoPath} from 'd3-geo'
import {land} from './world'
const globeLand:GeoJSON.MultiPolygon={type:'MultiPolygon',coordinates:land.split('Z').filter(Boolean).map(r=>[r.slice(1).split('L').map(pair=>{const [x,y]=pair.split(',').map(Number);return [x/2-180,90-y/2]})])}
for(const rings of globeLand.coordinates){if(geoArea({type:'Polygon',coordinates:rings})>2*Math.PI)rings[0].reverse()}
const blocks=Array.from({length:30*22},(_,i)=>{const x=(i%30-15)*36,y=(Math.floor(i/30)-11)*37;const seed=Math.abs(Math.sin(i*124.87)*10991)%1;return {x,y,s:seed,h:8+seed*seed*(26+95*Math.exp(-((x-40)**2+(y+5)**2)/15000))}}).filter(b=>Math.abs(b.y-river(b.x))>42)
function river(x:number){return 100+50*Math.sin(x/140)}
export type Spot={id:number;title:string;city:string;place:number}
export function Scene({flat,world,spots,selected,pick,openCity,openWorld,layers,menu}:{flat:boolean;world:boolean;spots:Spot[];selected:number;pick:(id:number)=>void;openCity:()=>void;openWorld:()=>void;layers:boolean[];menu:()=>void}){
 const [yaw,Y]=useState(-.58),[pitch,P]=useState(.62),[scale,S]=useState(1.25),[center,C]=useState([0,0]),[rot,R]=useState([15,-27]),[gz,G]=useState(1)
 const ref=useRef<SVGSVGElement>(null),drag=useRef<number[]|null>(null)
 function zoomBy(factor:number){
  if(world){G(v=>Math.max(.55,Math.min(4,v*factor)));return}
  const next=scale*factor
  if(factor<1&&next<=.55){
   R([2,-54]);G(1);S(1.25);openWorld()
  }else S(Math.min(3,next))
 }
 useEffect(()=>{
  const el=ref.current!
  const wheel=(e:WheelEvent)=>{
   e.preventDefault()
   if(e.deltaY)zoomBy(Math.exp(-Math.sign(e.deltaY)*.12))
  }
  el.addEventListener('wheel',wheel,{passive:false})
  return()=>el.removeEventListener('wheel',wheel)
 },[world,scale,openWorld])

 const proj=(x:number,y:number,z=0)=>flat?[x*scale+510+center[0],y*scale+286+center[1]]:[(x*Math.cos(yaw)-y*Math.sin(yaw))*scale+510+center[0],(x*Math.sin(yaw)+y*Math.cos(yaw))*pitch*scale-z*scale+286+center[1]]
 const points=(arr:number[][])=>arr.map(([x,y,z])=>proj(x,y,z).join(',')).join(' ')
 const globe=flat?geoEqualEarth().rotate([rot[0],0]).center([0,-rot[1]]).translate([500,280]).scale(164*gz):geoOrthographic().translate([500,280]).rotate([rot[0],rot[1]]).scale(250*gz),path=geoPath(globe)
 const depth=(b:typeof blocks[number])=>b.x*Math.sin(yaw)+b.y*Math.cos(yaw)
 const line=(x:number,y:number,xx:number,yy:number)=>points([[x,y],[xx,yy]])
 const locations:Record<string,[number,number]>={'UK':[-2,54],'US':[-99,38],'Indonesia':[116,-3]}
 const pins=world?Object.keys(locations).filter(city=>spots.some(s=>s.city===city)).flatMap(city=>{const p=locations[city];if(!path({type:'Point',coordinates:p}))return [];const t=spots.find(s=>s.city===city&&s.id===selected)||spots.find(s=>s.city===city)!;return [{t,p:globe(p)!,label:city}]}):spots.filter(s=>s.place>=0).map(t=>({t,p:proj(...([[42,-35,74],[-145,-78,27],[123,182,25]] as [number,number,number][])[t.place%3]),label:t.title}))
 return <svg className="scene" preserveAspectRatio={world?"xMidYMid meet":"xMidYMid slice"} ref={ref} viewBox="0 0 1000 560" tabIndex={0} aria-label={world?(flat?'Flat world map':'Rotatable world globe'):(flat?'District plan':'Interactive 3D district')} onContextMenu={e=>{e.preventDefault();menu()}} onPointerDown={e=>{if(e.button!==0||(e.target as Element).closest('[role=button]'))return;drag.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onPointerMove={e=>{if(!drag.current)return;const dx=e.clientX-drag.current[0],dy=e.clientY-drag.current[1];drag.current=[e.clientX,e.clientY];if(world)R(([a,b])=>[a+dx*.35,Math.max(-85,Math.min(85,b-dy*.35))]);else if(e.shiftKey){Y(a=>a+dx*.008);P(a=>Math.max(.25,Math.min(.92,a+dy*.005)))}else C(([a,b])=>[a+dx,b+dy])}} onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){C([0,0]);Y(-.58);S(1.25);P(.62);R([15,-27]);G(1)}else if(['+','=','-'].includes(e.key)){zoomBy(e.key==='-'?.85:1.15)}else if(world)R(([a,b])=>[a+(e.key==='ArrowLeft'?-10:e.key==='ArrowRight'?10:0),b+(e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0)]);else if(e.shiftKey){Y(v=>v+(e.key==='ArrowLeft'?-.15:.15))}else C(([a,b])=>[a+(e.key==='ArrowLeft'?-25:e.key==='ArrowRight'?25:0),b+(e.key==='ArrowUp'?-25:e.key==='ArrowDown'?25:0)])}}>
 <defs><pattern id="micro" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#233742" fill="none" strokeWidth=".8"/></pattern></defs><rect width="1000" height="560" fill="#10212a"/><rect width="1000" height="560" fill="url(#micro)"/>
 {world?<><path d={path({type:"Sphere"})||""} fill="#162f40" stroke="#6e919f"/><path fillRule="evenodd" d={path(globeLand)||''} fill="#69878a" stroke="#94a7a2" strokeWidth=".6"/><path d={path(geoGraticule10())||''} fill="none" stroke="#728a93" opacity=".44" strokeWidth=".7"/></>:<>
 <polygon points={points([[-600,-500],[600,-500],[600,500],[-600,500]])} fill="#263944"/>
 {Array.from({length:32},(_,i)=><g key={i} stroke="#41545f" strokeWidth="1.6"><polyline points={line((i-16)*36-4,-480,(i-16)*36-4,480)}/><polyline points={line(-600,(i-16)*37-4,600,(i-16)*37-4)}/></g>)}
 <polyline points={points(Array.from({length:141},(_,i)=>[(i-70)*10,river((i-70)*10)]))} stroke="#284f61" strokeWidth={57*scale*(flat?1:pitch)} fill="none"/>
 {layers[1]&&<g stroke="#e9b674" fill="none" strokeWidth="3"><polyline points={points([[-580,-43],[102,-43],[102,179],[580,179]])}/><polyline stroke="#79bab4" points={points([[-115,-430],[-115,67],[-115,300],[390,300]])}/></g>}
 {layers[0]&&[...blocks].sort((a,b)=>depth(a)-depth(b)).map(({x,y,s,h},i)=>{const w=15+11*s,d=17+10*(1-s);const ring=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],top=ring.map(([a,b])=>[a,b,h]);const faces=ring.map((a,j)=>({a,b:ring[(j+1)%4],j})).sort((u,v)=>depth({x:u.a[0]+u.b[0],y:u.a[1]+u.b[1]} as typeof blocks[number])-depth({x:v.a[0]+v.b[0],y:v.a[1]+v.b[1]} as typeof blocks[number]));return <g key={i}>{faces.map(({a,b,j})=><polygon key={j} points={points([a,b,[...b,h],[...a,h]])} fill={j%2?'#47616b':'#354c59'} stroke="#233d48" strokeWidth=".45"/>)}<polygon points={points(top)} fill={h>60?'#91aead':s>.6?'#789398':'#607b83'} stroke="#91a6a7" strokeWidth=".55"/></g>})}</>}
 {layers[2]&&pins.map(({t,p,label})=><g key={t.id} role="button" tabIndex={0} aria-label={'Inspect '+label} transform={'translate('+p[0]+' '+p[1]+')'} onClick={()=>pick(t.id)} onDoubleClick={()=>{if(world&&t.city==='UK')openCity()}} onKeyDown={e=>{if(e.key==='Enter')pick(t.id)}} style={{cursor:'pointer'}}><path d="M0 0v-16" stroke="#dbe9d4"/><circle cy="-17" r="6" fill={selected===t.id?'#f0be78':'#9ed6ce'} stroke="#15303a" strokeWidth="2"/><rect x="9" y="-30" width={Math.min(210,label.length*6.8+14)} height="23" rx="3" fill="#14242e" stroke="#647a80"/><text x="15" y="-14" fill="#eff5ed" fontSize="12">{label}</text></g>)}</svg>
}
