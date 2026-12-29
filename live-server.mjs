// One process per database. Keep it behind TLS on the same machine.
import { Server } from '@hocuspocus/server'
import { randomBytes, randomUUID } from 'node:crypto'
import { existsSync,readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import {roomStore} from './room-store.mjs'

const managed = process.argv.includes('--desktop')
const html = readFileSync(new URL(managed?'./index.html':'./dist/index.html', import.meta.url))
const port = Number(process.env.PORT || 8787)
const tunnel = process.argv.includes('--tunnel')
const secret = () => randomBytes(32).toString('base64url')
const base = new URL(tunnel ? 'https://pending.invalid' : process.env.SF_ORIGIN || 'http://127.0.0.1:' + port)
const local = ['localhost','127.0.0.1'].includes(base.hostname)
const key = managed || tunnel ? secret() : process.env.SF_CREATE_KEY
if (!local && (base.protocol !== 'https:' || !key || key.length < 24))
  throw Error('Configura SF_ORIGIN con HTTPS y SF_CREATE_KEY con al menos 24 caracteres.')
const origins = new Set([base.origin,'https://studio.scriptflow.invalid','null'])
let address=null,child=null,phase='local',problem='',closing=false
function allowedHost(host){
 return host===base.host || (address && host===address.host)
}
function end(id) {
  roomStore.remove(id)
  server.hocuspocus.closeConnections(id)
}
function active(id) {
  const room = roomStore.get(id)
  if (!room) throw Error('Sala cerrada o invitación incorrecta')
  return room
}
function http(req,res) {
  const origin = req.headers.origin
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Frame-Options','DENY')
  function send(code,body) {
    res.writeHead(code, {'Content-Type':'application/json'})
    res.end(JSON.stringify(body || {}))
  }
  if (!allowedHost(req.headers.host) || (origin && !origins.has(origin))) return send(403)
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'})
    return res.end(html)
  }
  if (req.url === '/favicon.ico') return send(204)
  if (!origin && req.method!=='GET') return send(403)
  if (origin) res.setHeader('Access-Control-Allow-Origin',origin)
  res.setHeader('Access-Control-Allow-Headers','Authorization')
  res.setHeader('Access-Control-Allow-Methods','GET, POST, DELETE, OPTIONS')
  if (req.method === 'OPTIONS') return send(204)
  if (req.method === 'POST' && req.url === '/rooms') {
    if(managed && (req.headers.host!==base.host || origin!=='https://studio.scriptflow.invalid'))return send(403)
    // No key is needed only when testing directly on the loopback site.
    if (key ? req.headers.authorization !== 'Bearer '+key : origin !== base.origin) return send(403)
    const id = randomUUID()
    const room = {owner:secret(), guest:secret()}
    roomStore.create(id,room)
    return send(201,{id,...room})
  }
  const history=/^\/rooms\/([a-f0-9-]{36})\/history\/([a-zA-Z0-9_-]{1,90})$/.exec(req.url)
  if(req.method==='GET' && history){
    const room=roomStore.get(history[1])
    if(!room||![room.owner,room.guest].some(t=>req.headers.authorization==='Bearer '+t))return send(403)
    return send(200,roomStore.history(history[1],history[2]))
  }
  if (req.method === 'DELETE' && req.url.startsWith('/rooms/')) {
    const id = req.url.slice(7)
    const room = roomStore.get(id)
    if (!room || req.headers.authorization !== 'Bearer '+room.owner) return send(403)
    end(id)
    return send(204)
  }
  send(404)
}
const server = new Server({
  port, address:'127.0.0.1', quiet:true, websocketOptions:{maxPayload:4*1024*1024},
  async onRequest({request,response}) {
    http(request,response)
    throw null // Hocuspocus skips its default HTTP response.
  },
  async onUpgrade({request,socket}) {
    if (!allowedHost(request.headers.host) || !origins.has(request.headers.origin)) {
      socket.destroy()
      throw null
    }
  },
  async onAuthenticate({documentName,token,socketId}) {
    const room = active(documentName)
    const {access,author}=JSON.parse(token)
    if (access !== room.owner && access !== room.guest) throw Error('Invitación incorrecta')
    return {author:String(author||'Participante').slice(0,32),session:socketId}
  },
  async beforeHandleMessage({documentName}) { active(documentName) },
  async onLoadDocument({documentName,document}) {
    roomStore.load(documentName,document)
  }
})
let lastState=''
function report(force=false){
 if(!managed||closing)return
 const state=JSON.stringify({phase,local:base.origin,publicUrl:address?.origin||'',key,
  connections:server.hocuspocus.getConnectionsCount(),rooms:roomStore.ids(),problem})
 if(force||state!==lastState)process.stdout.write('host:'+state+'\n')
 lastState=state
}

