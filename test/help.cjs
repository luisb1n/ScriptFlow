const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-gpu']})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:940}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(5000)
  const snap=async name=>{await p.waitForTimeout(300);if(process.env.SF_SCREENSHOTS)await p.screenshot({path:path.join(process.env.SF_SCREENSHOTS,name+'.png')})}
  await p.goto(require('url').pathToFileURL(path.resolve('dist/index.html')).href)
 await p.locator('.homeProject').first().click()
  await p.locator('.pageNav').waitFor()
  await p.locator('[title="Revisar conexiones"]').click()
  await p.locator('.connections').waitFor()
  await snap('ConexionesGuia')
  await p.locator('[title="Cerrar conexiones"]').click()
  await p.locator('.rail [title="Historial y papelera"]').click()
  await p.getByPlaceholder('Nombre de la versión').fill('Primera revisión')
  await snap('VersionesGuia')
  await p.locator('[title="Cerrar ventana"]').click()
  const help=p.locator('.rail .helpTrigger'),dialog=p.locator('.helpGuide[open]')
  await help.click()
  await dialog.waitFor()
  const tabs=dialog.locator('.guideTopics button')
  assert.equal(await tabs.count(),6)
  let total=0
  for(const tab of await tabs.all()){
   await tab.click()
   for(const row of await dialog.locator('.topicRow').all()){
    if(await row.getAttribute('aria-expanded')==='false')await row.click()
    await dialog.locator('img').evaluate(e=>e.decode())
    assert.equal(await dialog.locator('li').count(),3)
    total++
   }
  }
  assert.equal(total,25)
  await dialog.locator('input').fill('marcapaginas')
  await dialog.locator('.topicRow').filter({hasText:'Marcapáginas'}).first().waitFor()
  await tabs.first().click()
  await snap('Ayuda')
  await dialog.locator('.guidePicture').click()
  await p.keyboard.press('Escape')
  await dialog.waitFor()
  await p.keyboard.press('Control+k')
  assert.equal(await p.locator('.shade').count(),0)
  await p.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  await p.keyboard.press('F1')
  await dialog.waitFor()
  await p.setViewportSize({width:850,height:600})
  await dialog.getByText('Ideas',{exact:true}).click()
  await snap('AyudaPequena')
  await p.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  assert.deepEqual(errors,[])
  console.log('Guide, all topics, offline images, zoom, Esc and F1 OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
