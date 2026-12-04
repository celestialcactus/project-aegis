import {useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import {Marker,type Map as GLMap} from 'maplibre-gl'
import type {WaypointRecord} from './WaypointCard'

// Cartographic label anchors are display-only. Objective geometry stays empty.
const anchors:Record<string,[number,number]>={Indonesia:[117,-2],UK:[-3,55],US:[-100,39]}
export function CountryMarkers({map,tasks,open}:{map:GLMap;tasks:WaypointRecord[];open:(id:number)=>void}){
 const groups=new Map<string,WaypointRecord[]>()
 for(const task of tasks){
  if(task.point||!task.country||!anchors[task.country])continue
  const group=groups.get(task.country)
  if(group)group.push(task)
  else groups.set(task.country,[task])
 }
 return <>{Array.from(groups,([country,items])=><CountryMarker key={country} map={map} country={country} tasks={items} open={open}/>)}</>
}
function CountryMarker({map,country,tasks,open}:{map:GLMap;country:string;tasks:WaypointRecord[];open:(id:number)=>void}){
 const [host]=useState(()=>document.createElement('div'))
 const [expanded,setExpanded]=useState(false)
 useEffect(()=>{
  const marker=new Marker({element:host}).setLngLat(anchors[country]).addTo(map)
  function dismiss(e:PointerEvent){if(!host.contains(e.target as Node))setExpanded(false)}
  document.addEventListener('pointerdown',dismiss)
  return ()=>{marker.remove();document.removeEventListener('pointerdown',dismiss)}
 },[map,country,host])
 return createPortal(<div className="countryMarker" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape'){setExpanded(false);host.querySelector('button')?.focus()}}}>
 <button className="countryLabel" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)} onContextMenu={e=>{e.preventDefault();setExpanded(true)}}>
 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/></svg>
 <span><strong>{country}</strong><small>Country scope · {tasks.length} {tasks.length===1?'objective':'objectives'}</small></span></button>
 {expanded&&<div className="countryObjectives" role="group" aria-label={country+' objectives'}>{tasks.map(t=><button key={t.id} onClick={()=>{setExpanded(false);open(t.id)}}>{t.title}</button>)}</div>}</div>,host)
}
