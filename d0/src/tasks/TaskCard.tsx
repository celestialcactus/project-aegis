import type {Approval} from '../intelligence/PrincetonReview'
import '../../priority-flag.js'
import {pathways} from '../../projects.js'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'

type Sub={id:string;title:string;done:boolean;owner:string;priority:string}
type Doc={id:string;name:string}
export type CardFields={description?:string;priority?:string;comments?:string[];subs?:Sub[];docs?:Doc[];related?:string[]}
type Item=CardFields&{id:number;mission:string;title:string;state:string;deps:number[];criterion:string}
type Props={approval?:Approval;openRecord:()=>void;tracked:boolean;toggleTrack:()=>void;task:Item;items:Item[];project:string;states:string[];message:string;save:(id:number,p:Partial<Item>)=>void;move:(id:number,state:string)=>void;close:()=>void}
async function fileStore(id:string,file?:File):Promise<File>{
 const db=await new Promise<IDBDatabase>((ok,fail)=>{const req=indexedDB.open('aegis.task.files',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)})
 return new Promise((ok,fail)=>{const tx=db.transaction('files',file?'readwrite':'readonly'),store=tx.objectStore('files'),req=file?store.put(file,id):store.get(id);tx.oncomplete=()=>{db.close();ok(file||req.result)};tx.onabort=()=>{db.close();fail(tx.error)}})
}
declare global {interface Window {aegisPriority:{flag:(label:string)=>HTMLSpanElement;levels:string[][]}}}
function Flag({value='',change,label}:{value?:string;change:(v:string)=>void;label:string}){
 const host=useRef<HTMLSpanElement>(null),onChange=useRef(change)
 onChange.current=change
 useLayoutEffect(()=>{
  const picker=window.aegisPriority.flag(label),select=picker.querySelector('select')!
  host.current!.replaceChildren(picker)
  select.onchange=()=>{const i=select.selectedIndex;onChange.current(i?'P'+(i-1)+' '+select.value:'')}
  return ()=>picker.remove()
 },[label])
 useLayoutEffect(()=>{
  const select=host.current!.querySelector('select')!
  select.value=value.replace(/^P[0-3] /,'')
  const color=window.aegisPriority.levels[select.selectedIndex]?.[2]
  select.parentElement!.style.color=color||''
  select.parentElement!.dataset.empty=String(!select.value)
 },[label,value])
 return <span ref={host}/>
}
export function TaskCard({approval,openRecord,tracked,toggleTrack,task:t,items,states,project,save,move,message,close}:Props){
 const dialog=useRef<HTMLDialogElement>(null),[draft,setDraft]=useState(''),[priority,setPriority]=useState(''),[owner,setOwner]=useState('Me'),[comment,setComment]=useState(''),[mode,setMode]=useState(''),[kind,setKind]=useState('Tasks'),[query,setQuery]=useState(''),[notice,N]=useState('')
 useEffect(()=>{dialog.current?.showModal()},[])
 const subs=t.subs||[],related=t.related||[],docs=items.flatMap(i=>i.docs||[]),others=items.filter(i=>i.id!==t.id)
 const paths=Object.entries(pathways).filter(([,missions])=>missions.includes(t.mission)).map(([name])=>name)
 const patch=(p:Partial<Item>)=>save(t.id,p)
 const updateSub=(id:string,p:Partial<Sub>)=>patch({subs:subs.map(s=>s.id===id?{...s,...p}:s)})
 const catalog=[...others.map(i=>({key:'task-'+i.id,title:i.title})),...docs.map(d=>({key:'doc-'+d.id,title:d.name}))]
 function link(key:string){
 if(mode==='Related'){patch({related:[...new Set([...related,key])]})}
 else{const other=others.find(i=>'task-'+i.id===key)!;const [dependent,required]=mode==='Blocks'?[other,t]:[t,other]
 const pending=[required.id],seen=new Set<number>();while(pending.length){const n=pending.pop()!;if(n===dependent.id){N('That link would create a cycle.');return}if(!seen.has(n)){seen.add(n);pending.push(...(items.find(i=>i.id===n)?.deps||[]))}}
 if(dependent.state==='Done'&&required.state!=='Done'){N('Reopen the completed task before adding this prerequisite.');return}save(dependent.id,{deps:[...new Set([...dependent.deps,required.id])]})}
 setMode('');N('')
 }
 async function download(d:Doc){try{const file=await fileStore(d.id);const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=d.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch{N('File unavailable in this browser.')}}
 const latest=useRef(items);latest.current=items
 return <dialog ref={dialog} className="taskSheet" aria-label={t.title} onClose={close} onClick={e=>{
 if(e.target!==e.currentTarget)return
 const r=e.currentTarget.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)close()
 }}><header><span>{project}　/　Mission: {t.mission}</span><button className="sheetTrack" aria-pressed={tracked} onClick={toggleTrack}>{tracked?"Untrack objective":"Track objective"}</button><small className="planned">✧　Task assistant · Planned</small><button onClick={close} aria-label="Close task">×</button></header><div className="sheetGrid"><section><small className="sheetEyebrow">OBJECTIVE　·　{paths.length?"RESEARCH":"MISSION"}</small><h2>{t.title}</h2><div className="sheetProps"><label>Status <select value={t.state} onChange={e=>move(t.id,e.target.value)}>{states.map(v=><option key={v}>{v}</option>)}</select></label> <label>Priority <Flag value={t.priority} change={priority=>patch({priority})} label="Task priority"/></label><div>Mission <span>{t.mission}</span></div><div>Linked pathways <span>{paths.join("　·　")||"None linked"}</span></div></div><label className="sheetDescription">Description<textarea value={t.description??t.criterion} onChange={e=>patch({description:e.target.value})}/></label>
 <h3 className="sheetSubhead">Subtasks <small>{subs.filter(s=>!s.done).length} open · {subs.filter(s=>!s.done&&s.owner==='Me').length} for me　<progress max={Math.max(1,subs.length)} value={subs.filter(s=>s.done).length}/></small></h3>
 <details><summary>Add subtask</summary><form onSubmit={e=>{e.preventDefault();if(!draft.trim())return;patch({subs:[...subs,{id:crypto.randomUUID(),title:draft.trim(),owner,priority,done:false}]});setDraft('');setPriority('');e.currentTarget.closest('details')!.open=false}}><input aria-label="Subtask name" required value={draft} onChange={e=>setDraft(e.target.value)}/><select aria-label="New subtask assignee" value={owner} onChange={e=>setOwner(e.target.value)}><option>Me</option><option>Unassigned</option></select><Flag value={priority} change={setPriority} label="New subtask priority"/><button type="button" onClick={e=>{setDraft('');setPriority('');e.currentTarget.closest('details')!.open=false}}>Cancel</button><button>Save</button></form></details>
 {subs.length>0&&<div className="subTaskRow sheetColumns"><span>Name</span><span>Assignee</span><span>Priority</span></div>}
 {subs.map(s=><div className="subTaskRow" key={s.id}><label><input type="checkbox" checked={s.done} onChange={e=>updateSub(s.id,{done:e.target.checked})}/> {s.title}</label><select aria-label="Assignee" value={s.owner} onChange={e=>updateSub(s.id,{owner:e.target.value})}><option>Me</option><option>Unassigned</option></select><Flag value={s.priority} label={'Priority for '+s.title} change={priority=>updateSub(s.id,{priority})}/></div>)}
 <details className="sheetLinks"><summary><span aria-hidden="true">↗　</span>Relate items or link a dependency</summary>{!mode&&['Related','Blocked by','Blocks'].map(m=><button key={m} onClick={()=>{setMode(m);setQuery('');setKind('Tasks');N('')}}>{m==='Related'?'Relate a task or doc ›':m==='Blocked by'?'This task is blocked by... ›':'This task blocks... ›'}</button>)}{mode&&<div><button onClick={()=>setMode('')}>‹ Back</button> <strong>{mode==='Related'?'Relate a task or doc':mode==='Blocked by'?'This task is blocked by':'This task blocks'}</strong><input autoFocus aria-label="Search items" placeholder="Search by name or ID" value={query} onChange={e=>setQuery(e.target.value)}/>{mode==='Related'&&['Tasks','Docs'].map(k=><button key={k} aria-pressed={k===kind} onClick={()=>setKind(k)}>{k}</button>)}<div className="sheetResults">{catalog.filter(o=>o.key.startsWith(kind==='Docs'?'doc-':'task-')&&(o.title+' '+o.key).toLowerCase().includes(query.toLowerCase())).map(o=><button key={o.key} disabled={mode==='Related'&&related.includes(o.key)} onClick={()=>link(o.key)}>{o.title}</button>)}</div></div>}</details>
 {related.length>0&&<details open><summary>Related · {related.length}</summary>{related.map(key=><div key={key}>{catalog.find(o=>o.key===key)?.title||'Unavailable item'} <button onClick={()=>patch({related:related.filter(k=>k!==key)})}>Unlink</button></div>)}</details>}
 {others.filter(o=>o.deps.includes(t.id)||t.deps.includes(o.id)).map(o=>{const after=t.deps.includes(o.id),d=after?t:o;return <div key={o.id}>{after?'Blocked by':'Blocks'} · {o.title} <button onClick={()=>save(d.id,{deps:d.deps.filter(id=>id!==(after?o.id:t.id))})}>Unlink</button></div>})}
 <div className="sheetMaterial"><h3>Linked material</h3><button onClick={()=>dialog.current?.querySelector<HTMLInputElement>('input[type=file]')?.click()}>＋ Attach file</button></div>{approval&&<div className="approvalAddition"><small>{approval.link.relation} · Approved event</small><br/><button onClick={openRecord}>{approval.event.title} ↗</button>{approval.watch&&<p><b>Pathway watch</b> · {approval.watch.title}</p>}</div>}<input hidden aria-label="Attach file" type="file" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;const id=crypto.randomUUID();try{await fileStore(id,file);const current=latest.current.find(i=>i.id===t.id);if(current)save(t.id,{docs:[...(current.docs||[]),{id,name:file.name}]})}catch{N('Could not save the attachment locally.')}}}/>{t.docs?.map(d=><button className="sheetDoc" key={d.id} onClick={()=>download(d)}>{d.name}</button>)}
 <p role="status">{notice||message}</p></section>
 <section className="sheetDiscussion"><h3>Discussion</h3>{approval?.receipt&&<div className="approvalAddition"><small>Approval history · Operator · {new Date(approval.approvedAt).toLocaleString()}</small><p>{approval.receipt}</p><button onClick={openRecord}>View approved context ↗</button></div>}{t.comments?.map((c,i)=><p key={i}><small>Me</small><br/>{c}</p>)}<form onSubmit={e=>{e.preventDefault();if(comment.trim()){patch({comments:[...(t.comments||[]),comment.trim()]});setComment('')}}}><textarea aria-label="Task comment" placeholder="Add a task comment" value={comment} onChange={e=>setComment(e.target.value)}/><button>Post comment</button></form></section></div></dialog>
}
