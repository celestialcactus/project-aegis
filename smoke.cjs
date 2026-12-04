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
 await check("document.querySelector('.routeTracker strong').innerText==='Hanger Lane' && document.querySelector('.routeTracker').innerText.includes('Destination · Tower Bridge') && document.querySelector('.routeTracker').innerText.includes('Central line to Bank')");
 await click('Tracked objective');await pause(600);await shot('poi-route');
 await click('Walk');await check("document.querySelector('.routeTracker').innerText.includes('No offline walk route')");
 await click('Transit');await click('Next objective');
 await check("document.querySelector('.routeTracker strong').innerText==='Hanger Lane' && document.querySelector('.routeTracker').innerText.includes('Destination · St Dunstan in the East')");
 await click('Tracked objective');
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
 const branch=async name=>{await evaluate("(()=>{let s=document.querySelector('[aria-label=Mission]');s.value="+JSON.stringify(name)+";s.dispatchEvent(new Event('change',{bubbles:true}))})()");await pause(120)};
 await branch('Homeward crossing');await pick('JFK → Connecticut');await stateChange('Done');
 await check("document.body?.innerText.includes('Complete required predecessors first')");
 await branch('London arrival');await pick('Middle Eastern dinner');await click('Include in plan');
 await pick('Asian dinner');await click('Include in plan');await pick('Middle Eastern dinner');
 await check("document.querySelector('aside').innerText.includes('Candidate')");
 await branch('Photo day');await pick('Tower Bridge');await click('Geospatial');
 await check("Number(document.querySelector('.vector-map')?.dataset.idleZoom)>15");
 const wheelAction=async name=>{
  await evaluate("document.querySelector('.pinWheel [aria-label="+JSON.stringify(name)+"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");
  await pause(100);
 };
 const right=async (x,y)=>{
  for(const type of ['mousePressed','mouseReleased'])await rpc('Input.dispatchMouseEvent',{type,x,y,button:'right',clickCount:1});
  await check("!!document.querySelector('.pinWheel')");
 };
 await right(850,625);await check("Array.from(document.querySelectorAll('.pinWheel svg g')).map(g=>g.ariaLabel).join(',')==='Mark,Route to,Track,Ping'");await wheelAction('Mark');await shot('mark-wheel');await wheelAction('Place of interest');
 await evaluate("(()=>{let e=document.querySelector('.pinWheel input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'River viewpoint');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await click('Save place');await check("!!document.querySelector('[aria-label=\"Inspect place River viewpoint\"]')");
 const badge=await evaluate("(()=>{const r=document.querySelector('[aria-label=\"Inspect place River viewpoint\"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
 await right(...badge);await check("Array.from(document.querySelectorAll('.pinWheel svg g')).map(g=>g.ariaLabel).join(',')==='Mark,Edit,Move,Track,Remove'");await shot('place-actions');await wheelAction('Edit');
 await check("document.querySelector('.pinWheel input').value==='River viewpoint'");
 await evaluate("document.querySelector('.pinWheel input').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));document.querySelector('.wheelBackdrop').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))");
 await right(...badge);await wheelAction('Track');
 await check("document.querySelector('.routeTracker strong')?.textContent==='River viewpoint'");
 await right(890,615);await wheelAction('Ping');await wheelAction('Double pulse');
 await check("!!document.querySelector('.placeBadge.pinging')");
 await right(895,610);await wheelAction('Route to');await wheelAction('Walk');
 await check("document.querySelector('.routeTracker strong').textContent==='River viewpoint' && document.querySelector('.routeTracker').innerText.includes('Destination')");
 await click('Tracked objective');
 await pause(600);
 // Fit can move the original pin; use its current on-screen coordinates.
 const refreshed=await evaluate("(()=>{const r=document.querySelector('[aria-label=\"Inspect place River viewpoint\"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
 await right(...refreshed);await wheelAction('Mark');await wheelAction('Task objective');
 await evaluate("(()=>{let e=document.querySelector('.pinWheel select');e.value=[...e.options].find(o=>o.textContent.endsWith('Early dinner')).value;e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await click('Set objective location');await check("!!document.querySelector('[aria-label=\"Inspect objective Early dinner\"]')");
 await rpc('Page.reload',{});await check("document.querySelector('.routeTracker strong')?.textContent==='River viewpoint' && !!document.querySelector('[aria-label=\"Inspect objective Early dinner\"]')");
 const chooseHit=async(kind,title)=>{
  if(await evaluate("!!document.querySelector('.mapHitList')")){
   await evaluate("Array.from(document.querySelectorAll('.mapHitList>button')).find(b=>b.querySelector('small').textContent==="+JSON.stringify(kind)+"&&b.querySelector('strong').textContent==="+JSON.stringify(title)+").click()");
  }
 };
 const placeMenu=async()=>{
  const xy=await evaluate("(()=>{const r=document.querySelector('[aria-label=\"Inspect place River viewpoint\"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
  await right(...xy);await chooseHit('Place of interest','River viewpoint');
 };
 const field=async value=>evaluate("(()=>{const el=document.querySelector('.pinWheel input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,"+JSON.stringify(value)+");el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await check("!!document.querySelector('[aria-label=\"Inspect place River viewpoint\"]')");
 await placeMenu();await wheelAction('Mark');await wheelAction('Task objective');await shot('task-location-dialog');await click('Create new task');await field('Photograph the viewpoint');await click('Create task');
 await check("!!document.querySelector('[aria-label=\"Inspect objective Photograph the viewpoint\"]')");
 await click('Task board');await check("document.querySelector('.tasktile.chosen')?.innerText.includes('Photograph the viewpoint')");await click('Geospatial');
 await check("Number(document.querySelector('.vector-map')?.dataset.idleZoom)>15");
 const objectiveMenu=async title=>{
  await check("(()=>{const b=Array.from(document.querySelectorAll('[data-objective]')).find(b=>b.title==="+JSON.stringify(title)+");if(!b)return false;const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-objective]')===b})()");
  const xy=await evaluate("(()=>{const b=Array.from(document.querySelectorAll('[data-objective]')).find(b=>b.title==="+JSON.stringify(title)+");const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
  await right(...xy);await chooseHit('Task objective',title);await check("Array.from(document.querySelectorAll('.pinWheel svg g')).map(g=>g.ariaLabel).join(',')==='Edit,Move pin,Delete'");
 };
 await objectiveMenu('Photograph the viewpoint');await shot('objective-actions');await wheelAction('Edit');await field('New viewpoint photo');await click('Save changes');
 await objectiveMenu('New viewpoint photo');await wheelAction('Move pin');await click('Cancel');
 await objectiveMenu('New viewpoint photo');await wheelAction('Move pin');
 for(const type of ['mousePressed','mouseReleased'])await rpc('Input.dispatchMouseEvent',{type,x:870,y:490,button:'left',clickCount:1});
 await check("!document.querySelector('.moveNotice') && !!document.querySelector('[aria-label=\"Inspect objective New viewpoint photo\"]')");
 await objectiveMenu('New viewpoint photo');await wheelAction('Delete');await click('Delete objective');
 await check("!document.querySelector('[aria-label=\"Objective New viewpoint photo\"]') && !!document.querySelector('[aria-label=\"Inspect place River viewpoint\"]')");
 await placeMenu();await wheelAction('Edit');await field('River viewpoint');await click('Save changes');
 await placeMenu();await wheelAction('Move');await click('Cancel');
 await placeMenu();await wheelAction('Move');
 for(const type of ['mousePressed','mouseReleased'])await rpc('Input.dispatchMouseEvent',{type,x:880,y:510,button:'left',clickCount:1});
 await check("!document.querySelector('.moveNotice')");
 await pause(600);
 await objectiveMenu('Early dinner');await wheelAction('Move pin');await click('Clear pin');
 await check("!!document.querySelector('[aria-label=\"Objective Early dinner\"]') && !document.querySelector('[aria-label=\"Inspect objective Early dinner\"]')");
 await placeMenu();await wheelAction('Remove');await click('Cancel');
 await placeMenu();await wheelAction('Remove');await click('Remove place');
 await rpc('Page.reload',{});await check("document.querySelector('.missionDirectory') && !document.querySelector('[aria-label=\"Inspect place River viewpoint\"]') && !document.querySelector('[aria-label=\"Objective New viewpoint photo\"]')");
 const selectFilter=async(label,value)=>{await evaluate("(()=>{const s=document.querySelector('[aria-label="+label+"]');s.value="+JSON.stringify(value)+";s.dispatchEvent(new Event('change',{bubbles:true}))})()");await pause(120)};
 await selectFilter('Project','Reunification');await selectFilter('Pathway','US fiancé(e) · K-1');
 await check("document.querySelector('.missionDirectory').innerText.includes('Review K-1 eligibility') && !document.querySelector('.missionDirectory').innerText.includes('Tower Bridge')");
 await branch('Marriage paths · Indonesia');await check("document.querySelector('.countryGroup')?.textContent.includes('Indonesia') && document.querySelectorAll('[data-objective]').length===0");
 await check("document.querySelector('.countryLabel[data-country=Indonesia]')?.innerText.includes('Indonesia') && document.querySelector('.countryLabel[data-country=Indonesia]').innerText.includes('2 missions · 4 objectives')");
 const clickMapControl=async selector=>{
  const expression="(()=>{const b=document.querySelector("+JSON.stringify(selector)+");if(!b)return null;const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return b.contains(document.elementFromPoint(x,y))?{x,y}:null})()";
  await check(expression);const center=await evaluate(expression);
  for(const type of ['mousePressed','mouseReleased'])await rpc('Input.dispatchMouseEvent',{type,...center,button:'left',clickCount:1});
 };
 await clickMapControl('.countryLabel[data-country=Indonesia]');
 await check("document.querySelector('.countryObjectives')?.innerText.includes('Assess the divorce path')");
 await clickMapControl('.countryObjectives button');await check("document.querySelector('.objective-popup')?.innerText.includes('Indonesia · Country-wide')");
 await click('Open task');await check("document.querySelector('.tasktile.chosen')?.innerText.includes('Assess the annulment path')");
 await click('Sequence');await check("!!document.querySelector('[aria-label=\"Select Assess the divorce path\"]')");
 await click('Project overview');await check("document.querySelectorAll('.projectOverview button').length===4");
 await evaluate("Array.from(document.querySelectorAll('.projectOverview button')).find(b=>b.innerText.includes('US spouse')).click()");
 await check("document.querySelector('[aria-label=Pathway]').value==='US spouse' && Array.from(document.querySelectorAll('.tasktile')).some(b=>b.innerText.includes('Assess the annulment path'))");
 await rpc('Page.reload',{});await check("document.querySelector('[aria-label=Project]')?.value==='Reunification' && document.querySelector('[aria-label=Pathway]').value==='US spouse'");
 await selectFilter('Project','UK trip');await click('Project overview');await check("document.querySelectorAll('.projectOverview button').length===6");
 await evaluate("Array.from(document.querySelectorAll('.projectOverview button')).find(b=>b.innerText.includes('Photo day')).click()");
 await pick('Tower Bridge');await check("document.body.innerText.includes('270 minutes available') && document.body.innerText.includes('Try the south bank')");
 await click('Geospatial');await check("document.querySelector('.countryLabel[data-country=UK]')?.innerText.includes('UK trip · Project scope')");
 await click('World atlas');
 await check("document.querySelector('.vector-map').dataset.countryScale==='true' && document.querySelector('.countryLabel[data-country=UK] .countryTrackedName')?.innerText.includes('Tower Bridge') && [...document.querySelectorAll('.waypointBeacon,.placeBadge')].every(el=>el.getClientRects().length===0)");
 if(process.env.AEGIS_SCOPE_PREVIEW){
  await check("Number(document.querySelector('.vector-map').dataset.idleZoom)<2");
  const clip=await evaluate("(()=>{const r=document.querySelector('.countryLabel[data-country=UK]').getBoundingClientRect();return {x:Math.floor(r.x-85),y:Math.floor(r.y-64),width:Math.ceil(r.width+170),height:Math.ceil(r.height+128),scale:1}})()");
  const {data}=await rpc('Page.captureScreenshot',{format:'png',clip});
  require('node:fs').writeFileSync(process.env.AEGIS_SCOPE_PREVIEW,Buffer.from(data,'base64'));
 }
 await clickMapControl('.countryLabel[data-country=UK]');await check("document.querySelector('.countryObjectives .countryTracked')?.innerText.includes('Tower Bridge')");await check("document.querySelector('.countryObjectives').innerText.includes('Open Reunification overview')");await clickMapControl('.countryProject');
 await check("document.querySelectorAll('.projectOverview button').length===6 && document.querySelector('[aria-label=Project]').value==='UK trip'");
 console.log('PASS · browser interaction, reload, constraints and shared selection');
}
const timeout=setTimeout(()=>{browser.kill();process.exit(1)},150000);
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{clearTimeout(timeout);if(socket)socket.close();browser.kill()});
