import {Map as Atlas,setWorkerUrl} from '../node_modules/maplibre-gl/dist/maplibre-gl.mjs'
setWorkerUrl(new URL('../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',import.meta.url).href)
const params=new URLSearchParams(location.search)
const center=[Number(params.get('lng')),Number(params.get('lat'))]
document.querySelector('#city').textContent=params.get('city')
const source='basemap',localTitle='Synthetic review task'
const layer=(id,type,sourceLayer,paint,extra={})=>({id,type,source,'source-layer':sourceLayer,paint,...extra})
const style={version:8,sources:{
 basemap:{type:'vector',url:'https://tiles.openfreemap.org/planet',attribution:'© OpenStreetMap contributors · OpenFreeMap · OpenMapTiles'},
 tasks:{type:'geojson',data:{type:'FeatureCollection',features:[{type:'Feature',properties:{title:localTitle},geometry:{type:'Point',coordinates:center}}]}}
},layers:[
 {id:'ground',type:'background',paint:{'background-color':'#324650'}},
 layer('parks','fill','park',{'fill-color':'#36574f'}),
 layer('water','fill','water',{'fill-color':'#132d3c'}),
 layer('roads','line','transportation',{'line-color':['match',['get','class'],['primary','motorway','trunk'],'#c6a377','#738991'],'line-width':['interpolate',['linear'],['zoom'],5,0.5,17,3]}),
 layer('footprints','fill','building',{'fill-color':'#65808a','fill-outline-color':'#334f59'}),
 layer('volume','fill-extrusion','building',{'fill-extrusion-color':'#8eaaa9','fill-extrusion-height':['to-number',['get','render_height'],0],'fill-extrusion-base':['to-number',['get','render_min_height'],0]}, {filter:['all',['has','render_height'],['!=',['get','hide_3d'],true]],layout:{visibility:'none'}}),
 {id:'tasks',source:'tasks',type:'circle',paint:{'circle-radius':6,'circle-color':'#f0bd72','circle-stroke-width':2,'circle-stroke-color':'#18252e'}}
]}
const map=new Atlas({container:'map',style,center,zoom:5,pitch:0,attributionControl:{compact:false},fadeDuration:0})
window.atlas=map;window.problems=[]
map.on('error',e=>window.problems.push(e.error?.message||String(e.error)))
map.on('click',e=>{
 const f=map.queryRenderedFeatures(e.point,{layers:['volume','footprints']})[0];if(!f)return
 const h=f.properties.render_height
 window.selection={id:f.id??null,geometry:f.geometry.type,height:h??null,properties:f.properties}
 document.querySelector('#info').textContent=h==null?'Height unknown · footprint only':h+' m · provider render height; measurement provenance unknown'
})
document.querySelector('#tilt').onclick=()=>{const tilted=map.getPitch()>0;map.setLayoutProperty('volume','visibility',tilted?'none':'visible');map.jumpTo({pitch:tilted?0:55,bearing:tilted?0:28})}
