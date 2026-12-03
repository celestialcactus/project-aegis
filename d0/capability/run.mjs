import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const fetchFile=promisify(execFile)
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
const server=createServer(async(req,res)=>{try{const pathname=new URL(req.url,'http://localhost').pathname
 if(!/^\/(capability\/(index\.html|map\.mjs)|node_modules\/maplibre-gl\/dist\/[\w.-]+)$/.test(pathname)){res.writeHead(404).end();return}
 const data=await readFile(resolve(root,'.'+pathname));res.setHeader('Content-Type',({'.mjs':'text/javascript','.html':'text/html','.css':'text/css'})[extname(pathname)]||'application/octet-stream');res.end(data)}catch{res.writeHead(404).end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const results=[]
try{for(const [city,lng,lat] of [['London',-.092,51.514],['Amsterdam',4.8952,52.3713]]){
 const page=await browser.newPage({viewport:{width:960,height:640}})
 await page.route('https://tiles.openfreemap.org/**',async route=>{
  const url=route.request().url()
  assert(/^https:\/\/tiles\.openfreemap\.org\/planet(?:$|\/[\w-]+\/\d+\/\d+\/\d+\.pbf$)/.test(url))
  try{const {stdout}=await fetchFile('curl',['-fsS','--compressed','--retry','2','--max-time','30',url],{encoding:'buffer',maxBuffer:8*1024*1024});await route.fulfill({body:stdout,contentType:url.endsWith('pbf')?'application/x-protobuf':'application/json',headers:{'access-control-allow-origin':'*'}})}catch(e){console.error('Tile fetch failed',url,e.message);await route.abort()}
 })
 const urls=new Set(),fail=[]
 page.on('request',r=>{if(r.url().startsWith('https:'))urls.add(r.url())});page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')fail.push([r.url(),r.failure()?.errorText])})
 page.on('pageerror',e=>console.error(e.message))
 try{
 await page.goto('http://127.0.0.1:'+server.address().port+'/capability/index.html?'+new URLSearchParams({city,lng,lat}))
 const ready=()=>page.waitForFunction(()=>window.atlas?.loaded()&&atlas.areTilesLoaded(),null,{timeout:45000})
 await ready()
 const stages=[]
 for(const z of [5,11,16.6]){
 await page.evaluate(z=>atlas.jumpTo({zoom:z}),z);await ready()
 const n=await page.evaluate(()=>atlas.queryRenderedFeatures({layers:['roads','water','footprints']}).length)
 assert(n>0);stages.push({zoom:z,renderedFeatureHits:n})
 }
 const point=await page.evaluate(()=>{for(let y=200;y<560;y+=7)for(let x=310;x<850;x+=7)if(atlas.queryRenderedFeatures([x,y],{layers:['footprints']}).length)return {x,y}})
 assert(point);await page.mouse.click(point.x,point.y);await page.waitForFunction(()=>window.selection)
 await page.locator('#tilt').click();await ready()
 const stats=await page.evaluate(()=>({pitch:atlas.getPitch(),bearing:atlas.getBearing(),selection,positiveHeightHits:atlas.queryRenderedFeatures({layers:['volume']}).filter(f=>Number(f.properties.render_height)>0).length,taskHits:atlas.queryRenderedFeatures({layers:['tasks']}).length,errors:problems}))
 assert(Math.abs(stats.pitch-55)<.001);assert(stats.positiveHeightHits>0);assert(stats.taskHits>0);assert.deepEqual(stats.errors,[]);assert.equal(fail.length,0)
 assert([...urls].every(s=>/^https:\/\/tiles\.openfreemap\.org\/planet(?:$|\/[\w-]+\/\d+\/\d+\/\d+\.pbf$)/.test(s)))
 await page.screenshot({path:resolve(root,'capability',city+'.png')})
 results.push({city,center:[lng,lat],stages,...stats,remoteTileURLs:[...urls].filter(u=>u.endsWith('.pbf')).length,sampleTile:[...urls].find(u=>u.endsWith('.pbf'))});console.log(JSON.stringify(results.at(-1)))
 }catch(e){console.error(city,fail.slice(0,3),await page.evaluate(()=>window.problems));throw e}finally{await page.close()}
}
await writeFile(resolve(root,'capability/results.json'),JSON.stringify(results,null,2))
}finally{await browser.close();server.close()}
