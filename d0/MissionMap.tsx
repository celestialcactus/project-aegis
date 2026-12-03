import {useEffect,useRef,useState} from 'react'
import {select} from 'd3-selection'
import {zoom,zoomIdentity} from 'd3-zoom'
import {land} from './world'
export const layers=['Transport','Environment','Civil safety','Legal','Infrastructure','Emergency support','Objectives','Dependencies']
export const events=[
 {id:'A',title:'Upland weather watch',area:'Central uplands',layer:'Environment',x:357,y:74,visit:[12,14],valid:[13,15],impact:'Review a transport alternative',source:'WX–11'},
 {id:'B',title:'Metro works notice',area:'Capital district',layer:'Transport',x:360,y:77,visit:[17,18],valid:[10,11],impact:'Archive for this visit',source:'TR–04'},
 {id:'C',title:'Regional connectivity notice',area:'Western district',layer:'Infrastructure',x:353,y:74,visit:[],valid:[],impact:'Request validity and visit windows',source:'NET–07'},
 {id:'D',title:'Airport transfer notice',area:'Gateway district',layer:'Transport',x:359,y:77.7,visit:[19,19],valid:[18,20],impact:'Review an earlier departure buffer',source:'AIR–03'}
]
export function overlap(e:typeof events[number]){return !e.valid.length||!e.visit.length?'Unknown':Math.max(e.valid[0],e.visit[0])<=Math.min(e.valid[1],e.visit[1])?'Overlaps':'Expired'}
type Region={id:string;text:string;x:number;y:number;w:number;h:number}
export function MissionMap({travel,revised,confirmed,choose,active,setActive,filter}:{travel:boolean;revised:boolean;confirmed:boolean;choose:(s:string)=>void;active:string[];setActive:(s:string[])=>void;filter:string}){
 const svg=useRef<SVGSVGElement>(null),[cam,C]=useState(zoomIdentity),[menu,U]=useState(false)
 useEffect(()=>{const root=select(svg.current!),z=zoom<SVGSVGElement,unknown>().extent([[0,0],[720,300]]).scaleExtent([.9,65]).on('zoom',e=>C(e.transform));root.call(z).call(z.transform,travel?zoomIdentity.translate(360,150).scale(32).translate(-357,-74.5):zoomIdentity.translate(0,-10));return()=>{root.on('.zoom',null)}},[travel])
 const regions:Region[]=travel?(confirmed?events.filter(e=>active.includes(e.layer)&&(filter==='All windows'||overlap(e)===filter)).map(e=>({...e,text:e.area,w:1.4,h:.75})):[]):[
 ...(active.includes('Objectives')?[{id:'US',text:'US · eligibility review',x:161,y:104,w:18,h:8},{id:'UK',text:'UK · status unknown',x:356,y:73,w:3,h:4}]:[]),
 ...(revised&&active.includes('Dependencies')?[{id:'ID',text:'Indonesia · unassessed',x:595,y:184,w:19,h:4}]:[])]
 if(travel&&confirmed&&filter==='All windows'){
  for(const [layer,id,text,x,y] of [['Objectives','O–T6','Departure fallback',359,78.4],['Dependencies','D–T2','Transfer timing',358,77.4]] as const){
   if(active.includes(layer))regions.push({id,text,x,y,w:.8,h:.35})
  }
 }
 return <div className="missionmap"><div className="mapframe"><svg ref={svg} aria-label="Mission geography" viewBox="0 0 720 300" onContextMenu={e=>{e.preventDefault();U(true)}}><g transform={cam.toString()}><rect x="-720" y="-360" width="2160" height="1080" fill="#172d28"/><path d={land} fill="#59715f" stroke="#8ca690" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>{regions.map((r,i)=><g key={r.id} role="button" aria-label={r.text} tabIndex={0} onClick={()=>choose(r.id)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(r.id)}}}><rect x={r.x-r.w/2} y={r.y-r.h/2} width={r.w} height={r.h} fill={i%2?'#99cbb1':'#e3c087'} opacity=".9"/><g transform={'translate('+r.x+' '+r.y+') scale('+1/cam.k+')'}> {travel?<><path d={'M0 0l'+(i%2?-16:16)+' '+(i-2)*9} stroke="#e1e7db" fill="none"/><text x={i%2?-18:18} y={(i-2)*9} textAnchor={i%2?'end':'start'}>{r.id}</text></>:<text x="6" y="-8">{r.text}</text>}</g></g>)}</g></svg><button className="layersTrigger" aria-expanded={menu} onClick={()=>U(!menu)}>Layers</button>{menu&&<div className="atlasMenu" style={{right:6,top:46}} onKeyDown={e=>{if(e.key==='Escape')U(false)}}>{(travel?layers:['Objectives','Dependencies']).map(l=><label key={l}><input type="checkbox" checked={active.includes(l)} onChange={()=>setActive(active.includes(l)?active.filter(v=>v!==l):[...active,l])}/>{l}</label>)}<button onClick={()=>U(false)}>Done</button></div>}</div><small>{travel?'REGIONAL EXTENTS · SCHEMATIC AREAS':'JURISDICTION INDEX · SCHEMATIC AREAS'}　/　Drag to pan · Scroll to zoom</small></div>
}
