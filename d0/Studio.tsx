import {PrincetonReview,usePrincetonApproval} from './PrincetonReview'
import {EventsDock,events,type AtlasEvent} from './AtlasEvents'
import {TaskCard,type CardFields} from './TaskCard'
import {UK,reunion,projectMissions,pathways} from './projects.js'
import {places as builtInPlaces,type Place} from './Places'
import {LondonMap,type MapActions} from './LondonMap'
import {useEffect,useRef,useState} from 'react'

import {type Spot} from './district'
import './studio.css'
import {jsx} from 'react/jsx-runtime'
import {branches as missions,readReplay,travelKey,travelTasks,travelControls,travelPosition,travelEdges} from './travel.js'
type Task=Spot&CardFields&{country?:string;mission:string;state:string;deps:number[];criterion:string;note?:string;key?:string;kind?:string;window?:string;choice?:string;point?:number[]|null}
const replay=readReplay()
const code=(n:number)=>'TK–'+String(n).padStart(3,'0')
export function Studio(){
 const [view,V]=useState<string>(replay.view||'Geospatial'),[tasks,T]=useState<Task[]>(replay.tasks||travelTasks),[states,S]=useState<string[]>(replay.lanes||['Queued','Ready','In review','Done']),[scope,M]=useState<string>(replay.branch||missions[4]),[id,I]=useState<number>(replay.selected||travelTasks.find(t=>t.key==="4-1")!.id),[world,W]=useState(true),[flat,setFlat]=useState(true),[layers,L]=useState([true,true,true]),[menu,U]=useState(false),[form,F]=useState(''),[name,N]=useState(''),[mission,X]=useState(missions[0]),[region,H]=useState('UK'),[edge,D]=useState(''),[msg,B]=useState(''),[masked,K]=useState(false)
 const [eventId,setEventId]=useState<string>(),[feedCollapsed,setFeedCollapsed]=useState(false)
 const [eventLayer,setEventLayer]=useState(true)
 const {record:approval,approve}=usePrincetonApproval()
 const [reviewOpen,setReviewOpen]=useState(false)
 const [sheet,setSheet]=useState<number|null>(null)
 function inspectTask(id:number){const target=projectTasks.find(t=>t.id===id);if(target&&!visible.some(t=>t.id===id)){if(!groups.includes(target.mission))setPath('All pathways');M(target.mission)}select(id);setSheet(id)}
 const [project,setProject]=useState<string>(replay.project||(projectMissions[reunion].includes(replay.branch)?reunion:UK))
 const [path,setPath]=useState<string>(replay.path||'All pathways')
 const projectGroups:string[]=projectMissions[project]||projectMissions[UK]
 const groups:string[]=project===reunion&&path in pathways?pathways[path as keyof typeof pathways]:projectGroups
 const projectTasks=tasks.filter(t=>projectGroups.includes(t.mission))
 function changeScope(nextProject:string,nextPath:string,nextMission:string){
  const allowed=nextProject===reunion&&nextPath in pathways?pathways[nextPath as keyof typeof pathways]:projectMissions[nextProject]
  setEventId(undefined);setProject(nextProject);setPath(nextPath);M(nextMission);F('');D('');B('')
  I(tasks.find(t=>allowed.includes(t.mission)&&(nextMission==='All missions'||t.mission===nextMission))?.id||0)
 }
 const [inspector,showInspector]=useState(()=>window.innerWidth>760)
 const [opaque,setOpaque]=useState(()=>window.matchMedia('(prefers-reduced-transparency: reduce)').matches)
 const online=false
 const mapRef=useRef<MapActions>(null)
 const [tracked,track]=useState<number|null>(replay.tracked??null)
 const [customPlaces,setCustomPlaces]=useState<Place[]>(Array.isArray(replay.customPlaces)?replay.customPlaces:[])
 const [removedPlaces,hidePlaces]=useState<string[]>(replay.removedPlaces||[])
 const places=[...builtInPlaces.map(p=>customPlaces.find(c=>c.id===p.id)||p),...customPlaces.filter(c=>!builtInPlaces.some(p=>p.id===c.id))].filter(p=>!removedPlaces.includes(p.id)&&(p.project||UK)===project)
 function savePlace(p:Place){setCustomPlaces(prev=>[...prev.filter(c=>c.id!==p.id),{...p,project,mission:p.mission||(scope==='All missions'?undefined:scope)}])}
 function movePlace(p:Place,point:[number,number]){
  savePlace({...p,point,precision:'User-positioned place'})
  T(prev=>prev.map(t=>p.links.includes(t.key||'')&&t.point?{...t,point}:t))
 }
 function attach(p:Place,id:number){
  const task=tasks.find(t=>t.id===id);if(!task)return
  const key=task.key||'task-'+id
  const revised=places.filter(s=>s.id!==p.id&&s.links.includes(key)).map(s=>({...s,links:s.links.filter(k=>k!==key)}))
  revised.push({...p,project,links:[...new Set([...p.links,key])]})
  setCustomPlaces(prev=>[...prev.filter(s=>!revised.some(r=>s.id===r.id)),...revised])
  update(id,{key,point:p.point});select(id)
 }
 function manage(action:string,p:Place,n:number,title:string,note:string,branch:string){
  if(action==='Create task'){
   const id=Math.max(0,...tasks.map(t=>t.id))+1,key='user-'+crypto.randomUUID()
   T([...tasks,{id,key,title,note,mission:branch,point:p.point,city:'Unverified',place:-1,state:states[0],deps:[],choice:'Included',criterion:'Operator-created objective.'}])
   savePlace({...p,links:[...p.links,key]});M(branch);select(id);return
  }
  if(action==='Remove place pin'){
   hidePlaces(prev=>[...prev,p.id]);if(poi===p.id)trackPlace(null);return
  }
  const t=tasks.find(t=>t.id===n);if(!t)return
  if(action==='Update objective'){update(n,{title,note});return}
  const linked=places.filter(p=>p.links.includes(t.key||'')).map(p=>({...p,links:p.links.filter(k=>k!==t.key)}))
  setCustomPlaces(prev=>[...prev.filter(p=>!linked.some(v=>v.id===p.id)),...linked])
  if(action==='Remove objective pin'){update(n,{point:null});return}
  if(action==='Delete objective'){
   T(tasks.filter(v=>v.id!==n).map(v=>({...v,deps:v.deps.filter(d=>d!==n)})))
   if(tracked===n)track(null)
   if(id===n)select(visible.find(v=>v.id!==n)?.id||0)
  }
 }
 const [poi,trackPlace]=useState<string|null>(replay.poi??null)
 const [departure,setDeparture]=useState<string>(replay.departure||'11:30')
 useEffect(()=>{try{localStorage.setItem(travelKey,JSON.stringify({projectsVersion:2,project,path,countryScenario:true,tasks,lanes:states,branch:scope,selected:id,view,departure,tracked,poi,customPlaces,removedPlaces}))}catch{B('Storage unavailable. Edits last for this session.')}},[tasks,states,project,path,scope,id,view,departure,tracked,poi,customPlaces,removedPlaces])
 const atlas=view==='Geospatial'&&!masked
 const visible=projectTasks.filter(t=>groups.includes(t.mission)&&(scope==='All missions'||scope===t.mission)),task=visible.find(t=>t.id===id)||visible[0]
 const missionPlaces=scope==='All missions'?places:places.filter(p=>p.mission===scope||visible.some(t=>p.links.includes(t.key||'')))
 const scopedEvents=events.filter(e=>e.project===project&&visible.some(t=>e.tasks.includes(t.key||'')))
 const riskTask=projectTasks.find(t=>t.key==='research-worker')
 const currentEvent=scopedEvents.find(e=>e.id===eventId)
 function chooseEvent(event?:AtlasEvent){
  setEventId(event?.id);setFeedCollapsed(false)
  if(event){setEventLayer(true);mapRef.current?.locateEvent(event)}
 }
 const blocked=(t:Task)=>t.deps.filter(d=>tasks.find(v=>v.id===d)?.state!=='Done')
 function update(n:number,patch:Partial<Task>){T(prev=>prev.map(t=>t.id===n?{...t,...patch}:t))}
 function move(n:number,state:string){const t=tasks.find(t=>t.id===n);if(!t)return;if(state==='Done'&&blocked(t).length){B('Complete required predecessors first.');return}if(t.state==='Done'&&state!=='Done'&&tasks.some(v=>v.state==='Done'&&v.deps.includes(n))){B('Reopen completed successors first.');return}update(n,{state});B('')}
 function select(n:number){I(n);D('');B('')}
 function navigate(v:string){V(v);F('');U(false);B('');D('')}
 function submit(){const title=name.trim();if(!title)return;if(form==='state'){if(states.some(s=>s.toLowerCase()===title.toLowerCase())){B('This state already exists.');return}S([...states,title])}else{const n=Math.max(0,...tasks.map(t=>t.id))+1;T([...tasks,{id:n,title,mission,city:region,country:region,place:-1,state:states[0],deps:[],criterion:'Completion evidence pending definition.'}]);I(n)}F('');N('');B('')}
 function addEdge(){if(!task||!edge)return;const predecessor=+edge;function includes(n:number):boolean{return n===task.id||!!tasks.find(t=>t.id===n)?.deps.some(includes)}if(includes(predecessor)){B('That prerequisite would create a cycle.');return}if(task.state==='Done'&&tasks.find(t=>t.id===predecessor)?.state!=='Done'){B('Reopen this task before adding an unfinished prerequisite.');return}update(task.id,{deps:[...task.deps,predecessor]});D('');B('')}
 const stage=(t:Task):number=>t.deps.length?1+Math.max(...t.deps.map(d=>stage(tasks.find(v=>v.id===d)!))):0
 const graphTasks=[...visible,...projectTasks.filter(p=>!visible.includes(p)&&visible.some(t=>t.deps.includes(p.id)))]
 const [edgeHint,setEdgeHint]=useState('')
 const positions=new Map(graphTasks.map(t=>[t.id,travelPosition(t,graphTasks,stage)]))
 const sequenceWidth=Math.max(0,...Array.from(positions.values(),p=>p.x))+235
 const sequenceHeight=Math.max(0,...Array.from(positions.values(),p=>p.y))+94
 const listCard=(t:Task)=><button draggable onDragStart={e=>e.dataTransfer.setData('text/plain',String(t.id))} className={'tasktile '+(task?.id===t.id?'chosen':'')} key={t.id} onClick={()=>inspectTask(t.id)}><small>{code(t.id)}　·　{t.city}</small><strong>{t.title}</strong>{t.priority&&<small>⚑ {t.priority}</small>}{tracked===t.id&&<small>◆ Tracked objective</small>}{t.note&&<span className="objectiveNote">{t.note}</span>}<small>{t.window} · {t.kind==="pinned"?"Pinned":t.choice}</small><span>{t.mission}　·　{blocked(t).length?'Waiting on '+blocked(t).length:'No open prerequisites'}</span></button>
 const objectiveDetails=task&&<> {project===UK?travelControls(jsx,task,tasks,T,departure,setDeparture):<dl><dt>Jurisdiction</dt><dd>{task.country||task.city}</dd><dt>Completion evidence</dt><dd>{task.criterion}</dd><dt>Pathways</dt><dd>{Object.entries(pathways).filter(([,list])=>list.includes(task.mission)).map(([name])=>name).join(' · ')}</dd></dl>}<dl><dt>Mission</dt><dd>{task.mission}</dd><dt>Readiness</dt><dd>{blocked(task).length?'Waiting on '+blocked(task).length:'Actionable'}</dd><dt>State</dt><dd><select aria-label="Task state" value={task.state} onChange={e=>move(task.id,e.target.value)}>{states.map(s=><option key={s}>{s}</option>)}</select></dd></dl><h3>Prerequisites</h3>{task.deps.length?task.deps.map(n=><div className="prereq" key={n}><span>{code(n)} · {tasks.find(t=>t.id===n)?.title}</span>{view==='Sequence'&&<button aria-label={'Remove '+code(n)} onClick={()=>update(task.id,{deps:task.deps.filter(d=>d!==n)})}>×</button>}</div>):<p>None linked.</p>}
 {view==='Sequence'?<><label>Required predecessor<select value={edge} onChange={e=>D(e.target.value)}><option value="">Select task</option>{projectTasks.filter(t=>t.id!==task.id&&!task.deps.includes(t.id)).map(t=><option key={t.id} value={t.id}>{code(t.id)} · {t.title}</option>)}</select></label><button disabled={!edge} onClick={addEdge}>Link prerequisite</button></>:<button onClick={()=>navigate('Sequence')}>Edit sequence</button>}
 {msg&&<p role="status">{msg}</p>}</>
 return <div className={'studio'+(atlas?' fullAtlas worldNews'+(feedCollapsed?' eventsCollapsed':''):'')+(opaque?' solidPanels':'')}><header><div className="sig">◭　AEGIS</div><span className="division">{project===UK?'UK trip · 4–15 November 2026':project}</span><div className="headtools"><small>●　LOCAL FIXTURE</small><button onClick={()=>K(!masked)}>Discreet {masked?'on':'off'}</button></div></header><nav aria-label="Workspaces">{['Geospatial','Task board','Sequence','Project overview'].map((v,i)=><button key={v} aria-current={view===v?'page':undefined} onClick={()=>navigate(v)}><i>{['◎','▦','⑂','▤'][i]}</i>{v}</button>)}</nav>{masked?<main><h1>Workspace masked</h1></main>:<main><div className="heading"><div><small>MISSION OPERATIONS　/　{view.toUpperCase()}</small><h1>{view==='Geospatial'?'Geospatial atlas':view==='Task board'?'Task board':view==='Project overview'?project:'Task sequence'}</h1></div><label>Project <select aria-label="Project" value={project} onChange={e=>changeScope(e.target.value,'All pathways','All missions')}>{Object.keys(projectMissions).map(v=><option key={v}>{v}</option>)}</select></label>
 {view!=='Project overview'&&project===reunion&&<label>Pathway <select aria-label="Pathway" value={path} onChange={e=>changeScope(project,e.target.value,'All missions')}>{['All pathways',...Object.keys(pathways)].map(v=><option key={v}>{v}</option>)}</select></label>}
 {view!=='Project overview'&&<label>Mission <select aria-label="Mission" value={scope} onChange={e=>changeScope(project,path,e.target.value)}>{['All missions',...groups].map(v=><option key={v}>{v}</option>)}</select></label>}</div>
 {view==='Project overview'?<section className="projectOverview"><h2>{project===UK?'Itinerary missions':'Pathways'}</h2><div>{(project===UK?projectGroups:Object.keys(pathways)).map(name=>{
 const missionNames=project===UK?[name]:pathways[name as keyof typeof pathways]
 const items=projectTasks.filter(t=>missionNames.includes(t.mission))
 return <button key={name} onClick={()=>{changeScope(project,project===UK?'All pathways':name,project===UK?name:'All missions');navigate('Task board')}}><small>{project===UK?'Mission':name==='US fiancé(e) · K-1'?'Preferred candidate':'Candidate pathway'}</small><strong>{name}</strong><span>{items.length} objectives · {[...new Set(items.map(t=>t.country||t.city))].join(' · ')}</span></button>
 })}</div></section>:<div className={atlas?"studioGrid":"studioGrid boardOnly"}><section className="work">
 {view==='Geospatial'?<><div className="mapTop"><b>{world?'World atlas':'Regional map'}</b><span>{online?'Global · on demand':world?'Offline overview':'Offline London · bounded extract'}</span><div className="projection" role="group" aria-label="Map dimension">{[true,false].map(f=><button key={String(f)} aria-pressed={flat===f} onClick={()=>setFlat(f)}>{f?"2D":"3D"}</button>)}</div><button onClick={()=>{if(mapRef.current)mapRef.current.focus(world);else W(!world)}}>{world?'City of London':'World atlas'}</button></div><div className="viewport">{<LondonMap missionScope={scope} events={eventLayer?scopedEvents:[]} chooseEvent={chooseEvent} project={project} openProject={name=>{if(name!==project)changeScope(name,'All pathways','All missions');navigate('Project overview')}} movePlace={movePlace} manage={manage} branches={groups} activeBranch={scope==='All missions'?task?.mission||groups[0]:scope} places={missionPlaces} savePlace={savePlace} attach={attach} allTasks={projectTasks} details={objectiveDetails} poi={poi} trackPlace={trackPlace} tracked={tracked} track={track} note={(id,note)=>update(id,{note})} drop={id=>update(id,{choice:'Dropped'})} openBoard={()=>navigate('Task board')} online={online} buildings={layers[0]} roads={layers[1]} ref={mapRef} flat={flat} selected={task?.id||0} initialLocal={scope===missions[4]||!world} overview={W} menu={()=>U(true)} spots={visible} labels={layers[2]} pick={inspectTask}/>}<button className="layerbutton" onClick={()=>U(!menu)}>▱　Layers</button>{menu&&<div className="layerbox"><small>Bundled vector basemap · offline</small>{['Buildings','Roads and transit','Task labels'].map((l,i)=><label key={l}><input type="checkbox" checked={layers[i]}  onChange={()=>L(layers.map((x,j)=>j===i?!x:x))}/> {l}</label>)}<label><input type="checkbox" checked={eventLayer} onChange={e=>setEventLayer(e.target.checked)}/> Event markers</label><label><input type="checkbox" checked={opaque} onChange={e=>setOpaque(e.target.checked)}/> Solid panels</label><button onClick={()=>U(false)}>Done</button></div>}</div><div className="mapfoot">{<span className="mapcredit">© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · OpenFreeMap · OpenMapTiles</span>}<span>{flat?'Drag to pan':'Right-drag to orbit'}</span><span>Scroll to zoom · Home to reset</span></div></>:<>
 <div className="mapTop"><b>{view==='Task board'?'Workflow states':'Red · blocking / Teal · satisfied / Dashed · preferred'}</b><span>{visible.length} tasks</span>{view==='Task board'&&<button onClick={()=>{F('state');N('');B('')}}>Add state</button>}<button onClick={()=>{F('task');N('');X(scope==='All missions'?groups[0]:scope);B('')}}>Add task</button></div>
 {form&&<form onSubmit={e=>{e.preventDefault();submit()}}><label>{form==='state'?'State name':'Task title'} <input autoFocus required maxLength={60} value={name} onChange={e=>N(e.target.value)}/></label>{form==='task'&&<><label>Mission <select value={mission} disabled={scope!=='All missions'} onChange={e=>X(e.target.value)}>{groups.map(m=><option key={m}>{m}</option>)}</select></label><label>Jurisdiction <select value={region} onChange={e=>H(e.target.value)}>{['UK','US','Indonesia'].map(m=><option key={m}>{m}</option>)}</select></label></>}<button>Create {form}</button><button type="button" onClick={()=>F('')}>Cancel</button></form>}
 {view==='Sequence'?<div className="sequenceScroll" onMouseLeave={()=>setEdgeHint('')}>{edgeHint&&<output className="edgeHint">{edgeHint}</output>}<svg role="group" aria-label="Directed task dependencies" width={sequenceWidth} height={sequenceHeight}><defs><marker id="dephead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#a2d5c8"/></marker><marker id="blockedHead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#fa8584"/></marker></defs>{travelEdges(jsx,visible,positions)}{visible.flatMap(t=>t.deps.flatMap(d=>{const a=positions.get(d),b=positions.get(t.id)!;if(!a)return [];const sx=a.x+199,sy=a.y+31,ey=b.y+31;const predecessor=graphTasks.find(p=>p.id===d)!;
 const unresolved=predecessor.state!=='Done',hint=code(t.id)+' '+t.title+(unresolved?' is blocked by ':' · prerequisite complete: ')+code(d)+' '+predecessor.title;
 const curve='M'+sx+' '+sy+' C'+(sx+30)+' '+sy+' '+(b.x-30)+' '+ey+' '+(b.x-2)+' '+ey;
 return [<g key={d+'-'+t.id} role="img" aria-label={hint} tabIndex={0} onFocus={()=>setEdgeHint(hint)} onBlur={()=>setEdgeHint('')} onMouseEnter={()=>setEdgeHint(hint)} onMouseLeave={()=>setEdgeHint('')}><title>{hint}</title><path d={curve} fill="none" stroke="transparent" strokeWidth="16" pointerEvents="stroke"/><path d={curve} fill="none" stroke={unresolved?'#fa8584':'#95baad'} strokeWidth={unresolved?3:2} markerEnd={unresolved?'url(#blockedHead)':'url(#dephead)'}/></g>]}))}{graphTasks.map(t=>{const p=positions.get(t.id)!;return <g key={t.id} role="button" tabIndex={0} aria-label={'Select '+t.title} onClick={()=>inspectTask(t.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspectTask(t.id)}}} transform={'translate('+p.x+' '+p.y+')'}><rect width="198" height="62" rx="5" stroke={t.id===task.id?'#a2d5c8':'#495d69'} fill="#1c303a"/><text x="10" y="21" fill="#aad0c4" fontSize="11">{code(t.id)} · {t.kind==='pinned'?'Pinned':t.kind==='alternative'?'Exclusive':t.choice==='Dropped'?'Dropped':t.kind==='optional'?'Optional':t.state}</text><text x="10" y="45" fill="#edf2f2" fontSize="13">{t.title.length>26?t.title.slice(0,24)+'…':t.title}</text></g>})}</svg></div>:<div className="lanes">{(view==='Task board'?states:Array.from({length:Math.max(...visible.map(stage))+1},(_,i)=>'Stage '+(i+1))).map((s,i)=><div className="lane" key={s} onDragOver={e=>{if(view==='Task board')e.preventDefault()}} onDrop={e=>{if(view==='Task board'){e.preventDefault();move(Number(e.dataTransfer.getData('text/plain')),s)}}}><h3>{s}</h3>{visible.filter(t=>view==='Task board'?t.state===s:stage(t)===i).map(t=><div key={t.id}>{listCard(t)}{view==='Sequence'&&t.deps.length>0&&<small>Requires {t.deps.map(code).join(' + ')}</small>}</div>)}</div>)}</div>}</>}
 </section>{atlas&&<EventsDock approved={!!approval} review={()=>setReviewOpen(true)} items={scopedEvents} current={currentEvent} choose={chooseEvent} inspect={inspectTask} tasks={projectTasks} collapsed={feedCollapsed} collapse={()=>setFeedCollapsed(!feedCollapsed)}/>}{atlas&&!inspector&&<button className="openInspector" onClick={()=>showInspector(true)}>Objectives</button>}{atlas&&<aside hidden={!inspector}><section className="missionDirectory"><div className="inspectorHead"><h2>Objectives</h2><button onClick={()=>showInspector(false)}>Hide list</button></div>
 {scope===missions[4]&&<small>{1020-Number(departure.slice(0,2))*60-Number(departure.slice(3))} minutes available · return 17:00 GMT</small>}
 {Array.from(new Set(visible.map(t=>!t.point&&t.country?t.country:''))).map(country=><div key={country}>{country&&<h3 className="countryGroup">{country} · Country-wide</h3>}{visible.filter(t=>(!t.point&&t.country?t.country:'')===country).map(t=><button className="directoryItem" key={t.id} aria-label={'Objective '+t.title} aria-current={task.id===t.id?'true':undefined} onClick={()=>mapRef.current?.inspect(t.id)}><b>{t.title}</b><small>{[t.id===tracked?'Tracked':'',t.kind==='pinned'?'Pinned':t.choice,t.state==='Done'?'Complete':'',!t.point&&!places.some(p=>p.links.includes(t.key||''))?(t.country?'Country scope':'Location unknown'):''].filter(Boolean).join(' · ')}</small></button>)}</div>)}
 <details><summary>Places of interest</summary>{missionPlaces.filter(p=>p.id===poi||!p.links.length||visible.some(t=>p.links.includes(t.key||''))).map(p=><button className="directoryItem" key={p.id} onClick={()=>mapRef.current?.place(p.id)}>{p.name}{poi===p.id?' · Tracked place':''}</button>)}</details></section></aside>}</div>}{sheet===task?.id&&task&&<TaskCard approval={task.key===approval?.link.taskKey?approval:undefined} openRecord={()=>setReviewOpen(true)} tracked={tracked===task.id} toggleTrack={()=>track(tracked===task.id?null:task.id)} key={task.id} project={project} task={task} items={projectTasks} states={states} message={msg} save={update} move={move} close={()=>setSheet(null)}/>} {reviewOpen&&riskTask&&<PrincetonReview event={events.find(e=>e.id==='xie')!} record={approval} taskTitle={riskTask.title} close={()=>setReviewOpen(false)} openTask={sheet===riskTask.id?undefined:()=>{setReviewOpen(false);inspectTask(riskTask.id)}} approve={approve}/>}</main>}</div>
}





