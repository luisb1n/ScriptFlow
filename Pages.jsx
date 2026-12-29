import React,{useLayoutEffect,useRef,useState} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'

const gap=48
function metrics(el){
 const step=el.getBoundingClientRect().width+gap
 return {step,count:Math.max(1,Math.round((el.scrollWidth+gap)/step)),page:Math.round(el.scrollLeft/step)}
}
export function showPosition(editor,pos){
 const el=editor.view.dom.closest('.paged .folio')
 if(!el||!el.clientWidth)return false
 const {step}=metrics(el)
 const x=editor.view.coordsAtPos(pos).left-el.getBoundingClientRect().left+el.scrollLeft
 el.scrollLeft=Math.max(0,Math.floor((x+gap/2)/step))*step
 return true
}
export function Pages({editor,children,enabled,settings,name}){
 const ref=useRef(),location=useRef(0)
 const [info,update]=useState({page:0,count:1})
 useLayoutEffect(()=>{
  const el=ref.current
  if(!editor||!enabled){el.scrollLeft=0;return}
  let frame,follow=false,disposed=false,locked=0
  function sync(){
   if(disposed||editor.isDestroyed||!el.clientWidth)return
   if(follow)showPosition(editor,editor.state.selection.head)
   follow=false
   const {count,page,step}=metrics(el)
   const current=Math.max(0,Math.min(count-1,page))
   if(Math.abs(el.scrollLeft-current*step)>1)el.scrollLeft=current*step
   location.current=current
   update(prev=>prev.page===current&&prev.count===count?prev:{page:current,count})
  }
  function schedule(move=false){
   follow=follow||move
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(sync)
  }
  function resize(){
   if(!el.clientWidth)return
   el.style.setProperty("--shotMax",Math.max(115,el.clientHeight-125)+"px")
   el.scrollLeft=location.current*(el.getBoundingClientRect().width+gap)
   schedule(editor.isFocused)
  }
  function changed({transaction:tr}){
   if(tr.docChanged||tr.selectionSet||tr.scrolledIntoView)schedule(editor.isFocused||tr.scrolledIntoView)
  }
  function scroll(){schedule()}
  function wheel(e){
   const shots=e.target.closest(".avScroll")
   if(shots&&shots.scrollHeight>shots.clientHeight)return
   if(e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaY)<5)return
   e.preventDefault()
   const now=performance.now()
   if(now>locked)turn(Math.sign(e.deltaY))
   locked=now+220
  }
  function key(e){
   if(!['PageDown','PageUp'].includes(e.key)||e.shiftKey||e.altKey||e.ctrlKey||e.metaKey)return
   if(document.querySelector('.shade,.preferences,.helpGuide[open]')||e.target.closest('input,textarea,select,.connections,.editor')||!el.clientWidth)return
   e.preventDefault();turn(e.key==='PageDown'?1:-1)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(el)
  editor.on('transaction',changed)
  el.addEventListener('scroll',scroll)
  const paper=el.closest('.paper')
  const measure=()=>schedule()
  paper.addEventListener('visualLayout',measure)
  paper.addEventListener('wheel',wheel,{passive:false})
  window.addEventListener('keydown',key,true)
  document.fonts.ready.then(()=>{if(!disposed)resize()})
  resize()
  return ()=>{
   disposed=true;cancelAnimationFrame(frame);observer.disconnect()
   editor.off('transaction',changed);el.removeEventListener('scroll',scroll)
   paper.removeEventListener('visualLayout',measure)
   paper.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key,true)
  }
 },[editor,enabled,settings,name])
 function turn(by){
  const el=ref.current,{page,count,step}=metrics(el)
  const next=Math.max(0,Math.min(count-1,page+by))
  if(page===next)return
  if(editor?.isFocused)editor.view.dom.blur()
  el.scrollLeft=next*step
 }
 return <div className="column">
 <div ref={ref} className="folio">{children}</div>
 {enabled&&<div className="pageNav">
 <button title="Página anterior (Re Pág)" disabled={!info.page} onClick={()=>turn(-1)}><ChevronLeft size={17}/></button>
 <span aria-live="polite">Página <input aria-label="Ir a la página" key={info.page} defaultValue={info.page+1} inputMode="numeric" onFocus={e=>e.target.select()}
 onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}
 onBlur={e=>{const v=Number(e.target.value);e.target.value=info.page+1;if(Number.isInteger(v)&&v>0)turn(v-info.page-1)}}/> de {info.count}</span>
 <button title="Página siguiente (Av Pág)" disabled={info.page>=info.count-1} onClick={()=>turn(1)}><ChevronRight size={17}/></button>
 </div>}
 </div>
}
