import {useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Map as GLMap, Marker,LngLatBounds} from 'maplibre-gl'
import catalogue from './photo-routes.json'
import type {WaypointRecord} from './WaypointCard'

export type Mode='Walk'|'Transit'|'Car'
type Route={meters:number;legs:number[][][];board?:string;alight?:string}
const routes:Record<string,Partial<Record<Mode,Route>>>=catalogue
export function routeFor(from?:WaypointRecord,to?:WaypointRecord,mode:Mode='Walk'){
 return routes[from?.key+'/'+to?.key]?.[mode]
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
  button.title=task.title;button.onclick=e=>{e.stopPropagation();open(task.id)}
  const root=createRoot(button);root.render(tracked?<Beacon/>:<NormalWaypoint/>)
  const marker=new Marker({element:button,anchor:'bottom'}).setLngLat([task.point[0],task.point[1]]).addTo(map)
  return ()=>{marker.remove();queueMicrotask(()=>root.unmount())}
 },[map,task.id,task.point,task.title,task.choice,tracked,open])
 return null
}
export function RouteTracker({from,to,mode,change,map,route}:{from:WaypointRecord;to?:WaypointRecord;mode:Mode;change:(m:Mode)=>void;map:GLMap;route?:Route}){
 function fit(){
  if(!route)return
  const bounds=new LngLatBounds()
  for(const leg of route.legs)for(const [lng,lat] of leg)bounds.extend([lng,lat])
  map.fitBounds(bounds,{padding:map.getCanvas().width>900?{top:165,bottom:170,left:100,right:350}:65,maxZoom:17,duration:400})
 }
 return <section className="routeTracker" aria-label="Tracked route"><Beacon/><div><small>TRACKED OBJECTIVE</small><strong>{from.title}</strong>
 {to?<><p>Next · {to.title}</p><div role="group" aria-label="Route mode">{(['Walk','Transit','Car'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>change(m)}>{m}</button>)}</div>
 {route?<><small>{(route.meters/1000).toFixed(2)} km · {mode==='Transit'?'Walk + TfL bus 78':'Offline street estimate'}</small>{route.board&&<><p>{route.board} → {route.alight}</p><small>Powered by TfL Open Data · timetable unverified</small></>}<button onClick={fit}>Show route</button></>:<small>No offline route available</small>}</>:<p>No further mapped stop</p>}</div></section>
}


