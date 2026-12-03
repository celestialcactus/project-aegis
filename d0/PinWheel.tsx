import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import type {Place} from './Places'
export type WheelTarget={x:number;y:number;place:Place;objective?:number;objectiveName?:string;saved:boolean}
type Props={tasks:{id:number;title:string;mission:string;point?:number[]|null}[];target:WheelTarget;close:()=>void;act:(action:string,name?:string,note?:string,id?:number)=>void}
const polar=(r:number,a:number)=>[180+r*Math.cos(a*Math.PI/180),180+r*Math.sin(a*Math.PI/180)]
function sector(inner:number,outer:number,start:number,end:number){
 return 'M'+polar(outer,start)+' A'+outer+' '+outer+' 0 0 1 '+polar(outer,end)+' L'+polar(inner,end)+' A'+inner+' '+inner+' 0 0 0 '+polar(inner,start)+'Z'
}
export function PinWheel({tasks,target,close,act}:Props){
 const [branch,B]=useState(-1),[naming,N]=useState(''),[name,S]=useState(target.place.name==='Map pin'?'':target.place.name)
 const [note,setNote]=useState(target.place.note||''),[taskId,setTaskId]=useState(target.objective??0)
 const panel=useRef<HTMLDivElement>(null)
 const actions=['Mark','Route to','Track','Ping']
 const menus=[['Task objective','Place of interest'],['Walk','Transit','Car'],target.objective!=null?['Objective','Use as origin']:['Use as origin','Name & track'],['Single pulse','Double pulse']]
 const size=Math.min(360,window.innerWidth-8,window.innerHeight-8)
 useEffect(()=>{const prev=document.activeElement as HTMLElement
 panel.current?.querySelector<SVGElement>('g[role=button]')?.focus()
 return ()=>prev?.focus?.()},[])
 function choose(value:string){
  if(['Task objective','Place of interest','Name & track'].includes(value)){N(value);return}
  act(value)
 }
 function slice(label:string,i:number,inner:number,outer:number,start:number,end:number,click:()=>void,active=false){
  const words=label.split(' '),[x,y]=polar((inner+outer)/2,(start+end)/2)
  return <g key={label} role="button" aria-label={label} tabIndex={0} className={active?'active':''} onClick={click} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();click()}}}>
   <path d={sector(inner,outer,start,end)}/><text x={x} y={y-(words.length>1?6:0)} textAnchor="middle">{(words.length>1?[words.slice(0,-1).join(' '),words.at(-1)]:words).map((w,j)=><tspan key={j} x={x} dy={j?15:0}>{w}</tspan>)}</text></g>
 }
 return createPortal(<div className="wheelBackdrop" onPointerDown={e=>{if(e.target===e.currentTarget)close()}} onContextMenu={e=>e.preventDefault()} onKeyDown={e=>{
 if(e.key==='Escape'){e.preventDefault();if(naming)N('');else if(branch>=0){B(-1);panel.current?.querySelector<SVGElement>('g[role=button]')?.focus()}else close()}
 }}><div className="pinWheel" role="dialog" aria-label="Map actions" ref={panel} style={{width:size,height:size,left:Math.max(4,Math.min(innerWidth-size-4,target.x-size/2)),top:Math.max(4,Math.min(innerHeight-size-4,target.y-size/2))}}>
 {naming?<form onSubmit={e=>{e.preventDefault();if(naming==='Task objective'?taskId:name.trim())act(naming,name.trim()||target.place.name,note.trim(),taskId)}}><h3>{naming}</h3><small>{target.place.precision} · {target.place.point[1].toFixed(5)}, {target.place.point[0].toFixed(5)}</small>{naming==='Task objective'?<label>Task<select required autoFocus value={taskId||''} onChange={e=>setTaskId(Number(e.target.value))}><option value="">Choose task</option>{tasks.map(t=><option key={t.id} value={t.id}>{t.mission} · {t.title}</option>)}</select></label>:<><label>Place name<input maxLength={64} autoFocus required value={name} onChange={e=>S(e.target.value)}/></label><label>Place note<textarea maxLength={2000} value={note} onChange={e=>setNote(e.target.value)}/></label></>}<button type="submit">{naming==='Name & track'?'Save & track':naming==='Task objective'?'Set objective location':'Save place'}</button> <button type="button" onClick={()=>N('')}>Back</button></form>:<svg viewBox="0 0 360 360">
 {actions.map((label,i)=>slice(label,i,47,103,-134+i*90,-46+i*90,()=>B(i===branch?-1:i),branch===i))}
 <circle cx="180" cy="180" r="45"/><text x="180" y="173" textAnchor="middle">{target.objective?'Objective':target.saved?'Place':'Dropped pin'}</text><text x="180" y="192" textAnchor="middle">{(target.objectiveName||target.place.name).slice(0,14)}</text>
 {branch>=0&&menus[branch].map((label,i,arr)=>{const angle=-139+90*branch,span=98/arr.length;return slice(label,i,108,174,angle+i*span+1,angle+(i+1)*span-1,()=>choose(label))})}
 </svg>}</div></div>,document.body)
}
