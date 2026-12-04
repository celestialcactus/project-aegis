import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import type {Place} from './Places'
export type WheelTarget={x:number;y:number;place:Place;objective?:number;objectiveName?:string;saved:boolean;choices?:WheelTarget[]}
type Props={chooseTarget:(t:WheelTarget)=>void;followed:boolean;branches:string[];activeBranch:string;manage:(a:string,id:number,title:string,note:string,branch:string)=>void;tasks:{key?:string;note?:string;id:number;title:string;mission:string;point?:number[]|null}[];target:WheelTarget;close:()=>void;act:(action:string,name?:string,note?:string,id?:number)=>void}
const polar=(r:number,a:number)=>[180+r*Math.cos(a*Math.PI/180),180+r*Math.sin(a*Math.PI/180)]
function sector(inner:number,outer:number,start:number,end:number){
 return 'M'+polar(outer,start)+' A'+outer+' '+outer+' 0 0 1 '+polar(outer,end)+' L'+polar(inner,end)+' A'+inner+' '+inner+' 0 0 0 '+polar(inner,start)+'Z'
}
export function PinWheel({chooseTarget,followed,branches,activeBranch,manage,tasks,target,close,act}:Props){
 const [branch,B]=useState(-1),[naming,N]=useState(''),[name,S]=useState(target.place.name==='Map pin'?'':target.place.name)
 const [note,setNote]=useState(target.place.note||''),[taskId,setTaskId]=useState(target.objective??0)
 const [branchName,setBranchName]=useState(activeBranch),[title,setTitle]=useState(''),[taskNote,setTaskNote]=useState('')
 function selectTask(id:number){setTaskId(id);const t=tasks.find(t=>t.id===id);setTitle(t?.title||'');setTaskNote(t?.note||'')}
 const selected=tasks.find(t=>t.id===taskId)
 const panel=useRef<HTMLDivElement>(null)
 const isObjective=target.objective!=null
 const isPlace=target.saved&&!isObjective
 const actions=isPlace?['Mark','Edit','Move',followed?'Untrack':'Track','Remove']:isObjective?['Edit','Move pin','Delete']:['Mark','Route to','Track','Ping']
 const menus=[[...['Task objective','Place of interest'],...(target.saved||target.objective?['Manage']:[])],['Walk','Transit','Car'],target.objective!=null?['Objective','Use as origin']:['Use as origin','Name & track'],['Single pulse','Double pulse']]
 const size=Math.min(360,window.innerWidth-8,window.innerHeight-8)
 useEffect(()=>{const prev=document.activeElement as HTMLElement
 panel.current?.querySelector<HTMLElement>('g[role=button],button')?.focus()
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
 {target.choices?<section className="mapHitList" aria-label="Choose map item"><header><h3>At this location</h3><button aria-label="Close chooser" onClick={close}>×</button></header>{target.choices.map(item=><button key={item.objective?'task-'+item.objective:item.place.id} onClick={()=>chooseTarget(item)}><small>{item.objective?'Task objective':'Place of interest'}</small><strong>{item.objectiveName||item.place.name}</strong></button>)}</section>:naming==='Task objective'||naming==='Create task'?<form className="taskLocationForm" onSubmit={e=>{
 e.preventDefault()
 if(naming==='Create task'){if(title.trim())manage('Create task',0,title.trim(),taskNote.trim(),branchName)}
 else if(taskId)act('Task objective',target.place.name,target.place.note,taskId)
 }}>
 <header><h3>Task objective</h3><button type="button" aria-label="Close task dialog" onClick={close}>×</button></header>
 <div className="locationSummary"><b>{target.place.name}</b><small>{target.place.point[1].toFixed(5)}, {target.place.point[0].toFixed(5)}</small></div>
 <div role="group" aria-label="Task source" className="taskSource"><button type="button" aria-pressed={naming==='Task objective'} onClick={()=>N('Task objective')}>Use existing</button><button type="button" aria-pressed={naming==='Create task'} onClick={()=>N('Create task')}>Create new task</button></div>
 {naming==='Create task'?<><label>Task title<input autoFocus required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Mission<select value={branchName} onChange={e=>setBranchName(e.target.value)}>{branches.map(b=><option key={b}>{b}</option>)}</select></label><label>Note (optional)<textarea maxLength={2000} value={taskNote} onChange={e=>setTaskNote(e.target.value)}/></label></>:<label>Existing task<select autoFocus required value={taskId||''} onChange={e=>setTaskId(Number(e.target.value))}><option value="">Choose task</option>{tasks.map(t=><option key={t.id} value={t.id}>{t.mission} · {t.title}</option>)}</select></label>}
 <footer><button type="button" onClick={close}>Cancel</button><button className="commitAction" disabled={naming==='Create task'?!title.trim():!taskId} type="submit">{naming==='Create task'?'Create task':'Set objective location'}</button></footer>
 </form>:naming?<form className="mapActionForm" onSubmit={e=>{
 e.preventDefault()
 if(naming==='Delete objective'||naming==='Remove place pin'){manage(naming,taskId,'','',branchName);return}
 if(naming==='Update objective'){if(title.trim())manage(naming,taskId,title.trim(),taskNote.trim(),branchName);return}
 if(name.trim())act(naming,name.trim(),note.trim(),taskId)
 }}>
 <h3>{naming==='Remove place pin'?'Remove place?':naming==='Delete objective'?'Delete objective?':naming}</h3>
 {naming==='Delete objective'||naming==='Remove place pin'?<><b>{naming==='Delete objective'?selected?.title:target.place.name}</b><p>{naming==='Delete objective'?'This deletes the task and its dependency links.':'This removes the POI from your atlas. Tasks with waypoints here keep their coordinates.'}</p></>:naming==='Update objective'?<><label>Task title<input autoFocus required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Task note<textarea maxLength={2000} value={taskNote} onChange={e=>setTaskNote(e.target.value)}/></label></>:<>
 <small>{target.place.point[1].toFixed(5)}, {target.place.point[0].toFixed(5)}</small><label>Place name<input required autoFocus maxLength={64} value={name} onChange={e=>S(e.target.value)}/></label><label>Note (optional)<textarea maxLength={2000} value={note} onChange={e=>setNote(e.target.value)}/></label></>}
 <footer><button type="button" onClick={close}>Cancel</button><button type="submit">{naming==='Remove place pin'?'Remove place':naming==='Delete objective'?naming:naming==='Update objective'||naming==='Edit place'?'Save changes':naming==='Name & track'?'Save & track':'Save place'}</button></footer></form>:<svg viewBox="0 0 360 360">
 {isPlace?actions.map((label,i)=>slice(label,i,47,110,-125+i*72,-55+i*72,()=>{
 if(label==='Mark')B(branch===0?-1:0)
 else if(label==='Edit')N('Edit place')
 else if(label==='Remove')N('Remove place pin')
 else act(label==='Move'?'Move place':'Toggle place tracking')
 },i===branch)):isObjective?actions.map((label,i)=>slice(label,i,47,108,-149+i*120,-31+i*120,()=>{
 selectTask(target.objective!)
 if(label==='Move pin')act(label)
 else N(label==='Edit'?'Update objective':'Delete objective')
 })):actions.map((label,i)=>slice(label,i,47,103,-134+i*90,-46+i*90,()=>B(i===branch?-1:i),branch===i))}
 <circle cx="180" cy="180" r="45"/><text x="180" y="173" textAnchor="middle">{target.objective?'Objective':target.saved?'Place':'Dropped pin'}</text><text x="180" y="192" textAnchor="middle">{(target.objectiveName||target.place.name).slice(0,14)}</text>
 {isPlace&&branch===0&&slice('Task objective',0,115,174,-124,-56,()=>choose('Task objective'))}
 {!isPlace&&branch>=0&&menus[branch].map((label,i,arr)=>{const angle=-139+90*branch,span=98/arr.length;return slice(label,i,108,174,angle+i*span+1,angle+(i+1)*span-1,()=>choose(label))})}
 </svg>}</div></div>,document.body)
}
