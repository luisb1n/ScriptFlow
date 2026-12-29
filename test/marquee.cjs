const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path')
async function check(p){
 const cards=p.locator('.react-flow__node-card')
 await cards.first().waitFor()
 await p.waitForTimeout(550)
 const a=await cards.first().boundingBox(),b=await cards.nth(1).boundingBox()
 const x=a.x-15,y=Math.min(a.y,b.y)-12
 const view=()=>p.locator('.react-flow__viewport').evaluate(el=>el.style.transform)
 const initial=await view()
 await p.mouse.move(x,y)
 await p.mouse.down()
 await p.mouse.move(b.x+b.width*.8,b.y+b.height*.75,{steps:12})
 await p.locator('.react-flow__selection').waitFor()
 if(process.env.SF_SCREENSHOTS&&!await p.locator('.liveStudio').count())await p.screenshot({path:path.join(process.env.SF_SCREENSHOTS,'Seleccion.png')})
 await p.mouse.up()
 await p.locator('.bar.multi').waitFor()
 assert.equal(await cards.locator('article.active').count(),2)
 assert.equal(await view(),initial)
 const dx=a.x+70,dy=a.y+72
 await p.mouse.move(dx,dy)
 await p.mouse.down()
 await p.mouse.move(dx+24,dy+16,{steps:9})
 await p.mouse.up()
 await p.waitForTimeout(300)
 const moved=await cards.first().boundingBox()
 const delta=[moved.x-a.x,moved.y-a.y]
 assert(delta[0]>=18&&delta[1]>=10)
 for(const [i,r] of [a,b].entries()){
  const now=await cards.nth(i).boundingBox()
  assert(Math.abs(now.x-r.x-delta[0])<1&&Math.abs(now.y-r.y-delta[1])<1,JSON.stringify({now,r}))
 }
 await p.mouse.click(dx+24,dy+16,{button:'right'})
 await p.locator('.context [data-action=duplicate]').waitFor()
 await p.keyboard.press('Escape')
 const canvas=await p.locator('.board').boundingBox()
 const px=canvas.x+42,py=canvas.y+canvas.height*.6
 await p.mouse.click(px,py)
 await p.locator('.bar.multi').waitFor({state:'hidden'})
 await p.keyboard.down('Space')
 await p.waitForTimeout(100)
 await p.mouse.move(px,py)
 await p.mouse.down()
 await p.mouse.move(px+45,py+35,{steps:8})
 await p.mouse.up()
 await p.keyboard.up('Space')
 assert.notEqual(await view(),initial)
 assert.equal(await p.locator('.bar.multi').count(),0)
 console.log('Rectangle selection, multi-drag, context, clear and pan OK')
}
module.exports=check
if(require.main===module)(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:940}})
 p.setDefaultTimeout(4000)
 p.on('pageerror',console.error)
 await p.goto(require('url').pathToFileURL(path.resolve('dist/index.html')).href)
 await p.locator('.homeProject').first().click()
 await p.locator('nav button').first().click()
 await check(p)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
