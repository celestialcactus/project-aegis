import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
try{
for(const width of [1920,2560])for(let c=0;c<3;c++){
const page=await browser.newPage({viewport:{width,height:width===1920?1080:1440}})
const failures=[]
page.on('pageerror',e=>failures.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())})
const load=async()=>{await page.setContent(readFileSync('AEGIS-casebook.html','utf8'));await page.getByLabel('Concept').selectOption(String(c))}
const b=s=>page.getByRole('button',{name:s,exact:true}),click=s=>b(s).click(),nav=s=>page.locator('nav').getByRole('button',{name:s,exact:true}).click()
const sees=async re=>assert.match(await page.locator('main').innerText(),re)
const snap=async s=>{assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'captures/case-'+width+'-'+c+'-'+s+'.png'})}
await load();await snap('portfolio');await click('Explore pathways');await sees(/Prior marital status unresolved/);await sees(/Deadline unknown/);await click('Model residency loss');await sees(/Actual deadline unknown/);await click('Discard scenario')
await click('Review research handoff');await click('Import HND–001');await snap('proposal');await click('Reject proposal');await sees(/Rejected · R001/)
await page.reload();await load();await nav('Intelligence');await click('Import HND–001');await click('Approve research plan')
for(const tab of ['Portfolio','Mission','Geography','Operations','History']){await nav(tab);await sees(/R002/);await sees(tab==='Geography'?/Indonesia/:tab==='Operations'?/O–06/:/recognition/i)}
await click('Undo recognition patch');await sees(/R003 · Reversed/);await nav('Operations');assert.doesNotMatch(await page.locator('main').innerText(),/O–06/)
await nav('Intelligence');await click('Accept verified mitigation');await sees(/Advice channel verified/)
await nav('Operations');await click('Record synthetic test');await nav('Portfolio');await click('Open travel atlas');await sees(/Backup method verified/)
await click('Import sample itinerary');assert(await b('Confirm draft mission').isDisabled());await page.getByLabel('Confirm broad regional matches').check();await page.getByLabel('Retain unknown western visit dates').check();await click('Confirm draft mission')
for(const [event,status] of [['Upland weather watch','Overlaps'],['Metro works notice','Expired'],['Regional connectivity notice','Unknown'],['Airport transfer notice','Overlaps']]){await page.getByRole('button',{name:new RegExp(event+' '+status)}).click();await sees(new RegExp('Temporal result · '+status))}
await click('Accept travel assessment');await snap('travel');await click('Layers');await page.getByLabel('Environment',{exact:true}).uncheck();await click('Done');assert.equal(await page.getByRole('button',{name:/Upland weather watch/}).count(),0)
await page.getByLabel('Timeline filter').selectOption('Expired');await sees(/Metro works notice/);await click('Close travel mission');await sees(/Collection stopped/);await click('Record sample observation');await sees(/Other outcomes unknown/)
await nav('Portfolio');await click('Open reference');await sees(/Professional review pending/);await nav('Operations');assert.doesNotMatch(await page.locator('main').innerText(),/Professional review pending|REF–004/)
await click('Discreet off');assert.doesNotMatch(await page.locator('body').innerText(),/Reunification|Indonesia|UK travel|recognition|dissolution/i)
assert.deepEqual(failures,[]);await page.close();console.log('Six journeys passed',width,c)
}
}finally{await browser.close()}
