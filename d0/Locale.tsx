import {useState,useRef,useEffect} from 'react'
import {select} from 'd3-selection'
import {zoom,zoomIdentity,type ZoomBehavior} from 'd3-zoom'
import {land} from './world'
export const interview={
 task:'Attend job interview', city:'Boston', venue:'Folio Hall', address:'18 Folio Lane',
 time:'04 Dec · 10:00 local', condition:'Confirm reception hours', note:'District transit works',
 excerpt:'Maintenance is scheduled in the district. Service impact and end time are unconfirmed.'
}
const layerNames=['Tasks','Buildings','Transit','Dependencies','Local intelligence','Supplementary package']
const offices=[
 {id:'interview',mission:'Career',city:'Boston',task:interview.task,x:218,y:95,color:'#efc384'},
 {id:'manifest',mission:'Harbor',city:'Rotterdam',task:'Reconcile cargo manifest',x:369,y:76,color:'#a4dbca'},
 {id:'window',mission:'Harbor',city:'Singapore',task:'Validate access window',x:568,y:177,color:'#a4dbca'}
]
export function Locale({mask,pinned,pin,go,harbor}:{mask:boolean,pinned:boolean,pin:()=>void,go:(s:string)=>void,harbor:()=>void}){
 const svg=useRef<SVGSVGElement>(null),frame=useRef<HTMLDivElement>(null),behavior=useRef<ZoomBehavior<SVGSVGElement,unknown>|null>(null)
 const [camera,C]=useState(zoomIdentity),[mission,M]=useState('All missions'),[active,A]=useState(layerNames.slice(0,5))
 const [menu,U]=useState<number[]|null>(null),[selected,Q]=useState(''),[tilt,T]=useState(true)
 const menuPanel=useRef<HTMLDivElement>(null)
 const name=(s:string)=>mask?'Masked':s,has=(s:string)=>active.includes(s)
 const career=mission!=='Harbor', places=offices.filter(p=>mission==='All missions'||p.mission===mission)
 const [bx,by]=camera.apply([218,95])
 const local=career&&camera.k>=12&&Math.abs(bx-360)<360+20*camera.k&&Math.abs(by-180)<180+10*camera.k, pitched=local&&camera.k>=24&&tilt
 useEffect(()=>{
  const root=select(svg.current!)
  const control=zoom<SVGSVGElement,unknown>().extent([[0,0],[720,360]]).translateExtent([[0,0],[720,360]]).scaleExtent([1,64]).clickDistance(4).on('zoom',e=>C(e.transform))
  behavior.current=control;root.call(control);root.call(control.scaleTo,1.18)
  return ()=>{root.on('.zoom',null);behavior.current=null}
 },[])
 useEffect(()=>{if(menu)menuPanel.current?.querySelector('select')?.focus()},[menu])
 function reset(){select(svg.current!).call(behavior.current!.transform,zoomIdentity)}
 function focus(x:number,y:number,k:number){select(svg.current!).call(behavior.current!.transform,zoomIdentity.translate(360,180).scale(k).translate(-x,-y))}
 function openMenu(x=8,y=8){const box=frame.current!.getBoundingClientRect();U([Math.max(4,Math.min(x,box.width-238)),Math.max(4,Math.min(y,box.height-350))])}
 function closeMenu(){U(null);svg.current?.focus()}
 function toggle(k:string){A(has(k)?active.filter(v=>v!==k):[...active,k]);Q('')}
 function project(x:number,y:number,z=0){return pitched?[365+(x-y)*.88,24+(x+y)*.49-z]:[150+x,15+y]}
 const point=(x:number,y:number,z=0)=>project(x,y,z).join(',')
 function face(points:number[][]){return points.map(([x,y,z])=>point(x,y,z)).join(' ')}
 const target=project(219,151,pitched?39:0)
 const regional=()=> <path d="M150 15h125v72H150z" fill="#debb7a" opacity=".38" onClick={()=>Q('Local intelligence')}/>
 const picked=places.find(p=>p.id===selected)
 function choose(id:string){const p=places.find(v=>v.id===id)!;Q(id);focus(p.x,p.y,id==='interview'?18:6)}
 return <article className="locale"><div className="toolbar"><div><small>GEOGRAPHIC INTELLIGENCE</small><h2>Mission atlas</h2></div><span className="tag">{mask?'Scoped atlas':mission} · {has('Tasks')?places.length:0} tasks</span></div>
 <div className="mapframe" ref={frame} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))U(null)}} onKeyDown={e=>{if(e.key==='Escape')closeMenu()}}>
 <svg ref={svg} viewBox="0 0 720 360" tabIndex={0} aria-label="Interactive world atlas" onContextMenu={e=>{e.preventDefault();const b=frame.current!.getBoundingClientRect();openMenu(e.clientX-b.left,e.clientY-b.top)}} onMouseDown={()=>U(null)} onKeyDown={e=>{
 const root=select(svg.current!),control=behavior.current!
 if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){e.preventDefault();openMenu();return}
 if(['+','=','-','Home','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault()
 if(e.key==='Home')reset();else if(['+','=','-'].includes(e.key))root.call(control.scaleBy,e.key==='-'?.65:1.55);else root.call(control.translateBy,(e.key==='ArrowRight'?-45:e.key==='ArrowLeft'?45:0)/camera.k,(e.key==='ArrowDown'?-45:e.key==='ArrowUp'?45:0)/camera.k)}
 }}>
 <defs><pattern id="atlasgrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#456559" strokeWidth=".45"/></pattern></defs>
 <g transform={camera.toString()} data-camera={camera.k}><rect width="720" height="360" fill="#132722"/><rect width="720" height="360" fill="url(#atlasgrid)"/><path d={land} fill="#506b59" stroke="#9cad95" strokeWidth=".65" vectorEffect="non-scaling-stroke"/>
 {local&&<g transform="translate(198 85) scale(.0555556)"><rect width="720" height="360" fill="#21392f"/><rect width="720" height="360" fill="url(#atlasgrid)"/>
 {has('Local intelligence')&&regional()}
 {Array.from({length:35},(_,i)=>{const x=15+(i%7)*60,y=16+Math.floor(i/7)*55,w=43,d=34,h=pitched?(i===17?39:12+(i*13)%24):0
 return <g key={i} onClick={()=>{if(i===17&&has('Tasks')){pin();choose('interview');focus(218,95,32)}}}><polygon points={face([[x-5,y-5],[x+w+5,y-5],[x+w+5,y+d+5],[x-5,y+d+5]])} fill="#344c43"/>{has('Buildings')&&<><polygon points={face([[x,y+d],[x+w,y+d],[x+w,y+d,h],[x,y+d,h]])} fill="#57735e"/><polygon points={face([[x+w,y],[x+w,y+d],[x+w,y+d,h],[x+w,y,h]])} fill="#405b50"/><polygon points={face([[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]])} fill={i===17?'#d3bd93':'#8b9c83'} stroke="#bfd1b5" strokeWidth=".6"/></>}</g>})}
 {has('Transit')&&<g onClick={()=>Q('Transit')}><polyline points={face([[10,59],[189,59],[189,257],[410,257]])} fill="none" stroke="#86bdc7" strokeWidth="3" strokeDasharray="6 3"/><circle cx={project(189,169)[0]} cy={project(189,169)[1]} r="4" fill="#a9e2dc"/></g>}
 {pinned&&has('Tasks')&&<g><circle cx={target[0]} cy={target[1]} r="7" fill="#f2c17a" stroke="#283d35" strokeWidth="3"/><text x={target[0]+10} y={target[1]-3}>{name(interview.venue)}</text></g>}
 {has('Dependencies')&&<text onClick={()=>Q('Dependencies')} x={target[0]+4} y={target[1]+16}>◇ Reception unconfirmed</text>}
 </g>}
 {has('Tasks')&&places.filter(p=>!local||p.id!=='interview').map(p=><g key={p.id} role="button" tabIndex={0} aria-label={name(p.city)+' task'} transform={'translate('+p.x+' '+p.y+') scale('+1/camera.k+')'} onClick={()=>choose(p.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(p.id)}}} style={{cursor:'pointer'}}><circle r="12" fill="transparent"/><circle r="5" fill={p.color} stroke="#21362d" strokeWidth="2"/><text x="9" y="3">{name(p.city)}</text></g>)}</g></svg>
 <button className="layersTrigger" aria-expanded={!!menu} onClick={()=>menu?closeMenu():openMenu()}>Layers</button>
 {menu&&<div className="atlasMenu" ref={menuPanel} role="group" aria-label="Atlas layers" style={{left:menu[0],top:menu[1]}}><label>Mission set <select value={mission} onChange={e=>{M(e.target.value);Q('')}}>{['All missions','Career','Harbor'].map((m,i)=><option key={m} value={m}>{mask&&i?'Mission '+i:m}</option>)}</select></label>{layerNames.map(k=><label key={k}><input type="checkbox" checked={has(k)} onChange={()=>toggle(k)}/> {k}</label>)}<label><input type="checkbox" checked={tilt} onChange={()=>T(!tilt)}/> Tilt at venue scale</label><button onClick={()=>{reset();closeMenu()}}>Fit world</button></div>}
 </div><small>Drag to pan · Scroll or pinch to zoom · Right-click for layers</small>
 {local&&<p>{name('Boston')} district schematic · {pitched?'Illustrative 3D massing':'Illustrative plan'} · Synthetic venue</p>}
 <div className="geoRecord"><label>Inspect record　<select value={selected} onChange={e=>{const id=e.target.value;if(places.some(p=>p.id===id))choose(id);else Q(id)}}><option value="">Choose a record</option>{has('Tasks')&&places.map(p=><option value={p.id} key={p.id}>{name(p.city+' · '+p.task)}</option>)}{career&&['Dependencies','Transit','Local intelligence'].filter(has).map(s=><option key={s}>{s}</option>)}{mission==='All missions'&&has('Supplementary package')&&<option>Supplementary package</option>}</select></label>
 {picked&&<><p>{name(picked.task)} · {name(picked.city)} · {picked.id==='interview'?name(interview.address+' · '+interview.time):'Synthetic planning office'}</p>{picked.id==='interview'?<><button onClick={()=>{pin();focus(218,95,32)}}>{pinned?'Focus venue':'Pin interview venue'}</button> <button onClick={()=>go('Operations')}>Open task in Operations</button></>:<button onClick={harbor}>Inspect harbor mission</button>}</>}
 {selected==='Dependencies'&&<p>{name(interview.condition)} · Unknown　<button onClick={()=>go('Strategy')}>Open dependency in Strategy</button></p>}
 {selected==='Local intelligence'&&<p>{name(interview.excerpt)}　<button onClick={()=>go('Intelligence')}>Inspect district bulletin</button></p>}
 {selected==='Transit'&&<p>Illustrative district line · Operating hours unknown.</p>}
 {selected==='Supplementary package'&&<p>REF–003 · Professional review pending · No geographic extent supplied.</p>}</div></article>
}
