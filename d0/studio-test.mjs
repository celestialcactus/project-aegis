import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
for(const [width,height] of [[1920,1080],[2560,1440],[390,844]]){
const page=await browser.newPage({viewport:{width,height}})
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('https://tiles.openfreemap.org/')&&!(process.env.ATLAS_URL&&r.url().startsWith(process.env.ATLAS_URL)))errors.push(r.url())})
if(process.env.ATLAS_URL)await page.goto(process.env.ATLAS_URL);else {await page.context().setOffline(true);await page.setContent(readFileSync('AEGIS-D0.html','utf8'))}
const click=name=>page.getByRole('button',{name,exact:true}).click()
const capture=async name=>{assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(width!==390)await page.screenshot({path:'captures/studio-'+width+'-'+name+'.png'})}
const map=page.getByLabel('MapLibre vector atlas')
await page.waitForFunction(()=>Number(document.querySelector('.vector-map')?.dataset.zoom)>0,null,{timeout:45000})
assert.equal(await page.getByRole('button',{name:'2D',exact:true}).getAttribute('aria-pressed'),'true')
await capture('world-plan');await click('City of London')
await page.waitForFunction(()=>Number(document.querySelector('.vector-map').dataset.zoom)>=15)
const box=await map.boundingBox()
let found=false
for(let pass=0;pass<3&&!found;pass++){
 for(let k=0;k<24&&!found;k++){await page.mouse.click(box.width*(.29+(k%6)*.06),box.height*(.4+Math.floor(k/6)*.06));found=(await page.locator('.buildingNote').textContent({timeout:200}).catch(()=>''))?.includes('Building footprint')}
}
assert(found,'building selection');await capture('london');await click('3D')
await page.waitForFunction(()=>Number(document.querySelector('.vector-map').dataset.pitch)>50 && Number(document.querySelector('.vector-map').dataset.visibleVolumes)>0)
await capture('london-relief');await click('2D');await click('World atlas')
const feed=page.getByRole('region',{name:'Mission news'});assert.equal(await feed.locator('article').count(),4)
await feed.getByRole('button',{name:'Mark reviewed'}).first().click()
await page.getByLabel('Mission set').selectOption('Reunification');assert.equal(await feed.locator('article').count(),2);await page.getByLabel('Mission set').selectOption('All missions')
const nav=name=>page.locator('nav button').filter({hasText:name}).click()
await nav('Task board');await click('Add state');await page.getByLabel('State name').fill('Awaiting evidence');await click('Create state');await click('Add task');await page.getByLabel('Task title').fill('Verify sample timetable');await click('Create task')
await page.getByLabel('Task state').selectOption('Awaiting evidence');assert.match(await page.locator('.lane').last().innerText(),/Verify sample timetable/);await capture('board')
await nav('Sequence');await page.getByLabel('Required predecessor').selectOption('2');await click('Link prerequisite');assert.match(await page.locator('.prereq').innerText(),/Compare fallback services/);await page.getByLabel('Selected task').selectOption('2');await page.getByLabel('Required predecessor').selectOption('7');await click('Link prerequisite');assert.match(await page.getByRole('status').innerText(),/cycle/);await page.getByLabel('Selected task').selectOption('7');await page.getByLabel('Task state').selectOption('Done');assert.match(await page.getByRole('status').innerText(),/predecessors first/);await capture('sequence');await click('Remove TK–002');await page.getByLabel('Task state').selectOption('Done');await nav('Geospatial');assert.equal(await page.getByLabel('Task state').inputValue(),'Done');await click('Discreet off');assert.doesNotMatch(await page.locator('body').innerText(),/timetable/)
assert.deepEqual(errors,[]);await page.close();console.log('Studio checks passed at',width,height)
}
}finally{await browser.close()}
