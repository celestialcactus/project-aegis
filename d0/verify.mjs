import {chromium} from 'playwright-core'
import {mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']})
const page=await browser.newPage()
const errors=[],remote=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())})
const click=name=>page.getByRole('button',{name,exact:true}).click()
const go=name=>page.locator('nav button').filter({hasText:name}).click()
const screens=['Portfolio','Mission detail','Strategy','Geography','Intelligence','Operations','Restricted reference']
mkdirSync('captures',{recursive:true})
try{
const loadFixture=async()=>{await page.setContent(readFileSync('AEGIS-casebook.html','utf8'));await click('Earlier explorations')}
await loadFixture()
for(const [width,height] of [[1920,1080],[2560,1440],[1280,800],[390,844]]){
await page.setViewportSize({width,height})
for(let c=0;c<3;c++){
await page.getByLabel('Concept').selectOption(String(c))
for(const s of screens){await go(s);assert(await page.locator('h1').isVisible());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),s+' overflow '+width)
if(width===1920)await page.screenshot({path:'captures/'+['command','workbench','minimal'][c]+'-'+s.replaceAll(' ','-')+'.png'})
}}}
await go('Strategy');await click('Preview scenario');assert(await page.getByText('Verify reserve capacity',{exact:false}).first().isVisible());await click('Return to baseline');assert.equal(await page.getByText('Verify reserve capacity',{exact:false}).count(),0)
await click('Show table');await click('Show graph')
await go('Intelligence');await click('Inspect evidence');await page.keyboard.press('Escape');assert.equal(await page.locator('dialog').count(),0);await click('Approve revision')
for(const s of ['Portfolio','Strategy','Geography','Operations']){await go(s);if(s==='Geography'){await page.getByLabel('Inspect record').selectOption('manifest');await click('Inspect harbor mission')}assert.match(await page.locator('main').innerText(),/R08/);assert.match(await page.locator('main').innerText(),({Portfolio:/3 total/,Strategy:/Verify reserve capacity/,Geography:/East Shelf/,Operations:/Verify reserve capacity/})[s])}
await page.getByRole('button',{name:'Discreet off'}).click();assert.doesNotMatch(await page.locator('main').innerText(),/Harbor continuity|Verify reserve capacity/)
await page.reload();await loadFixture();await go('Intelligence');await click('Reject proposal');await go('Portfolio');assert.match(await page.locator('main').innerText(),/R07/);assert.match(await page.locator('main').innerText(),/2 total/)
await click('Open interview atlas')
for(const [width,height] of [[1920,1080],[2560,1440],[390,844]]){
 await page.setViewportSize({width,height})
 const map=page.getByLabel('Interactive world atlas')
 await map.focus();await page.keyboard.press('Home')
 await map.click({button:'right'})
 const scope=page.getByLabel('Mission set')
 await scope.selectOption('Harbor')
 assert.equal(await page.getByRole('button',{name:'Boston task'}).count(),0)
 assert.equal(await page.getByRole('button',{name:'Singapore task'}).count(),1)
 await scope.selectOption('All missions');await page.keyboard.press('Escape')
 await map.scrollIntoViewIfNeeded()
 const box=await map.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
 await page.mouse.move(x,y);await page.mouse.wheel(0,-400)
 await page.waitForFunction(()=>Number(document.querySelector('[data-camera]').getAttribute('data-camera'))>1)
 const cam=page.locator('[data-camera]'),before=await cam.getAttribute('transform')
 await page.mouse.down();await page.mouse.move(x+45,y+18,{steps:5});await page.mouse.up()
 assert.notEqual(await cam.getAttribute('transform'),before)
 await map.focus();await page.keyboard.press('Home')
 if(width===1920)await page.locator('.locale').screenshot({path:'captures/Global-atlas.png'})
 await page.getByRole('button',{name:'Boston task'}).click()
 await click(await page.getByRole('button',{name:'Pin interview venue'}).count()?'Pin interview venue':'Focus venue')
 assert(await page.getByText(/Illustrative 3D massing/).isVisible())
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(width===1920)await page.locator('.locale').screenshot({path:'captures/Interview-venue.png'})
}
await click('Layers');await page.getByLabel('Supplementary package',{exact:true}).check()
await page.getByLabel('Transit',{exact:true}).uncheck();await page.keyboard.press('Escape')
assert.equal(await page.locator('.mapframe polyline').count(),0)
await page.getByLabel('Inspect record').selectOption('Supplementary package')
assert.match(await page.locator('.geoRecord').innerText(),/No geographic extent/)
await page.getByLabel('Inspect record').selectOption('Dependencies');await click('Open dependency in Strategy')
assert.match(await page.locator('.interviewcard').innerText(),/Confirm reception hours/)
console.log('Passed world pan, wheel zoom, context menu, mission isolation, pin, massing, layers and source navigation.')
assert.deepEqual(errors,[]);assert.deepEqual(remote,[])
console.log('Passed 84 concept/workspace/viewport checks, branch isolation, graph toggle, inspector Escape, approval projections, discreet objective display and rejection. No page errors or remote requests.')
}finally{await browser.close()}
