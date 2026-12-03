import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:720}}),tiles=new Set(),errors=[]
 page.on('response',r=>{if(r.url().includes('/basemap/')){if(r.status()>=400)errors.push(r.status()+' '+r.url());if(r.url().endsWith('.pbf'))tiles.add(r.url())}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(process.env.ATLAS_URL||'http://127.0.0.1:3000/')
 await page.getByRole('button',{name:'Hide inspector'}).click()
 await page.getByRole('button',{name:'3D',exact:true}).click()
 for(const [city,lat,lon] of [['Greenwich',51.481,-.005],['Amsterdam',52.37,4.895],['New York',40.713,-74.007]]){
  for(const z of [12,15,16]){
   await page.evaluate(h=>location.hash=h,'atlas='+z+'/'+lat+'/'+lon+'/25/55')
   await page.waitForFunction(z=>document.querySelector('.vector-map')?.dataset.idleZoom===z.toFixed(2),z,{timeout:60000})
   const count=Number(await page.locator('.vector-map').getAttribute('data-visible-volumes'))
   assert(z<15.5?count===0:count>0,city+' zoom '+z+' rendered '+count)
   console.log(city,z,count)
   if(city==='Greenwich'&&z===12){
    const before=tiles.size
    await page.mouse.move(690,320);await page.mouse.down();await page.mouse.move(70,320,{steps:12});await page.mouse.up()
    for(let i=0;i<50&&tiles.size===before;i++)await page.waitForTimeout(200)
    assert(tiles.size>before,'panning should fetch new provider tiles')
   }
  }
 }
 await page.getByRole('button',{name:/Layers/}).click()
 await page.getByLabel('Basemap').selectOption('offline');await page.getByRole('button',{name:'Done',exact:true}).click()
 await page.getByRole('button',{name:'World atlas',exact:true}).click();await page.getByRole('button',{name:'City of London',exact:true}).click()
 await page.waitForFunction(()=>+document.querySelector('.vector-map').dataset.visibleVolumes>0)
 assert(tiles.size>0);assert.deepEqual(errors,[]);console.log('Global on-demand and offline switch passed.')
}finally{await browser.close()}
