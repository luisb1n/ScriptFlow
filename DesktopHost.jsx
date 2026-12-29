import React,{useSyncExternalStore} from 'react'
import {Server,Globe,Power,Monitor,LoaderCircle} from 'lucide-react'
import {native} from './vault'

let state={phase:native?'loading':'off'}
const listeners=new Set()
function subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
export function useHost(){return useSyncExternalStore(subscribe,()=>state)}
function send(op){native?.postMessage('host:'+op)}
function publish(next){state=next;for(const fn of listeners)fn()}
if(native){
 native.addEventListener('message',ev=>{
  if(typeof ev.data!=='string'||!ev.data.startsWith('host:'))return
  const next=JSON.parse(ev.data.slice(5))
  if(next.local&&!/^http:\/\/127\.0\.0\.1:\d+$/.test(next.local))return
  if(next.publicUrl&&!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(next.publicUrl))return
  publish(next)
 })
 send('status')
 setTimeout(()=>{if(state.phase==='loading')publish({phase:'unsupported'})},3500)
}
const labels={loading:'Consultando servidor…',off:'Servidor detenido',starting:'Preparando servidor…',local:'Solo en este equipo',
 connecting:'Conectando con Cloudflare…',online:'Disponible por internet',stopping:'Deteniendo servidor…'}
export function HostIndicator({open}){
 const host=useHost()
 if(!native||['loading','off','unsupported'].includes(host.phase))return null
 return <button type="button" className="hostIndicator" onClick={open} title={'Gestionar servidor · '+labels[host.phase]}>
 <Server size={15}/>{host.publicUrl?'Internet':'Servidor'} · {host.connections||0}</button>
}

export function ServerPanel({inRoom=false}){
 const host=useHost(),{phase,connections,publicUrl}=host
 const busy=['starting','stopping','loading'].includes(phase)
 const online=phase==='online',connecting=phase==='connecting'
 if(!native||phase==='unsupported')return null
 function stop(internetOnly){
  if(!connecting&&(connections||online)&&!window.confirm(internetOnly?
   '¿Desactivar internet para todas las salas? Los invitados perderán la conexión. Las salas seguirán guardadas.':
   '¿Detener el servidor y desconectar a todos? Las salas y sus historiales seguirán guardados.'))return
  send(internetOnly?'local':'stop')
 }
 return <section className={'serverPanel '+phase} aria-label="Servidor integrado">
 <div className="hostTitle">{busy||connecting?<LoaderCircle size={18}/>:online?<Globe size={18}/>:<Server size={18}/>}
 <strong role="status">{labels[phase]}</strong>
 {host.local&&<small>{connections} {connections===1?'conexión':'conexiones'}</small>}</div>
 {host.problem&&<p role="alert">{host.problem}</p>}
 {!busy&&<>
 <p>{online?'Comparte solo la invitación de la sala. Si desactivas internet, tendrás que enviar un enlace nuevo al volver a activarlo.':
 connecting?'Puedes esperar o cancelar y seguir trabajando en local.':
 'La opción de internet crea una dirección temporal a través de Cloudflare. Este equipo debe permanecer encendido.'}</p>
 <div className="hostActions">
 {phase==='off'&&<button type="button" data-host="start" className="soft" onClick={()=>send('start')}><Monitor size={15}/>Solo aquí</button>}
 {online||connecting?<button type="button" data-action="leave" className="soft" onClick={()=>stop(true)}><Globe size={15}/>{connecting?'Cancelar conexión':'Desactivar internet'}</button>:
 <button type="button" className="primary" data-host="internet" onClick={()=>send('internet')}><Globe size={15}/>{phase==='off'?'Iniciar por internet':'Habilitar internet'}</button>}
 {!inRoom&&phase!=='off'&&<button type="button" data-action="remove" data-host="stop" onClick={()=>stop(false)}><Power size={15}/>Detener servidor</button>}
 </div></>}
 </section>
}
export function startHost(internet){
 const ready=()=>internet?state.publicUrl:state.local
 if(ready())return Promise.resolve(state)
 return new Promise((resolve,reject)=>{
  function finish(error){
   clearTimeout(timer);unsubscribe()
   if(error)reject(Error(error))
   else resolve(state)
  }
  const timer=setTimeout(()=>finish('No se pudo conectar a tiempo. Revisa las opciones avanzadas.'),60000)
  const unsubscribe=subscribe(()=>{
   if(ready())finish()
   else if(state.problem||state.phase==='off')finish(state.problem||'Se canceló la conexión.')
  })
  send(internet?'internet':'start')
 })
}
