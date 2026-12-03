const {spawn} = require('node:child_process');
const {mkdtempSync,readFileSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join,resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const profile=mkdtempSync(join(tmpdir(),'aegis-test-'));
const browser=spawn(process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 ['--headless','--disable-gpu','--disable-background-networking','--disable-sync','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],
 {stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true});
let seq=0,socket;
const waiting=new Map();
async function connect(){
 for(let i=0;i<100;i++){
 try{
 const [port,path]=readFileSync(join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);
 socket=new WebSocket('ws://127.0.0.1:'+port+path);
 await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail});
 socket.onmessage=e=>{const msg=JSON.parse(e.data);waiting.get(msg.id)?.(msg);waiting.delete(msg.id)};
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
 await rpc('Page.navigate',{url:pathToFileURL(resolve('index.html')).href});
 async function ready(){for(let i=0;i<80;i++){if(await evaluate("!!document.querySelector('#complete')"))return;await new Promise(r=>setTimeout(r,50))}throw Error('Page unavailable')}
 await ready();
 const check=async expr=>assert.equal(await evaluate(expr),true,expr);
 await check("$('budget').textContent.includes('330')");
 await evaluate("$('depart').value='12:30';$('depart').dispatchEvent(new Event('change'))");
 for(const view of ['Geo Map','Dependency Graph','Task Manager']){
 await evaluate('document.querySelector(\'[data-view="'+view+'"]\').click()');
 await check("$('heading').textContent.includes('270') && $('detail').textContent.includes('270') && $('detail').textContent.includes('Tower Bridge')");
 }
 await evaluate("document.querySelector('[data-id=\"4-2\"]').click();$('choice').click()");
 await check("choice(record('4-2'))==='Dropped' && !actual(record('4-2')) && !$('complete').disabled");
 await rpc('Page.reload',{});await new Promise(r=>setTimeout(r,250));await ready();
 await check("state.departure==='12:30' && state.id==='4-2' && choice(record('4-2'))==='Dropped'");
 for(const id of ['4-1','4-3']){
 await evaluate("select('"+id+"')");
 await check("!$('choice') && $('detail').textContent.includes('Pinned')");
 }
 await evaluate("select('4-3');$('complete').click()");
 await check("actual(record('4-3')) && !actual(record('4-1'))");
 await evaluate("select('5-2')");await check("$('complete').disabled");
 await evaluate("select('5-1');$('complete').click();select('5-2')");await check("!$('complete').disabled");
 await evaluate("select('2-3');$('choice').click();select('2-4');$('choice').click()");
 await check("choice(record('2-3'))==='Candidate' && choice(record('2-4'))==='Included'");
 console.log('PASS · browser interaction, reload, constraints and shared selection');
}
const timeout=setTimeout(()=>{browser.kill();process.exit(1)},30000);
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{clearTimeout(timeout);if(socket)socket.close();browser.kill()});

