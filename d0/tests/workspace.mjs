import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

// Default to the exact single-file artifact a user opens from a checkout.
const url=process.env.AEGIS_TEST_URL || new URL('../../index.html',import.meta.url).href
const browser=await chromium.launch({
  channel:process.env.CHROMIUM_PATH?undefined:'msedge',
  executablePath:process.env.CHROMIUM_PATH,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']
})
try {
  const page=await browser.newPage({viewport:{width:1600,height:1000}})
  const errors=[],requests=[]
  page.on('pageerror',error=>errors.push(error.message))
  if(url.startsWith('file:')) {
    await page.route(/^https?:/,route=>{requests.push(route.request().url());return route.abort()})
  }
  await page.goto(url)
  const nav=page.getByRole('navigation',{name:'Workspaces'})
  const mission=page.getByLabel('Mission',{exact:true})
  await page.getByRole('button',{name:'Inspect place Tower Bridge',exact:true}).waitFor()
  await mission.selectOption('North Wales stay')
  await page.locator('.directoryItem').first().waitFor()
  assert.equal(await page.getByRole('button',{name:'Inspect place Tower Bridge',exact:true}).count(),0)
  await page.getByLabel('Project',{exact:true}).selectOption('Reunification')
  await mission.selectOption('Marriage paths · Indonesia')
  assert.match(await nav.locator('[aria-current=page]').innerText(),/Geospatial/)
  await page.locator('.countryLabel[data-country=Indonesia]').waitFor()
  assert.equal(await page.locator('.countryLabel').count(),1)
  assert.equal(await page.locator('.eventRow').count(),0)
  await mission.selectOption('US employer sponsorship')
  await page.locator('.countryLabel[data-country=US]').waitFor()
  assert.equal(await page.locator('.directoryItem').count(),2)
  assert.equal(await page.locator('.eventRow').count(),4)
  await page.locator('.eventRow').filter({hasText:'Princeton'}).click()
  await page.getByRole('button',{name:'Review proposed changes'}).waitFor()
  await page.reload()
  await page.locator('.vector-map canvas').waitFor()
  assert.equal(await mission.inputValue(),'US employer sponsorship')
  await nav.getByRole('button',{name:/Project overview/}).click()
  await page.locator('.projectOverview button').filter({hasText:'US spouse'}).click()
  await page.locator('.tasktile').first().waitFor()
  assert.equal(await page.getByLabel('Pathway',{exact:true}).inputValue(),'US spouse')
  assert.equal(await mission.inputValue(),'All missions')
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[])
  console.log('PASS mission filters, atlas layers, Princeton detail, reload and explicit workspace navigation')
} finally {
  await browser.close()
}
