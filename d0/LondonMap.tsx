import {CountryMarkers} from './CountryMarkers'
import {PinWheel,type WheelTarget} from './PinWheel'
import {pinRoute} from './pinRoute'
import {places as cataloguePlaces,PlaceBadge,type Place} from './Places'
import {useCallback} from 'react'
import {BeaconMarker,RouteTracker,routeFor,lookupRoute,fitRoute,type Mode} from './RouteTracker'
import {WaypointCard,photoStops,type WaypointRecord} from './WaypointCard'
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react'
import {Map as GLMap,LngLat,addProtocol,setWorkerUrl,type StyleSpecification,type LayerSpecification,type SourceSpecification,type GeoJSONSource} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import worker from './node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs?raw'
import packed from './vector-pack.json'
import glyphs from './vector-glyphs.json'
import type {Spot} from './district'

const tiles:Record<string,string>=packed
const fonts:Record<string,string>=glyphs
const levels=[2,4,6,8,10,12,14]
const london:[number,number]=[-.092,51.514]
const empty:GeoJSON.FeatureCollection={type:'FeatureCollection',features:[]}
const binary=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
setWorkerUrl(URL.createObjectURL(new Blob([worker],{type:'text/javascript'})))
addProtocol('aegis',async({url})=>{
 const path=url.replace('aegis://','')
 if(path.startsWith('font/'))return {data:binary(fonts[path.split('/').pop()!.replace('.pbf','')]||'').buffer}
 const key=path.replaceAll('/','-'),payload=tiles[key]
 if(!payload)return {data:new ArrayBuffer(0)}
 const stream=new Blob([binary(payload)]).stream().pipeThrough(new DecompressionStream('gzip'))
 return {data:await new Response(stream).arrayBuffer()}
})
const relay=document.querySelector('meta[name="aegis-map-relay"]')!==null
const provider=relay?location.origin+'/basemap':'https://tiles.openfreemap.org'
function resourceRequest(url:string){
 const tile=url.match(/^https:\/\/tiles\.openfreemap\.org\/planet\/[^/]+\/([0-2])\/(\d+)\/(\d+)\.pbf$/)
 if(tile&&tiles[tile.slice(1).join('-')])return {url:'aegis://'+tile.slice(1).join('/')}
 const font=url.match(/\/fonts\/Noto(?:%20| )Sans(?:%20| )Regular\/(\d+-\d+)\.pbf$/)
 if(font&&fonts[font[1]])return {url:'aegis://font/Noto Sans Regular/'+font[1]+'.pbf'}
 return {url:relay&&url.startsWith('https://tiles.openfreemap.org/')?provider+url.slice('https://tiles.openfreemap.org'.length):url}
}
function style(online:boolean):StyleSpecification{
 const sources:Record<string,SourceSpecification>={tasks:{type:'geojson',data:empty},selection:{type:'geojson',data:empty}}
 const layers:LayerSpecification[]=[{id:'ground',type:'background',paint:{'background-color':'#324650'}}]
 for(const z of online?[14]:levels){
  const source='area'+z
  const coords=Object.keys(tiles).map(k=>k.split('-').map(Number)).filter(a=>a[0]===z)
  const xs=coords.map(a=>a[1]),ys=coords.map(a=>a[2]),n=2**z
  const lng=(x:number)=>360*x/n-180,lat=(y:number)=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI
  sources[source]=online?{type:'vector',url:provider+'/planet'}:{type:'vector',tiles:['aegis://{z}/{x}/{y}'],minzoom:z===2?0:z,maxzoom:z,bounds:[lng(Math.min(...xs)),lat(Math.max(...ys)+1),lng(Math.max(...xs)+1),lat(Math.min(...ys))]}
  const common={source,minzoom:online||z===2?0:z}
  layers.push(
   {...common,id:'parks'+z,type:'fill','source-layer':'park',paint:{'fill-color':'#36574f'}},
   {...common,id:'water'+z,type:'fill','source-layer':'water',paint:{'fill-color':'#132d3c'}},
   {...common,id:'boundaries'+z,type:'line','source-layer':'boundary',filter:['==',['get','admin_level'],2],paint:{'line-color':'#778983','line-width':.7}},
   {...common,id:'roads'+z,type:'line','source-layer':'transportation',paint:{'line-color':['match',['get','class'],['motorway','trunk','primary'],'#c7a677','#738992'],'line-width':['interpolate',['linear'],['zoom'],4,.4,15,2,18,4]}},
  )
  if(z===14)layers.push(
   {...common,minzoom:14,id:'footprints',type:'fill','source-layer':'building',paint:{'fill-color':'#536e79','fill-outline-color':'#324954'}},
   {...common,minzoom:15.5,id:'volume',type:'fill-extrusion','source-layer':'building',filter:['all',['has','render_height'],['!=',['get','hide_3d'],true]],layout:{visibility:'none'},paint:{'fill-extrusion-color':'#8da8a7','fill-extrusion-height':['to-number',['get','render_height'],0],'fill-extrusion-base':['to-number',['get','render_min_height'],0]}})
  if(online)layers.push({...common,id:'settlements',type:'symbol','source-layer':'place',maxzoom:14,layout:{'text-field':['coalesce',['get','name:en'],['get','name']],'text-size':13,'text-font':['Noto Sans Regular']},paint:{'text-color':'#e2ece6','text-halo-color':'#253b43','text-halo-width':1.5}})
  layers.push({...common,minzoom:online?13:common.minzoom,id:'labels'+z,type:'symbol','source-layer':z===14?'transportation_name':'place',maxzoom:z===14?23:z+2,layout:{'symbol-placement':z===14?'line':'point','text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':12},paint:{'text-color':'#dfebe5','text-halo-color':'#253b43','text-halo-width':1.5}})
 }
 if(!online){
  const cells=Object.keys(tiles).map(s=>s.split('-').map(Number)).filter(c=>c[0]===14)
  const x=cells.map(c=>c[1]),y=cells.map(c=>c[2])
  const west=Math.min(...x),east=Math.max(...x)+1,north=Math.min(...y),south=Math.max(...y)+1
  const corners=[[west,north],[east,north],[east,south],[west,south],[west,north]].map(([a,b])=>[360*a/16384-180,Math.atan(Math.sinh(Math.PI*(1-2*b/16384)))*180/Math.PI])
  sources.extent={type:'geojson',data:{type:'LineString',coordinates:corners}}
  layers.push({id:'offline-detail-boundary',type:'line',source:'extent',minzoom:8,paint:{'line-color':'#e3b574','line-width':2,'line-dasharray':[3,2]}})
 }
 sources.plan={type:'geojson',data:empty};layers.push({id:'planned-order',type:'line',source:'plan',paint:{'line-color':['match',['get','type'],'Car','#f1bb79','Transit','#baaae6','#82e4cc'],'line-width':4.5,'line-opacity':0.95}});
 layers.push({id:'selected-building',minzoom:14,type:'line',source:'selection',paint:{'line-color':'#f5c875','line-width':3}})
 layers.push({id:'tracked-waypoint',type:'symbol',source:'tasks',filter:['==',['get','tracked'],true],layout:{'text-field':['concat','◆  ',['get','title']],'text-font':['Noto Sans Regular'],'text-size':14,'text-offset':[0,-1.4],'text-allow-overlap':true},paint:{'text-color':'#ffe0a4','text-halo-color':'#152831','text-halo-width':2}})
 return {version:8,glyphs:online?provider+'/fonts/{fontstack}/{range}.pbf':'aegis://font/{fontstack}/{range}.pbf',sources,layers}
}
export type MapActions={inspect:(id:number)=>void;place:(id:string)=>void;focus:(local:boolean)=>void}
type Props={project:string;openProject:(name:string)=>void;movePlace:(p:Place,point:[number,number])=>void;manage:(a:string,p:Place,id:number,title:string,note:string,branch:string)=>void;branches:string[];activeBranch:string;places:Place[];allTasks:WaypointRecord[];attach:(p:Place,id:number)=>void;savePlace:(p:Place)=>void;details:React.ReactNode;poi:string|null;trackPlace:(id:string|null)=>void;online:boolean;flat:boolean;overview:(v:boolean)=>void;menu:()=>void;selected:number;spots:(Spot & WaypointRecord)[];tracked:number|null;track:(id:number|null)=>void;note:(id:number,value:string)=>void;drop:(id:number)=>void;openBoard:()=>void;pick:(n:number)=>void;labels:boolean;buildings:boolean;roads:boolean;initialLocal:boolean}
export const LondonMap=forwardRef<MapActions,Props>(function LondonMap(props,ref){
 const host=useRef<HTMLDivElement>(null),map=useRef<GLMap|null>(null),latest=useRef(props)
 const places=props.places
 const [moving,setMoving]=useState<{id?:number;place?:Place;title:string}|null>(null)
 useEffect(()=>{
  const gl=map.current
  if(!moving||!gl)return
  const surface=gl.getContainer()
  function stop(e:KeyboardEvent){if(e.key==='Escape')setMoving(null)}
  function placePin(e:MouseEvent){
   if(!gl)return
   e.preventDefault();e.stopPropagation()
   const node=e.target as Element,rect=surface.getBoundingClientRect()
   const pixel:[number,number]=[e.clientX-rect.left,e.clientY-rect.top]
   const [lng,lat]=gl.unproject(pixel).wrap().toArray()
   const poiId=node.closest<HTMLElement>('[data-place]')?.dataset.place
   const objectiveId=Number(node.closest<HTMLElement>('[data-objective]')?.dataset.objective)
   const key=latest.current.allTasks.find(t=>t.id===objectiveId)?.key
   const existing=latest.current.places.find(p=>p.id===poiId||!!key&&p.links.includes(key))
   const feature=gl.queryRenderedFeatures(pixel).find(f=>f.properties?.['name:en']||f.properties?.name)
   const name=feature?.properties?.['name:en']||feature?.properties?.name
   if(moving!.place)latest.current.movePlace(moving!.place,existing?.point||[lng,lat]);else latest.current.attach(existing||{id:'pin-'+crypto.randomUUID(),name:name||moving!.title,point:[lng,lat],links:[],precision:name?'Named map feature · selected point':'User-placed map pin'},moving!.id!)
   setMoving(null)
  }
  surface.classList.add('movingObjective');surface.addEventListener('click',placePin,true);document.addEventListener('keydown',stop)
  return ()=>{surface.classList.remove('movingObjective');surface.removeEventListener('click',placePin,true);document.removeEventListener('keydown',stop)}
 },[moving])
 const [wheel,setWheel]=useState<WheelTarget|null>(null)
 const [temporary,setTemporary]=useState<Place|null>(null)
 const [pulse,setPulse]=useState<Place|null>(null)
 const [pulseCount,setPulseCount]=useState(4)
 const [opened,setOpened]=useState<number|null>(null)
 const [viewPlace,setPlace]=useState<Place|null>(null)
 const [ping,setPing]=useState<{id:string}|null>(null)
 useEffect(()=>{if(ping){const timer=setTimeout(()=>setPing(null),pulseCount*1000);return ()=>clearTimeout(timer)}},[ping,pulseCount])
 useEffect(()=>{setOpened(null);setPlace(null);setTemporary(null);setWheel(null);setMoving(null);setPulse(null);setPing(null)},[props.project])
 function inspectPlace(p:Place){setOpened(null);setPlace(p);map.current?.jumpTo({center:p.point,zoom:p.id==="hanger-lane"?10:15})}
 const openedTask=props.spots.find(s=>s.id===opened && s.id===props.selected)
 const [mode,setMode]=useState<Mode>('Walk')
 const stops=photoStops(props.spots)
 const tracked=props.spots.find(t=>t.id===props.tracked)
 const current=tracked||props.spots.find(t=>t.id===props.selected)
 const index=stops.findIndex(t=>t.id===current?.id)
 const next=index>=0?stops[index+1]:undefined
 const origin=places.find(p=>p.id===props.poi)
 const [prefs]=useState(()=>{try{return JSON.parse(localStorage.getItem('aegis.routing.v2')||'{}')||{}}catch{return {}}})
 const [target,setTarget]=useState<string>(prefs.target||'objective')
 const [destinationId,setDestinationId]=useState<string>(prefs.destination||'')
 const [preferredMode,setPreferredMode]=useState<Mode>(prefs.mode||'Walk')
 useEffect(()=>{try{localStorage.setItem('aegis.routing.v2',JSON.stringify({target,destination:destinationId,mode:preferredMode}))}catch{/* Session remains usable without storage. */}},[target,destinationId,preferredMode])
 const placeKey=(p:Place)=>p.precision==='User-positioned place'?'moved-'+p.id:p.id==='hanger-lane'?p.id:cataloguePlaces.find(c=>c.id===p.id)?.links[0]||p.id
 const destination=places.find(p=>p.id===destinationId)||(temporary?.id===destinationId?temporary:undefined)
 const objective=target==='next'?next:tracked
 const placeView=!!origin&&(target==='place'||!tracked)
 const objectivePlace=places.find(p=>objective?.key&&p.links.includes(objective.key))
 const endKey=placeView?(destination&&placeKey(destination)):objectivePlace?placeKey(objectivePlace):objective?.key
 const endName=placeView?destination?.name:objective?.title
 const endPoint=placeView?destination?.point:objective?.point||objectivePlace?.point
 const fromKey=origin&&placeKey(origin)
 function pathTo(key:string|undefined,point:number[]|null|undefined,m:Mode){
  const bundled=lookupRoute(fromKey,key,m)
  if(bundled||!origin||!point||fromKey===key)return bundled
  return pinRoute(origin.point,point,m)
 }
 const [manual,setManual]=useState('')
 const leg=JSON.stringify([fromKey,endKey])
 const activeMode=origin?(manual===leg?preferredMode:([preferredMode,'Walk','Transit','Car'] as Mode[]).find(m=>pathTo(endKey,endPoint,m))||preferredMode):tracked?mode:'Walk'
 const itineraryFrom=places.find(p=>p.links.includes(current?.key||''))
 const itineraryTo=places.find(p=>p.links.includes(next?.key||''))
 const route=origin?pathTo(endKey,endPoint,activeMode):itineraryFrom&&itineraryTo?
  lookupRoute(placeKey(itineraryFrom),placeKey(itineraryTo),activeMode)||pinRoute(itineraryFrom.point,itineraryTo.point,activeMode):routeFor(current,next,activeMode)
 function changeMode(m:Mode){if(origin){setPreferredMode(m);setManual(leg)}else setMode(m)}
 function chooseTarget(kind:string,p?:Place){
  setPlace(null);setOpened(null);setTarget(kind);setManual('')
  if(p)setDestinationId(p.id)
  const task=kind==='next'?next:tracked
  const linked=places.find(item=>task?.key&&item.links.includes(task.key))
  const key=kind==='place'?(p?placeKey(p):destination&&placeKey(destination)):linked?placeKey(linked):task?.key
  const path=([preferredMode,'Walk','Transit','Car'] as Mode[]).map(m=>pathTo(key,kind==='place'?(p||destination)?.point:linked?.point||task?.point,m)).find(Boolean)
  if(map.current)fitRoute(map.current,path)
 }
 function wheelAction(action:string,name?:string,note?:string,id?:number){
  if(!wheel)return
  const p={...wheel.place,name:name||wheel.place.name,note:note??wheel.place.note}
  setWheel(null)
  if(action==='Move place'){setMoving({place:p,title:p.name});setPlace(null);setOpened(null);return}
  if(action==='Toggle place tracking'){props.trackPlace(props.poi===p.id?null:p.id);setTarget('objective');setManual('');return}
  if(action==='Move pin'&&wheel.objective!=null){setMoving({id:wheel.objective,title:wheel.objectiveName||'Objective'});setOpened(null);setPlace(null);return}
  if(action==='Single pulse'||action==='Double pulse'){setPulseCount(action==='Double pulse'?2:1);setPulse(p);setPing({id:p.id});return}
  if(['Walk','Car','Transit'].includes(action)){
   const m=action as Mode
   setTemporary(p);setDestinationId(p.id);setTarget('place');setManual(JSON.stringify([fromKey,placeKey(p)]));setPreferredMode(m)
   setPlace(null);setOpened(null)
   if(!origin)show('Track a starting POI to preview this route.')
   else if(map.current)fitRoute(map.current,pathTo(placeKey(p),p.point,m))
   return
  }
  if(action==='Objective'&&wheel.objective!=null){props.track(wheel.objective);return}
  if(action==='Task objective'&&id!=null){props.attach(p,id);return}
  props.savePlace(p);setPlace(null)
  if(action==='Use as origin'||action==='Name & track'){props.trackPlace(p.id);setTarget(!origin&&destination&&destination.id!==p.id?'place':'objective');setManual('')}
 }
 const openObjective=useCallback((id:number)=>{setPlace(null);latest.current.pick(id);setOpened(id)},[])
 const linkedPlace=places.find(p=>p.links.includes(openedTask?.key||''))
 latest.current=props
 const [loaded,ready]=useState(0),[note,show]=useState('')
 function focus(local:boolean){map.current?.jumpTo({center:local?london:[0,20],zoom:local?16:1.4,pitch:local&&!latest.current.flat?55:0,bearing:local&&!latest.current.flat?25:0});show('')}
 useImperativeHandle(ref,()=>({focus,inspect:openObjective,place:(id:string)=>{const p=places.find(p=>p.id===id);if(p)inspectPlace(p)}}))
 useEffect(()=>{
  let gl:GLMap
  try{gl=new GLMap({container:host.current!,style:style(props.online),hash:'atlas',center:props.initialLocal?london:[0,20],zoom:props.initialLocal?16:1.4,maxZoom:19,transformRequest:resourceRequest,attributionControl:false,fadeDuration:0})}catch{show('MapLibre could not start WebGL. Enable browser graphics acceleration and reload.');return}
  map.current=gl
  const camera=()=>{latest.current.overview(gl.getZoom()<9);host.current!.dataset.zoom=String(gl.getZoom());host.current!.dataset.pitch=String(gl.getPitch())}
  gl.on('idle',()=>{if(host.current&&gl.getLayer('volume')){host.current.dataset.visibleVolumes=String(gl.getZoom()>=15.5&&!latest.current.flat?gl.queryRenderedFeatures({layers:['volume']}).filter(f=>Number(f.properties.render_height)>0).length:0);host.current.dataset.idleZoom=gl.getZoom().toFixed(2)}})
  gl.on('move',camera);gl.on('style.load',()=>{camera();ready(n=>n+1)})
  gl.on('error',e=>{
   if('name' in e.error&&e.error.name==='AbortError')return
   show('Map error · '+e.error.message)
  })
  const surface=gl.getContainer()
  function openAt(x:number,y:number,element:Element|null){
   if(element?.closest('.countryMarker'))return
   const rect=surface.getBoundingClientRect(),pixel:[number,number]=[x-rect.left,y-rect.top],pos=gl.unproject(pixel).wrap()
   const objective=latest.current.spots.find(s=>String(s.id)===element?.closest<HTMLElement>('[data-objective]')?.dataset.objective)
   const placeId=element?.closest<HTMLElement>('[data-place]')?.dataset.place
   const existing=latest.current.places.find(p=>p.id===placeId||!!objective?.key&&p.links.includes(objective.key))
   const feature=existing?undefined:gl.queryRenderedFeatures(pixel).find(f=>f.properties?.['name:en']||f.properties?.name)
   const label=feature?.properties?.['name:en']||feature?.properties?.name
   setOpened(null);setPlace(null)
   setMoving(null);const primary:WheelTarget={x,y,objective:objective?.id,objectiveName:objective?.title,saved:!!existing,place:existing||{id:'pin-'+crypto.randomUUID(),name:label||'Map pin',point:[pos.lng,pos.lat],links:[],precision:label?'Map feature · '+feature?.sourceLayer+' · selected point':'User-placed map pin'}}
   const hits=document.elementsFromPoint(x,y)
   const placeIds=new Set(hits.map(el=>el.closest<HTMLElement>('[data-place]')?.dataset.place))
   const taskIds=new Set(hits.map(el=>el.closest<HTMLElement>('[data-objective]')?.dataset.objective))
   if(existing)placeIds.add(existing.id)
   const choices:WheelTarget[]=[]
   for(const p of latest.current.places){
    if(placeIds.has(p.id))choices.push({x,y,place:p,saved:true})
   }
   for(const t of latest.current.spots){
    if(!latest.current.labels||!t.point)continue
    const p=latest.current.places.find(p=>p.links.includes(t.key||''))
    if(!taskIds.has(String(t.id))&&!(p&&placeIds.has(p.id)&&p.point.every((v,i)=>v===t.point![i])))continue
    choices.push({x,y,objective:t.id,objectiveName:t.title,saved:!!p,place:p||{id:'task-'+t.id,name:t.title,point:[t.point[0],t.point[1]],links:[],precision:'Objective waypoint'}})
   }
   setWheel(choices.length>1?{...primary,choices}:primary)
  }
  let press:ReturnType<typeof setTimeout>|undefined,downX=0,downY=0,moved=false
  function cancel(){clearTimeout(press)}
  function down(e:PointerEvent){cancel();moved=false;downX=e.clientX;downY=e.clientY;if(e.pointerType==='touch'&&e.isPrimary)press=setTimeout(()=>openAt(downX,downY,e.target as Element),550)}
  function move(e:PointerEvent){if(e.buttons&&Math.hypot(e.clientX-downX,e.clientY-downY)>7){moved=true;cancel()}}
  function context(e:MouseEvent){e.preventDefault();cancel();if(!moved)openAt(e.clientX,e.clientY,e.target as Element)}
  surface.addEventListener('contextmenu',context);surface.addEventListener('pointerdown',down);surface.addEventListener('pointermove',move);surface.addEventListener('pointerup',cancel);surface.addEventListener('pointercancel',cancel)

  gl.on('click',e=>{
   setOpened(null);setPlace(null)
   const f=gl.queryRenderedFeatures(e.point,{layers:['volume','footprints']})[0]
   if(!f){show('');gl.getSource<GeoJSONSource>('selection')?.setData(empty);return}
   gl.getSource<GeoJSONSource>('selection')?.setData({type:'Feature',properties:{},geometry:f.geometry})
   show('Building footprint · '+(f.properties.render_height==null?'height unknown':f.properties.render_height+' m provider render height · measurement unverified'))
  })
  const resize=new ResizeObserver(()=>gl.resize());resize.observe(host.current!)
  return()=>{cancel();surface.removeEventListener("contextmenu",context);surface.removeEventListener("pointerdown",down);surface.removeEventListener("pointermove",move);surface.removeEventListener("pointerup",cancel);surface.removeEventListener("pointercancel",cancel);resize.disconnect();gl.remove();map.current=null}
 },[])
 const sourceMode=useRef(props.online)
 useEffect(()=>{
  if(map.current&&sourceMode.current!==props.online){
   sourceMode.current=props.online;ready(0);show('')
   map.current.setStyle(style(props.online),{diff:false})
  }
 },[props.online])
 useEffect(()=>{
  const gl=map.current;if(!loaded||!gl||!gl.getLayer('volume'))return
  gl.setLayoutProperty('footprints','visibility',props.buildings?'visible':'none')
  gl.setLayoutProperty('volume','visibility',props.buildings&&!props.flat?'visible':'none')
  for(const z of (props.online?[14]:levels))gl.setLayoutProperty('roads'+z,'visibility',props.roads?'visible':'none')

  gl.getSource<GeoJSONSource>('plan')?.setData({type:'FeatureCollection',features:(route?.legs||[]).map((coordinates,i)=>({type:'Feature',properties:{type:activeMode==='Transit'&&(route?.railFirst?i!==0:i!==1)?'Walk':activeMode},geometry:{type:'LineString',coordinates}}))})
  gl.setLayoutProperty('tracked-waypoint','visibility',props.labels?'visible':'none')
  gl.getSource<GeoJSONSource>('tasks')?.setData({type:'FeatureCollection',features:props.spots.flatMap(s=>s.point?[{type:'Feature' as const,properties:{task:s.id,title:s.title,tracked:s.id===props.tracked,selected:s.id===props.selected,dropped:s.choice==='Dropped'},geometry:{type:'Point' as const,coordinates:s.point}}]:[])})
 },[loaded,props.online,props.flat,props.labels,props.buildings,props.roads,props.spots,props.selected,props.tracked,activeMode,route])
 useEffect(()=>{if(loaded)map.current?.jumpTo({pitch:props.flat?0:55,bearing:props.flat?0:25})},[loaded,props.flat])
 useEffect(()=>{
  const gl=map.current, spot=latest.current.spots.find(s=>s.id===props.selected)
  const bounds:Record<string,[[number,number],[number,number]]>={Indonesia:[[94,-11.5],[142,6.5]],UK:[[-9,49],[2,61]],US:[[-171,18],[-66,72]]}
  if(loaded&&gl&&spot?.country&&bounds[spot.country]&&!spot.point){
   gl.fitBounds(bounds[spot.country],{padding:40,pitch:0,bearing:0,duration:0});return
  }
  const point=spot?.point||places.find(p=>p.links.includes(spot?.key||''))?.point; if(loaded && gl && point)gl.jumpTo({center:[point[0],point[1]],zoom:!spot?.point?10:spot.key?.startsWith('user-')||spot.city==='UK'&&point[1]<52?15.6:9})
 },[props.selected,loaded])
 return <>{moving&&<div className="moveNotice" role="status"><div><b>Move {moving.title}</b><small>Select a new map point or place.</small></div>{moving.id!=null&&<button onClick={()=>{props.manage("Remove objective pin",places.find(p=>p.links.includes(props.allTasks.find(t=>t.id===moving.id)?.key||""))||places[0],moving.id!,"","","");setMoving(null)}}>Clear pin</button>}<button onClick={()=>setMoving(null)}>Cancel</button></div>}{wheel&&<PinWheel key={wheel.choices?'choose':wheel.objective??wheel.place.id} chooseTarget={setWheel} followed={props.poi===wheel.place.id} branches={props.branches} activeBranch={props.activeBranch} manage={(action,id,title,note,branch)=>{props.manage(action,wheel.place,id,title,note,branch);setWheel(null);setOpened(null);setPlace(null);if(action==='Remove place pin'){if(temporary?.id===wheel.place.id)setTemporary(null);if(destinationId===wheel.place.id){setDestinationId('');setTarget('objective')}}}} tasks={props.allTasks} target={wheel} act={wheelAction} close={()=>setWheel(null)}/>}<div className="scene vector-map" ref={host} aria-label="MapLibre vector atlas" onKeyDown={e=>{if(e.key==='Home'){e.preventDefault();focus(false)}}}/>{(tracked||origin)&&loaded>0&&map.current&&<RouteTracker from={origin?.name||tracked?.title||''} to={origin?endName:next?.title} mode={activeMode} change={changeMode} map={map.current} route={route} placeView={!!origin} controls={<>
 {origin&&<div role="group" aria-label="Route target">{tracked&&<button aria-pressed={!placeView&&target!=='next'} onClick={()=>chooseTarget('objective')}>Tracked objective</button>}{next&&tracked&&<button aria-pressed={!placeView&&target==='next'} onClick={()=>chooseTarget('next')}>Next objective</button>}{destination&&<button aria-pressed={placeView} onClick={()=>chooseTarget('place',destination)}>Place destination</button>}</div>}
 {origin&&!route&&endPoint&&<small>{Math.round(new LngLat(...origin.point).distanceTo(new LngLat(endPoint[0],endPoint[1]))).toLocaleString()} m direct distance</small>}</>}/>}{loaded>0&&map.current&&props.labels&&props.spots.filter(s=>s.point).map(s=><BeaconMarker key={s.id} map={map.current!} task={s} tracked={s.id===props.tracked} open={openObjective}/>)}{loaded>0&&map.current&&places.filter(p=>p.id===props.poi||!p.links.length||props.spots.some(t=>p.links.includes(t.key||''))).map(p=><PlaceBadge key={p.id} map={map.current!} place={p} shared={props.labels&&props.spots.some(t=>t.point&&p.links.includes(t.key||''))} tracked={props.poi===p.id} ping={ping?.id===p.id} open={inspectPlace}/>)}
 {loaded>0&&map.current&&props.labels&&<CountryMarkers project={props.project} openProject={props.openProject} map={map.current} tasks={props.spots} open={openObjective}/>}
 {viewPlace&&<section className="geoFloating placeCard"><button className="closeCard" onClick={()=>setPlace(null)}>Close</button><small>POINT OF INTEREST</small><h3>{viewPlace.name}</h3><p>{viewPlace.precision}</p>{viewPlace.note&&<p>{viewPlace.note}</p>}{origin&&origin.id!==viewPlace.id&&<button onClick={()=>chooseTarget('place',viewPlace)}>Route here</button>} <button onClick={()=>{props.trackPlace(props.poi===viewPlace.id?null:viewPlace.id);setTarget('objective');setManual('')}}>{props.poi===viewPlace.id?'Untrack place':'Track place'}</button> <button onClick={()=>{setPing({id:viewPlace.id});map.current?.easeTo({center:viewPlace.point,duration:250})}}>Ping place</button>{ping?.id===viewPlace.id&&<small role="status">Pinging place</small>}<h4>Linked objectives in this mission</h4>{props.spots.filter(t=>viewPlace.links.includes(t.key||'')).map(t=><button className="directoryItem" key={t.id} onClick={()=>openObjective(t.id)}>{t.title}</button>)}{!props.spots.some(t=>viewPlace.links.includes(t.key||''))&&<p>No linked objective</p>}</section>}
 {map.current&&[temporary,ping?pulse:null].filter((p,i,arr):p is Place=>!!p&&!places.some(s=>s.id===p.id)&&arr.findIndex(s=>s?.id===p.id)===i).map(p=><PlaceBadge key={p.id} map={map.current!} place={p} shared={false} tracked={false} ping={ping?.id===p.id} open={inspectPlace}/>)}
 {openedTask&&map.current&&<WaypointCard details={props.details} place={linkedPlace?.name} anchor={linkedPlace?.point} inspectPlace={()=>linkedPlace&&inspectPlace(linkedPlace)} key={openedTask.id} map={map.current} task={openedTask} tasks={props.spots} tracked={props.tracked} track={props.track} note={props.note} drop={props.drop} openBoard={props.openBoard} close={()=>setOpened(null)}/ >}{note&&<output className="buildingNote" role="status">{note}{note.startsWith('Map error')&&<button onClick={()=>{show('');ready(0);map.current?.setStyle(style(latest.current.online),{diff:false})}}>Retry map</button>}<button aria-label="Dismiss"  onClick={()=>show('')}>×</button></output>}</>
})














