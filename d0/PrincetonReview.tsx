import {useEffect,useRef,useState} from 'react'
import type {AtlasEvent} from './AtlasEvents'

export const watchTitle='Possible interruption during the U.S. immigration pathway'
export const assessment='An enforcement encounter could interrupt work, travel or residence planning. The Princeton report documents one encounter. Personal likelihood is unknown.'
const watchQuestion='Could corroborated enforcement developments disrupt the planned route to shared residence?'
const relation='Pathway planning context'
export type Approval={
 id:string;revision:1;approvedAt:string;event:AtlasEvent;assessment:string;
 link:{taskKey:string;relation:string};watch:{pathway:string;title:string;question:string}|null;receipt:string|null
}
const recordId='princeton-release-order'
function access(candidate?:Approval):Promise<Approval|undefined>{
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('aegis.local-corpus',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('events',{keyPath:'id'})
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('events',candidate?'readwrite':'readonly'),store=tx.objectStore('events')
   let record:Approval|undefined
   const read=store.get(recordId)
   read.onsuccess=()=>{record=read.result;if(!record&&candidate){store.add(candidate);record=candidate}}
   tx.oncomplete=()=>{db.close();resolve(record)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
export function usePrincetonApproval(){
 const [record,setRecord]=useState<Approval>()
 useEffect(()=>{let active=true;const load=()=>access().then(value=>{if(active&&value)setRecord(value)}).catch(()=>{});load();window.addEventListener('focus',load);return ()=>{active=false;window.removeEventListener('focus',load)}},[])
 async function approve(event:AtlasEvent,watch:boolean,note:boolean){
  const saved=await access({id:recordId,revision:1,approvedAt:new Date().toISOString(),event,assessment,link:{taskKey:'research-worker',relation},
   watch:watch?{pathway:'US skilled-worker visa',title:watchTitle,question:watchQuestion}:null,receipt:note?receiptText(watch):null})
  setRecord(saved)
 }
 return {record,approve}
}
function receiptText(watch:boolean){return 'Linked the Princeton release order as pathway planning context.'+(watch?' Added a watch for possible disruption to work, travel or residence planning.':'')}
type Props={event:AtlasEvent;record?:Approval;taskTitle:string;close:()=>void;openTask?:()=>void;approve:(event:AtlasEvent,watch:boolean,note:boolean)=>Promise<void>}
export function PrincetonReview({event,record,taskTitle,close,openTask,approve}:Props){
 const dialog=useRef<HTMLDialogElement>(null),[watch,W]=useState(true),[note,N]=useState(true),[saving,S]=useState(false),[error,E]=useState('')
 useEffect(()=>{dialog.current?.showModal()},[])
 const source=record?.event||event
 async function commit(){S(true);E('');try{await approve(event,watch,note)}catch{E('Approval could not be saved in this browser. Retry to save the changes.')}finally{S(false)}}
 return <dialog className="princetonReview" ref={dialog} aria-labelledby="approvalHeading" onCancel={e=>{e.preventDefault();if(!saving)close()}}>
 <div><small>{record?'LOCAL CORPUS · APPROVED REVISION '+record.revision:'EVENT REVIEW · PRINCETON'}</small><h2 id="approvalHeading">{record?'Approved corpus record':'Review proposed changes'}</h2><p>Reunification › U.S. skilled-worker visa › {taskTitle}</p></div>
 <div className="approvalCols"><section><h3>{record?'Event in the corpus':'Shared corpus · one addition'}</h3><strong>{source.title}</strong><p>{source.date} · Princeton University affiliation. Reported detention in Arlington, Virginia.</p>{source.sources.map(s=><details key={s.url}><summary>{s.by} · {s.date}</summary><p>{s.claim}</p><a href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a></details>)}</section>
 <section><h3>{record?'Approved relevance':'Why the agent flagged this'}</h3><p>The example goal is eventual citizenship. The plan includes a sponsor search and visa-fit review. Both concern pursuing a U.S. pathway.</p><p>{record?.assessment||assessment}</p><h4>{record?'Task link':'Proposed task link'}</h4><p>{taskTitle} → {record?.link.relation||relation}</p></section></div>
 <div>{record?<><h3>Approval outcome</h3><p>{record.watch?'Pathway watch · '+record.watch.title:'Pathway watch omitted'}</p>{record.watch&&<p>{record.watch.question}</p>}<p>{record.receipt?'Discussion · '+record.receipt:'Discussion entry omitted'}</p><small>Approved by operator · {new Date(record.approvedAt).toLocaleString()}</small></>:<><h3>Potential blind spot</h3><p>The two example objectives address sponsorship and visa fit. Neither covers a possible interruption while the pathway is underway.</p><label><input type="checkbox" checked={watch} onChange={e=>W(e.target.checked)}/> Add a pathway risk to monitor</label>{watch&&<p className="approvalAddition"><b>{watchTitle}</b><br/>{watchQuestion}</p>}<label><input type="checkbox" checked={note} onChange={e=>N(e.target.checked)}/> Add an approval entry to Discussion</label>{note&&<p className="approvalAddition">{receiptText(watch)}</p>}</>}</div>
 {error&&<p role="alert">{error}</p>}<footer><button disabled={saving} onClick={close}>{record?'Close record':'Back without approving'}</button>{record?openTask&&<button onClick={openTask}>View linked task</button>:<button disabled={saving} onClick={commit}>{saving?'Saving…':'Approve changes'}</button>}</footer></dialog>
}
