import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Map as GLMap,Popup} from 'maplibre-gl'

export type WaypointRecord={id:number;title:string;country?:string;point?:number[]|null;key?:string;kind?:string;mission:string;choice?:string;note?:string}
export function photoStops(tasks:WaypointRecord[]){
 return tasks.filter(t=>t.key?.startsWith('4-') && t.point && t.choice!=='Dropped')
}
type Props={details:React.ReactNode;place?:string;anchor?:number[];inspectPlace?:()=>void;map:GLMap;task:WaypointRecord;tasks:WaypointRecord[];tracked:number|null;track:(id:number|null)=>void;note:(id:number,value:string)=>void;drop:(id:number)=>void;openBoard:()=>void;close:()=>void}
export function WaypointCard({details,place,anchor,inspectPlace,map,task,tasks,tracked,track,note,drop,openBoard,close}:Props){
 const [host]=useState(()=>document.createElement('div'))
 const [draft,setDraft]=useState(task.note||'')
 const [saved,setSaved]=useState(false)
 const location=task.point||anchor
 const closeRef=useRef(close)
 closeRef.current=close
 useEffect(()=>{
  if(!location)return
  const popup=new Popup({className:'objective-popup',offset:48,maxWidth:'300px',closeOnClick:false,focusAfterOpen:false})
   .setLngLat([location[0],location[1]]).setDOMContent(host).addTo(map)
  const dismiss=()=>closeRef.current()
  popup.on('close',dismiss)
  return ()=>{popup.off('close',dismiss);popup.remove()}
 },[map,task.id,location,host])
 const stops=photoStops(tasks)
 const index=stops.findIndex(t=>t.id===task.id)
 const next=index>=0?stops[index+1]:undefined
 const content=<section aria-label="Objective waypoint"><small>{task.mission} · {task.kind==='pinned'?'Pinned objective':'Objective'}</small>
  <h3>{task.title}</h3>{place?<button onClick={inspectPlace}>Place · {place}</button>:<small>{task.country&&!task.point?task.country+' · Country-wide':task.point?'Mapped waypoint':'Location unknown'}</small>}
  <div><button onClick={()=>track(tracked===task.id?null:task.id)}>{tracked===task.id?'Untrack objective':'Track objective'}</button> <button onClick={openBoard}>Open task</button></div>
  {next&&<p>Next planned stop · <strong>{next.title}</strong> {next.kind==='optional'&&<button onClick={()=>drop(next.id)}>Drop {next.title}</button>}</p>}
  {index>=0&&<small>Offline route preview · endpoints use nearby streets</small>}
  <label>Objective note<textarea maxLength={2000} value={draft} onChange={e=>{setDraft(e.target.value);setSaved(false)}}/></label>
  <button onClick={()=>{note(task.id,draft.trim());setDraft(draft.trim());setSaved(true)}}>Save note</button> {saved&&<small role="status">Saved</small>}
 {details}</section>;return location?createPortal(content,host):<div className="geoFloating objective-popup"><button onClick={close}>Close</button>{content}</div>
}




