// Exercise the embedded server with local-only HTTP and a simulated Cloudflare process.
const assert=require('node:assert/strict')
const cp=require('node:child_process')
const fs=require('node:fs')
const path=require('node:path')
const {once,EventEmitter}=require('node:events')
const {PassThrough}=require('node:stream')
const {createInterface}=require('node:readline')
const {gunzipSync}=require('node:zlib')

if(process.argv.includes('--desktop')){
 let relay
 cp.spawn=(file,args,options)=>{
  assert.equal(path.basename(file),'cloudflared.exe')
  assert.equal(options.windowsHide,true)
  assert.match(args.at(-1),/^http:\/\/127\.0\.0\.1:\d+$/)
  relay=new EventEmitter()
  relay.stdout=new PassThrough()
  relay.stderr=new PassThrough()
  relay.kill=()=>{relay.emit('exit');return true}
  const current=relay
  setImmediate(()=>{
   current.stderr.write('https://simulated-room.trycloudflare.com\n')
   current.stderr.write('INF Registered tunnel connection\n')
  })
  return relay
 }
 require('node:module').syncBuiltinESMExports()
 createInterface({input:process.stdin}).on('line',s=>{if(s==='simulate-loss')relay.kill()})
 import(require('node:url').pathToFileURL(process.argv[2]).href)
}else check().catch(e=>{console.error(e);process.exitCode=1})

async function check(){
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sf-host-'))
 const server=path.join(dir,'host.mjs')
 fs.writeFileSync(server,gunzipSync(fs.readFileSync('dist/host/host.mjs.gz')))
 fs.copyFileSync('dist/index.html',path.join(dir,'index.html'))
 const p=cp.spawn(process.execPath,[__filename,server,'--desktop'],{
  windowsHide:true,stdio:['pipe','pipe','inherit'],
  env:{...process.env,SF_ORIGIN:'',SF_DATABASE:path.join(dir,'test.sqlite'),PORT:'0'}
 })
 const replies=createInterface({input:p.stdout})[Symbol.asyncIterator]()
 const timer=setTimeout(()=>p.kill(),15000)
 async function next(phase){
  const {value}=await replies.next()
  assert(value?.startsWith('host:'),'No server status')
  const reply=JSON.parse(value.slice(5))
  assert.equal(reply.phase,phase)
  return reply
 }
 const send=command=>p.stdin.write(command+'\n')
 try{
  const start=await next('local')
  const origin='https://studio.scriptflow.invalid'
  const create=access=>fetch(start.local+'/rooms',{method:'POST',headers:{Origin:origin,Authorization:'Bearer '+access}})
  assert.equal((await create('invalid')).status,403)
  assert.equal((await create(start.key)).status,201)
  send('internet')
  await next('connecting')
  const online=await next('online')
  assert.equal(online.publicUrl,'https://simulated-room.trycloudflare.com')
  send('simulate-loss')
  const local=await next('local')
  assert(local.problem&&!local.publicUrl)
  assert.equal((await fetch(start.local)).status,200)
  send('internet')
  await next('connecting')
  await next('online')
  send('local')
  assert.equal((await next('local')).publicUrl,'')
  const done=once(p,'exit')
  send('stop')
  assert.equal((await done)[0],0)
  console.log('Local server, credentials, simulated connection, loss, retry, disconnect and shutdown OK')
 }finally{clearTimeout(timer);if(p.exitCode===null)p.kill()}
}
