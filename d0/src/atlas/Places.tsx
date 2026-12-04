import {useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import {Marker,type Map as GLMap} from 'maplibre-gl'
import {travelTasks} from '../../travel.js'

export type Place={project?:string;mission?:string;id:string;name:string;point:[number,number];precision:string;note?:string;links:string[]}
export const places:Place[]=[
 {id:'hanger-lane',name:'Hanger Lane',point:[-.292,51.53],precision:'Area reference · hotel position unverified',links:['2-1','3-0','3-6','4-0','4-6']},
 {id:'monument',name:'The Monument',point:[-.0859,51.51],precision:'Approximate landmark location',links:[]},
 ...travelTasks.filter(t=>t.point).map(t=>({id:t.title.toLowerCase().replaceAll(' ','-'),name:t.title,point:t.point as [number,number],precision:'Approximate landmark location',links:[t.key]}))
]
export function PlaceBadge({map,place,shared,tracked,ping,open}:{map:GLMap;place:Place;shared:boolean;tracked:boolean;ping:boolean;open:(p:Place)=>void}){
 const [host]=useState(()=>document.createElement('div'))
 useEffect(()=>{
  const marker=new Marker({element:host,offset:shared?[20,-16]:[0,0]}).setLngLat(place.point).addTo(map)
  return ()=>{marker.remove()}
 },[map,place,shared,host])
 return createPortal(<button data-place={place.id} className={'placeBadge'+(tracked?' followed':'')+(ping?' pinging':'')} aria-label={'Inspect place '+place.name} title={place.name} onClick={e=>{e.stopPropagation();open(place)}}>
 <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><path d="M10 18s6-6.3 6-11a6 6 0 1 0-12 0c0 4.7 6 11 6 11Z" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="10" cy="7" r="2" fill="currentColor"/></svg></button>,host)
}
