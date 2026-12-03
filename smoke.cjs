const {spawn} = require('node:child_process');
const {mkdtempSync,readFileSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join,resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const profile=mkdtempSync(join(tmpdir(),'aegis-test-'));
const browser=spawn(process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 ['--headless','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking','--disable-sync','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],
 {stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true});
let seq=0,socket;
const waiting=new Map();
async function connect(){
 for(let i=0;i<100;i++){
 try{
 const [port,path]=readFileSync(join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);
 socket=new WebSocket('ws://127.0.0.1:'+port+path);
 await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail});
 socket.onmessage=e=>{const msg=JSON.parse(e.data);if(msg.method==="Runtime.exceptionThrown")console.error(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);waiting.get(msg.id)?.(msg);waiting.delete(msg.id)};
 return;
 }catch{await new Promise(r=>setTimeout(r,100))}
 }
 throw Error('Local browser debugging connection unavailable');
}function call(method,params={},sessionId){
 const id=++seq;
 return new Promise((ok,fail)=>{
 waiting.set(id,m=>m.error?fail(Error(m.error.message)):ok(m.result));
 socket.send(JSON.stringify({id,method,params,sessionId}));
 });
}
async function run(){await connect();
 const {targetId}=await call('Target.createTarget',{url:'about:blank'});
 const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
 const rpc=(m,p)=>call(m,p,sessionId);
 const evaluate=async expression=>{
 const r=await rpc('Runtime.evaluate',{expression,returnByValue:true});
 assert.ok(!r.exceptionDetails,r.exceptionDetails?.exception?.description);
 return r.result.value;
 };
 await rpc('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});await rpc('Runtime.enable',{});await rpc('Page.navigate',{url:pathToFileURL(resolve('index.html')).href});
 const pause=ms=>new Promise(ok=>setTimeout(ok,ms));
 const check=async expression=>{
  for(let i=0;i<160;i++){if(await evaluate(expression))return;await pause(80)}
  throw Error('Failed: '+expression+' · '+await evaluate("document.body?.innerText.slice(0,1400)"));
 };
 const click=async label=>{await evaluate("Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim().endsWith("+JSON.stringify(label)+")).click()");await pause(120)};
 const pick=async title=>{
  if(await evaluate("!!document.querySelector('.missionDirectory')")){
   await evaluate("Array.from(document.querySelectorAll('.directoryItem')).find(b=>b.getAttribute('aria-label')==="+JSON.stringify('Objective '+title)+").click()");await pause(200);return
  }

  await evaluate("(()=>{let s=document.querySelector('[aria-label=\"Selected task\"]');s.value=Array.from(s.options).find(o=>o.textContent.endsWith("+JSON.stringify(title)+")).value;s.dispatchEvent(new Event('change',{bubbles:true}))})()");
  await pause(120);
 };
 await check("document.body?.innerText.includes('330 minutes available')");
 await check("document.querySelectorAll('canvas.maplibregl-canvas').length>0");
 const shot=async name=>{if(process.env.AEGIS_SCREENSHOTS){const {data}=await rpc('Page.captureScreenshot',{format:'png'});require('node:fs').writeFileSync(join(process.env.AEGIS_SCREENSHOTS,name+'.png'),Buffer.from(data,'base64'))}};await check("document.querySelector('.vector-map')?.dataset.idleZoom >= 15");await shot('atlas');
 await check("document.querySelectorAll('.waypointBeacon.normal svg').length===4");
 const crossing=require('./d0/photo-routes.json')['4-1/4-3'].Walk.legs[0];
 assert(crossing.some(([lng,lat])=>lat>51.5068&&lng>-.075),'Use the north end of Tower Bridge');
 assert(crossing.every(([lng])=>lng>-.085),'Avoid London Bridge');
 const center=await evaluate("(()=>{const r=document.querySelector('[aria-label=\"Inspect objective Tower Bridge\"]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
 for(const type of ['mousePressed','mouseReleased'])await rpc('Input.dispatchMouseEvent',{type,...center,button:'left',clickCount:1});
 await check("document.querySelector('.objective-popup h3')?.textContent==='Tower Bridge'");
 await click('Track objective');
 await check("document.querySelector('.waypointBeacon svg path') && document.querySelector('.routeTracker')?.innerText.includes('Shad Thames')");
 await click('Transit');await check("document.querySelector('.routeTracker').innerText.includes('Druid Street')");
 await click('Car');await check("document.querySelector('.routeTracker').innerText.includes('0.66 km')");
 await click('Walk');
 await evaluate("(()=>{const el=document.querySelector('.objective-popup textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,'Try the south bank');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await click('Save note');await click('Drop Shad Thames');
 await check("document.querySelector('.objective-popup strong')?.textContent==='St Dunstan in the East'");
 await check("document.querySelector('.routeTracker').innerText.includes('St Dunstan in the East') && document.querySelector('.routeTracker').innerText.includes('1.47 km')");
 await click('Transit');await check("document.querySelector('.routeTracker').innerText.includes('Tower Gateway Station')");
 await click('Car');await check("document.querySelector('.routeTracker').innerText.includes('1.09 km')");
 await click('Walk');await click('Show route');await pause(550);await shot('street-route');
 await shot('waypoint');
 await evaluate("document.querySelector('.missionDirectory summary').click()");
 await click('Hanger Lane');await click('Track place');await click('Ping place');
 await shot('place-ping');await check("document.querySelector('.placeBadge.followed.pinging') && document.querySelector('.routeTracker').innerText.includes('Tower Bridge')");
 await click('Route here');
 await check("document.querySelector('.routeTracker')?.innerText.includes('Destination · Hanger Lane') && document.querySelector('.routeTracker').innerText.includes('westbound Central line') && !!document.querySelector('.waypointBeacon.tracked')");
 await pause(600);await shot('poi-route');
 await click('Walk');await check("document.querySelector('.routeTracker').innerText.includes('direct distance') && document.querySelector('.routeTracker').innerText.includes('No offline walk route')");
 await click('Transit');await click('Next objective');
 await check("document.querySelector('.routeTracker').innerText.includes('Next · St Dunstan in the East') && !!document.querySelector('.placeBadge.followed')");
 await click('Tracked POI');await check("document.querySelector('.routeTracker').innerText.includes('westbound Central line')");
 await click('Next objective');
 await evaluate("Array.from(document.querySelectorAll('.missionDirectory details button')).find(b=>b.textContent.includes('Hanger Lane')).click()");
 await evaluate("Array.from(document.querySelectorAll('.placeCard .directoryItem')).find(b=>b.innerText.includes('Return')).click()");
 await check("document.querySelector('.objective-popup h3')?.innerText.includes('Return')");
 await pick('Early dinner');
 await check("document.querySelector('.geoFloating.objective-popup')?.innerText.includes('Location unknown') && document.querySelector('.routeTracker').innerText.includes('Tower Bridge')");
 await pick('Tower Bridge');await click('Open task');
 await check("Array.from(document.querySelectorAll('.tasktile')).some(el=>['Tower Bridge','Tracked objective','Try the south bank'].every(v=>el.innerText.includes(v)))");
 await rpc('Page.reload',{});await pause(500);
 await check("document.querySelector('.tasktile.chosen')?.innerText.includes('Try the south bank')");
 await pick('Shad Thames');await click('Include in plan');await pick('Tower Bridge');await click('Geospatial');
 await check("Number(document.querySelector('.vector-map')?.dataset.idleZoom)>15");
await click('3D');await check("Number(document.querySelector('.vector-map')?.dataset.visibleVolumes)>0");await shot('buildings-3d');await click('2D');
 await pick('Shad Thames');
 await check("(document.querySelector('.directoryItem[aria-current=true] b')?.textContent||document.querySelector('aside h2')?.textContent)==='Shad Thames'");
 await click('Drop from plan');
 await evaluate("(()=>{let el=document.querySelector('input[type=time]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'12:30');el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await check("document.body?.innerText.includes('270 minutes available')");
 for(const tab of ['Task board','Sequence','Geospatial']){
  await click(tab);await check("(document.querySelector('.directoryItem[aria-current=true] b')?.textContent||document.querySelector('aside h2')?.textContent)==='Shad Thames' && document.body?.innerText.includes('270 minutes available')");
  await shot(tab);if(tab==='Task board')await check("document.querySelectorAll('.lane').length===4");
  if(tab==='Sequence')await check("document.querySelectorAll('.sequenceScroll path[stroke-dasharray]').length>0");
 }
 await rpc('Page.reload',{});await pause(350);
 await check("document.querySelector('.vector-map')?.dataset.idleZoom !== undefined && !!document.querySelector('.missionDirectory')");await pick('Shad Thames');await check("document.body?.innerText.includes('270 minutes available') && (document.querySelector('.directoryItem[aria-current=true] b')?.textContent||document.querySelector('aside h2')?.textContent)==='Shad Thames' && document.body?.innerText.includes('Include in plan')");
 for(const title of ['Tower Bridge','St Dunstan in the East']){
  await pick(title);await check("document.querySelector('.objective-popup').innerText.includes('Pinned') && !document.querySelector('.objective-popup').innerText.includes('Drop from plan')");
 }
 await click('Task board');
 const stateChange=value=>evaluate("(()=>{let s=document.querySelector('[aria-label=\"Task state\"]');s.value="+JSON.stringify(value)+";s.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await stateChange('Done');await check("document.querySelector('aside').innerText.includes('Recorded complete')");
 const branch=async name=>{await evaluate("(()=>{let s=document.querySelector('.heading select');s.value="+JSON.stringify(name)+";s.dispatchEvent(new Event('change',{bubbles:true}))})()");await pause(120)};
 await branch('Homeward crossing');await pick('JFK → Connecticut');await stateChange('Done');
 await check("document.body?.innerText.includes('Complete required predecessors first')");
 await branch('London arrival');await pick('Middle Eastern dinner');await click('Include in plan');
 await pick('Asian dinner');await click('Include in plan');await pick('Middle Eastern dinner');
 await check("document.querySelector('aside').innerText.includes('Candidate')"); console.log('PASS · browser interaction, reload, constraints and shared selection');
}
const timeout=setTimeout(()=>{browser.kill();process.exit(1)},90000);
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{clearTimeout(timeout);if(socket)socket.close();browser.kill()});
















