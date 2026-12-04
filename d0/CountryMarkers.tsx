import {useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import {Marker,type Map as GLMap} from 'maplibre-gl'
import {projectCountries} from './projects.js'
import type {WaypointRecord} from './WaypointCard'

// Cartographic label anchors are display-only. Objective geometry stays empty.
const anchors:Record<string,[number,number]>={Indonesia:[117,-2],UK:[-3,55],US:[-100,39]}
type CountryTask=WaypointRecord & {city?:string}
type MarkerProps={tracked?:CountryTask;map:GLMap;project:string;tasks:WaypointRecord[];open:(id:number)=>void;openProject:(name:string)=>void}
export function CountryMarkers({map,project,tasks,open,openProject,tracked,allTasks}:MarkerProps & {allTasks:CountryTask[]}){
 const groups=new Map<string,WaypointRecord[]>()
 for(const task of tasks){
  if(task.point||!task.country||!anchors[task.country])continue
  const group=groups.get(task.country)
  if(group)group.push(task)
  else groups.set(task.country,[task])
 }
 const countries=projectCountries[project]||[]
 for(const country of countries)if(!groups.has(country)&&anchors[country])groups.set(country,[])
 return <>{Array.from(groups,([country,items])=><CountryMarker showTrackedAction={!!tracked?.point&&tasks.some(t=>t.id===tracked.id)} tracked={(tracked?.country||tracked?.city)===country?tracked:undefined} key={country} totals={allTasks.filter(t=>(t.country||t.city)===country)} map={map} project={project} openProject={openProject} inScope={countries.includes(country)} country={country} tasks={items} open={open}/>)}</>
}
function CountryMarker({map,country,project,inScope,tasks,open,openProject,tracked,totals,showTrackedAction}:MarkerProps & {showTrackedAction:boolean;totals:CountryTask[];country:string;inScope:boolean}){
 const [host]=useState(()=>document.createElement('div'))
 const [expanded,setExpanded]=useState(false)
 const missions=new Set(totals.map(t=>t.mission)).size
 const relatedProjects=Object.keys(projectCountries).filter(name=>name!==project&&projectCountries[name].includes(country))
 const projects=inScope?[project,...relatedProjects]:relatedProjects
 useEffect(()=>{
  const marker=new Marker({element:host,className:'countryMarkerHost'}).setLngLat(anchors[country]).addTo(map)
  function dismiss(e:PointerEvent){if(!host.contains(e.target as Node))setExpanded(false)}
  document.addEventListener('pointerdown',dismiss)
  return ()=>{marker.remove();document.removeEventListener('pointerdown',dismiss)}
 },[map,country,host])
 // Move only the label content; the MapLibre host remains at its geographic anchor.
 useEffect(()=>{
  const label=host.querySelector<HTMLElement>('.countryMarker')!
  function layout(){
   const beacon=map.getContainer().querySelector<HTMLElement>('.waypointBeacon.tracked')
   let offset=0
   if(beacon?.getClientRects().length){
    const pin=beacon.getBoundingClientRect()
    const name=beacon.querySelector('.trackedMapName')?.getBoundingClientRect()||pin
    const anchor=host.getBoundingClientRect()
    const menu=label.querySelector<HTMLElement>('.countryObjectives')
    const width=Math.max(anchor.width,menu?.offsetWidth||0)
    const left=(anchor.left+anchor.right-width)/2, right=left+width
    const bottom=anchor.top+(menu?menu.offsetTop+menu.offsetHeight:anchor.height)
    const gap=10
    if(anchor.top<Math.max(pin.bottom,name.bottom)+gap && bottom>Math.min(pin.top,name.top)-gap &&
       left<Math.max(pin.right,name.right)+gap && right>Math.min(pin.left,name.left)-gap){
     const east=Math.ceil(Math.max(pin.right,name.right)+gap-left)
     const west=Math.floor(Math.min(pin.left,name.left)-gap-right)
     const viewport=map.getContainer().getBoundingClientRect()
     offset=(right+east<=viewport.right || left+west<viewport.left)?east:west
    }
   }
   label.style.transform=offset?'translateX('+offset+'px)':''
  }
  layout()
  const frame=requestAnimationFrame(layout)
  map.on('render',layout)
  return ()=>{cancelAnimationFrame(frame);map.off('render',layout)}
 },[host,map,tasks,expanded])
 return createPortal(<div className="countryMarker" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape'){setExpanded(false);host.querySelector('button')?.focus()}}}>
 <button className="countryLabel" data-country={country} aria-expanded={expanded} onClick={()=>setExpanded(!expanded)} onContextMenu={e=>{e.preventDefault();setExpanded(true)}}>
 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/></svg>
 <span><strong>{country}</strong>{inScope&&<small>{project} · Project scope</small>}<small>{missions} {missions===1?'mission':'missions'} · {totals.length} {totals.length===1?'objective':'objectives'}</small>{tracked&&<small className="countryTrackedName">◆ {tracked.title}</small>}</span></button>
 {expanded&&<div className="countryObjectives" role="group" aria-label={country+' objectives'}>{tracked&&showTrackedAction&&<button className="countryTracked" onClick={()=>{setExpanded(false);open(tracked.id)}}>Inspect {tracked.title}</button>}{tasks.map(t=><button key={t.id} onClick={()=>{setExpanded(false);open(t.id)}}>{t.title}</button>)}{projects.map(name=><button className="countryProject" key={name} onClick={()=>{setExpanded(false);openProject(name)}}>Open {name} overview</button>)}</div>}</div>,host)
}
