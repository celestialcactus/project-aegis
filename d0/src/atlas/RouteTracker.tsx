import poiCatalogue from '../../poi-routes.json'
import {useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Map as GLMap, Marker,LngLatBounds} from 'maplibre-gl'
import catalogue from '../../photo-routes.json'
import type {WaypointRecord} from './WaypointCard'

export type Mode='Walk'|'Transit'|'Car'
export type Route={snap?:[number,number];rail?:boolean;railFirst?:boolean;description?:string;meters:number;legs:number[][][];board?:string;alight?:string}
const routes:Record<string,Partial<Record<Mode,Route|null>>>={...catalogue,...poiCatalogue}
export function routeFor(from?:WaypointRecord,to?:WaypointRecord,mode:Mode='Walk'){
 return lookupRoute(from?.key,to?.key,mode)
}
export function lookupRoute(from:string|undefined,to:string|undefined,mode:Mode){
 return routes[from+'/'+to]?.[mode]||undefined
}
export function fitRoute(map:GLMap,route?:Route){
 if(!route)return
 const bounds=new LngLatBounds()
 for(const leg of route.legs)for(const [lng,lat] of leg)bounds.extend([lng,lat])
 const w=map.getContainer().clientWidth,h=map.getContainer().clientHeight
 map.fitBounds(bounds,{padding:{top:Math.min(150,h*.2),bottom:Math.min(160,h*.22),left:Math.min(60,w*.08),right:w>900?350:Math.min(65,w*.1)},maxZoom:17,duration:400})
}
export function Beacon(){
 return <svg aria-hidden="true" width="36" height="50" viewBox="0 0 36 50" fill="none"><path d="M18 2 34 18 27 29 18 47 9 29 2 18Z" fill="#142a34" stroke="#ffe1a0" strokeWidth="2.5"/><path d="m18 9 10 10-10 11L8 19Z" fill="#ffd081"/><path d="m18 15 4 4-4 4-4-4Z" fill="#263f45"/><path d="m14 33 4 7 4-7" stroke="#ffd081" strokeWidth="2"/></svg>
}
function NormalWaypoint(){
 return <svg aria-hidden="true" width="31" height="48" viewBox="0 0 32 50" fill="none">
  <path d="M16 1a14 14 0 0 1 12 21l-12 6-12-6A14 14 0 0 1 16 1Zm0 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z" fill="currentColor" fillRule="evenodd"/>
  <path d="m11 11 5 5 5-5-5 10Z M4 26l12 6 12-6-4 9-8 4-8-4Z M10 39l6 3 6-3-6 11Z" fill="currentColor"/>
 </svg>
}
export function BeaconMarker({map,task,tracked,open}:{map:GLMap;task:WaypointRecord;tracked:boolean;open:(id:number)=>void}){
 useEffect(()=>{
  if(!task.point)return
  const button=document.createElement('button')
  button.className='waypointBeacon '+(tracked?'tracked':task.choice==='Dropped'?'dropped':'normal')
  button.setAttribute('aria-label','Inspect '+(tracked?'tracked objective ':'objective ')+task.title)
  button.dataset.objective=String(task.id);button.title=task.title;button.onclick=e=>{e.stopPropagation();open(task.id)}
  const root=createRoot(button);root.render(tracked?<><Beacon/><span className="trackedMapName">{task.title}</span></>:<NormalWaypoint/>)
  const marker=new Marker({element:button,anchor:'bottom'}).setLngLat([task.point[0],task.point[1]]).addTo(map)
  return ()=>{marker.remove();queueMicrotask(()=>root.unmount())}
 },[map,task.id,task.point,task.title,task.choice,tracked,open])
 return null
}
export function RouteTracker({from,to,mode,change,map,route,placeView,controls}:{from:string;to?:string;mode:Mode;change:(m:Mode)=>void;map:GLMap;route?:Route;placeView:boolean;controls:React.ReactNode}){
 return <section className="routeTracker" aria-label="Tracked route"><Beacon/><div>{controls}<small>{placeView?'START · TRACKED POI':'TRACKED OBJECTIVE'}</small><strong>{from}</strong>
 {to?<><p>{placeView?'Destination':'Next'} · {to}</p><div role="group" aria-label="Route mode">{(['Walk','Transit','Car'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>change(m)}>{m}</button>)}</div>
 {route?<>{route.description?<><p>{route.description}</p><small>Rail shown station to station · timetable unverified · Powered by TfL Open Data</small></>:<small>{(route.meters/1000).toFixed(2)} km · {mode==='Transit'?'Walk + TfL bus 78':'Offline street estimate'}</small>}{route.snap&&<small>Street access · {route.snap[0]} m from start, {route.snap[1]} m from destination</small>}{route.board&&<><p>{route.board} → {route.alight}</p><small>Powered by TfL Open Data · timetable unverified</small></>}<button onClick={()=>fitRoute(map,route)}>Show route</button></>:<small>{from===to?'Already at destination':'No offline '+mode.toLowerCase()+' route for this pair'}</small>}</>:<p>{placeView?'Choose a destination':'No further mapped stop'}</p>}</div></section>
}