function disconnectTunnel(message=''){
 const processToStop=child
 child=null
 if(address)origins.delete(address.origin)
 address=null
 phase='local'
 problem=message
 if(processToStop)processToStop.kill()
 if(!managed&&tunnel){
  console.error(message||'El túnel se cerró. Las salas se conservan en el servidor.')
  process.exit(message?1:0)
 }
 report(true)
}

function openTunnel(){
 if(child||closing)return
 phase='connecting';problem='';report()
 const portable=fileURLToPath(new URL('./cloudflared.exe',import.meta.url))
 const binary=managed||process.platform==='win32'&&existsSync(portable)?portable:'cloudflared'
 const relay=spawn(binary,['tunnel','--url','http://127.0.0.1:'+server.address.port],
   {windowsHide:true,stdio:['ignore','pipe','pipe']})
 child=relay
 let domain,registered=false
 const timeout=setTimeout(()=>fail('Cloudflare no respondió a tiempo. Revisa la conexión y vuelve a intentarlo.'),60000)
 function fail(reason){
  clearTimeout(timeout)
  if(child===relay)disconnectTunnel(reason)
 }
 relay.on('error',()=>fail('No se pudo iniciar el conector de Cloudflare.'))
 relay.on('exit',()=>fail('El túnel se interrumpió. Las salas siguen disponibles en este equipo.'))
 for(const input of [relay.stdout,relay.stderr]){
  createInterface({input}).on('line',line=>{
   if(child!==relay||address)return
   const match=line.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/i)
   if(match)domain=new URL(match[0])
   if(/registered tunnel connection/i.test(line))registered=true
   if(!domain||!registered)return
   clearTimeout(timeout)
   address=domain
   origins.add(address.origin)
   phase='online'
   if(managed)report()
   else{
    console.log('Servidor temporal de ScriptFlow · '+address.origin)
    console.log('Clave de creación privada · '+key)
    console.log('Comparte solo la invitación generada por la aplicación. Ctrl+C detiene el túnel.')
   }
  })
 }
}

async function shutdown(){
 if(closing)return
 closing=true
 disconnectTunnel()
 await server.destroy()
 process.exit(0)
}
process.on('exit',()=>child?.kill())
server.httpServer.on('error',err=>{
 console.error(err.message)
 process.exit(err.code==='EADDRINUSE'?48:1)
})
await server.listen()
if(managed){
 if(!local)throw Error('El servidor integrado solo admite una dirección local.')
 if(port===0){origins.delete(base.origin);base.port=String(server.address.port);origins.add(base.origin)}
 // Local, inherited pipes only. Control commands and the creation key never cross HTTP.
 const control=createInterface({input:process.stdin})
 control.on('line',command=>{
  if(command==='status')report(true)
  if(command==='internet')openTunnel()
  if(command==='local')disconnectTunnel()
  if(command==='stop')shutdown()
 })
 control.on('close',shutdown)
 setInterval(report,1500).unref()
 report(true)
}else if(tunnel)openTunnel()
else console.log('ScriptFlow en vivo · ' + base.origin)

