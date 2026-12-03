import {useCallback} from 'react'
import {BeaconMarker,RouteTracker,routeFor,type Mode} from './RouteTracker'
import {WaypointCard,photoStops,type WaypointRecord} from './WaypointCard'
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react'
import {Map as GLMap,addProtocol,setWorkerUrl,type StyleSpecification,type LayerSpecification,type SourceSpecification,type GeoJSONSource} from 'maplibre-gl'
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
 layers.push({id:'selected-building',minzoom:14,type:'line',source:'selection',paint:{'line-color':'#f5c875','line-width':3}},{id:'mission-pins',type:'circle',source:'tasks',paint:{'circle-radius':['case',['==',['get','selected'],true],8,5],'circle-color':['case',['==',['get','dropped'],true],'#88979a','#dfb477'],'circle-stroke-color':'#233b44','circle-stroke-width':2}})
 layers.push({id:'tracked-waypoint',type:'symbol',source:'tasks',filter:['==',['get','tracked'],true],layout:{'text-field':['concat','◆  ',['get','title']],'text-font':['Noto Sans Regular'],'text-size':14,'text-offset':[0,-1.4],'text-allow-overlap':true},paint:{'text-color':'#ffe0a4','text-halo-color':'#152831','text-halo-width':2}})
 return {version:8,glyphs:online?provider+'/fonts/{fontstack}/{range}.pbf':'aegis://font/{fontstack}/{range}.pbf',sources,layers}
}
export type MapActions={focus:(local:boolean)=>void}
type Props={online:boolean;flat:boolean;overview:(v:boolean)=>void;menu:()=>void;selected:number;spots:(Spot & WaypointRecord)[];tracked:number|null;track:(id:number|null)=>void;note:(id:number,value:string)=>void;drop:(id:number)=>void;openBoard:()=>void;pick:(n:number)=>void;labels:boolean;buildings:boolean;roads:boolean;initialLocal:boolean}
export const LondonMap=forwardRef<MapActions,Props>(function LondonMap(props,ref){
 const host=useRef<HTMLDivElement>(null),map=useRef<GLMap|null>(null),latest=useRef(props)
 const [opened,setOpened]=useState<number|null>(null)
 const openedTask=props.spots.find(s=>s.id===opened && s.id===props.selected)
 const [mode,setMode]=useState<Mode>('Walk')
 const stops=photoStops(props.spots)
 const tracked=props.spots.find(t=>t.id===props.tracked)
 const current=tracked||props.spots.find(t=>t.id===props.selected)
 const index=stops.findIndex(t=>t.id===current?.id)
 const next=index>=0?stops[index+1]:undefined
 const route=routeFor(current,next,tracked?mode:'Walk')
 const openTracked=useCallback(()=>{if(latest.current.tracked!=null){latest.current.pick(latest.current.tracked);setOpened(latest.current.tracked)}},[])
 latest.current=props
 const [loaded,ready]=useState(0),[note,show]=useState('')
 function focus(local:boolean){map.current?.jumpTo({center:local?london:[0,20],zoom:local?16:1.4,pitch:local&&!latest.current.flat?55:0,bearing:local&&!latest.current.flat?25:0});show('')}
 useImperativeHandle(ref,()=>({focus}))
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
  gl.on('contextmenu',e=>{e.originalEvent.preventDefault();latest.current.menu()})
  gl.on('click',e=>{
   const pin=gl.queryRenderedFeatures(e.point,{layers:['mission-pins']})[0]
   if(pin){const id=Number(pin.properties.task);latest.current.pick(id);setOpened(id);return}setOpened(null)
   const f=gl.queryRenderedFeatures(e.point,{layers:['volume','footprints']})[0]
   if(!f){show('');gl.getSource<GeoJSONSource>('selection')?.setData(empty);return}
   gl.getSource<GeoJSONSource>('selection')?.setData({type:'Feature',properties:{},geometry:f.geometry})
   show('Building footprint · '+(f.properties.render_height==null?'height unknown':f.properties.render_height+' m provider render height · measurement unverified'))
  })
  const resize=new ResizeObserver(()=>gl.resize());resize.observe(host.current!)
  return()=>{resize.disconnect();gl.remove();map.current=null}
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
  gl.setLayoutProperty('mission-pins','visibility',props.labels?'visible':'none')
  gl.getSource<GeoJSONSource>('plan')?.setData({type:'FeatureCollection',features:(route?.legs||[]).map((coordinates,i)=>({type:'Feature',properties:{type:tracked&&mode==='Transit'&&i!==1?'Walk':tracked?mode:'Walk'},geometry:{type:'LineString',coordinates}}))})
  gl.setLayoutProperty('tracked-waypoint','visibility',props.labels?'visible':'none')
  gl.getSource<GeoJSONSource>('tasks')?.setData({type:'FeatureCollection',features:props.spots.flatMap(s=>s.point?[{type:'Feature' as const,properties:{task:s.id,title:s.title,tracked:s.id===props.tracked,selected:s.id===props.selected,dropped:s.choice==='Dropped'},geometry:{type:'Point' as const,coordinates:s.point}}]:[])})
 },[loaded,props.online,props.flat,props.labels,props.buildings,props.roads,props.spots,props.selected,props.tracked,mode,route])
 useEffect(()=>{if(loaded)map.current?.jumpTo({pitch:props.flat?0:55,bearing:props.flat?0:25})},[loaded,props.flat])
 useEffect(()=>{
  const gl=map.current, spot=latest.current.spots.find(s=>s.id===props.selected)
  if(loaded && gl && spot?.point)gl.jumpTo({center:[spot.point[0],spot.point[1]],zoom:spot.city==='UK'&&spot.point[1]<52?15.6:9})
 },[props.selected,loaded])
 return <><div className="scene vector-map" ref={host} aria-label="MapLibre vector atlas" onKeyDown={e=>{if(e.key==='Home'){e.preventDefault();focus(false)}}}/>{tracked&&loaded&&map.current&&<><RouteTracker from={tracked} to={next} mode={mode} change={setMode} map={map.current} route={route}/>{props.labels&&<BeaconMarker map={map.current} task={tracked} open={openTracked}/>}</>}{openedTask&&map.current&&<WaypointCard key={openedTask.id} map={map.current} task={openedTask} tasks={props.spots} tracked={props.tracked} track={props.track} note={props.note} drop={props.drop} openBoard={props.openBoard} close={()=>setOpened(null)}/ >}{note&&<output className="buildingNote" role="status">{note}{note.startsWith('Map error')&&<button onClick={()=>{show('');ready(0);map.current?.setStyle(style(latest.current.online),{diff:false})}}>Retry map</button>}<button aria-label="Dismiss"  onClick={()=>show('')}>×</button></output>}</>
})



