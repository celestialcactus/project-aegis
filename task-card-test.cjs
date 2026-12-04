const {chromium}=require('./d0/node_modules/playwright-core')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']})
try{const p=await b.newPage({viewport:{width:1600,height:1000}});await p.goto(pathToFileURL(resolve('index.html')).href)
await p.getByRole('button',{name:'Objective Tower Bridge',exact:true}).click()
let d=p.locator('dialog[open]');await d.getByLabel('Task priority',{exact:true}).selectOption('Urgent')
await d.getByLabel('Task comment').fill('Local review');await d.getByText('Post comment').click()
assert.equal(await d.locator('.sheetColumns').count(),0);await d.getByText('Add subtask',{exact:true}).click();await d.getByLabel('Subtask name').fill('Review notes');await d.getByRole('button',{name:'Save',exact:true}).click()
assert.ok(await d.locator('.sheetColumns').isVisible());await d.getByLabel('Attach file').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('Synthetic attachment')})
await d.getByRole('button',{name:'sample.txt'}).waitFor();if(process.env.AEGIS_CARD_PREVIEW)await d.screenshot({path:process.env.AEGIS_CARD_PREVIEW})
await p.mouse.click(4,4);assert.equal(await p.locator('.objective-popup').count(),0);assert.equal(await p.locator('dialog[open]').count(),0);await p.locator('nav button').filter({hasText:'Task board'}).click();await p.locator('.tasktile').filter({hasText:'Tower Bridge'}).click()
assert.match(await d.innerText(),/Local review/);assert.match(await d.innerText(),/Review notes/)
await p.reload();await p.locator('.tasktile').filter({hasText:'Tower Bridge'}).click();assert.equal(await d.getByLabel('Task priority',{exact:true}).inputValue(),'Urgent');await d.getByRole('button',{name:'sample.txt'}).waitFor()
await d.getByText('Relate items or link a dependency').click();if(process.env.AEGIS_LINK_PREVIEW)await d.locator('.sheetLinks').screenshot({path:process.env.AEGIS_LINK_PREVIEW});await d.getByRole('button',{name:'Relate a task or doc ›'}).click();await d.getByRole('button',{name:'Docs',exact:true}).click();await d.locator('.sheetResults button').first().click();assert.match(await d.innerText(),/Related · 1/)
await d.getByRole('button',{name:'This task is blocked by... ›',exact:true}).click();await d.getByLabel('Search items').fill('Shad Thames');await d.locator('.sheetResults button').click();assert.match(await d.innerText(),/Blocked by · Shad Thames/);
await d.getByRole('button',{name:'This task blocks... ›',exact:true}).click();await d.getByLabel('Search items').fill('Shad Thames');await d.locator('.sheetResults button').click();assert.match(await d.innerText(),/would create a cycle/);
await d.getByLabel('Close task').click();await p.getByLabel('Mission',{exact:true}).selectOption('North Wales stay');assert.ok(await p.locator('.tasktile').count()>0);await p.locator('.tasktile').first().click();assert.match(await d.locator('header').innerText(),/North Wales stay/);
await d.getByLabel('Close task').click();await p.getByLabel('Mission',{exact:true}).selectOption('Photo day');await p.locator('nav button').filter({hasText:'Sequence'}).click();
const arrow=p.locator('.sequenceScroll g[role=img]').filter({hasText:'Tower Bridge is blocked by'}).first();await arrow.focus();assert.match(await p.locator('.edgeHint').innerText(),/Shad Thames/);assert.equal(await arrow.locator('path').last().getAttribute('stroke'),'#fa8584');
console.log('PASS shared atlas/board card, comment, subtask, attachment, related doc and reload')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
