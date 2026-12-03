import {readFileSync} from 'node:fs'
import {PbfReader} from 'pbf'
import {VectorTile} from '@mapbox/vector-tile'
const tile=new VectorTile(new PbfReader(readFileSync(process.argv[2])))
const rows=[]
for(const name of ['landcover','landuse','park','water','waterway','boundary','building','transportation','transportation_name','water_name','place','poi']){
 const layer=tile.layers[name];if(!layer)continue
 for(let i=0;i<layer.length;i++){
  const f=layer.feature(i),p=f.properties
  if(name==='poi'&&!(p.class==='railway'||p.subclass==='station'))continue
  rows.push([name,p.class,p['name:en']||p.name,p.admin_level,p.render_height,p.rank,f.type,f.loadGeometry().map(r=>r.map(v=>[Math.round(v.x*768/layer.extent),Math.round(v.y*768/layer.extent)]))])
 }
}
console.log(JSON.stringify(rows))
