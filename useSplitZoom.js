import {useEffect,useRef} from 'react'
import {native} from './vault'

// A board click may also move Tiptap's caret. Keep zoom with the pointer's
// original panel until the next intentional interaction.
export function useSplitZoom(box,flow,split,reading){
 const current=useRef(reading)
 current.current=reading
 useEffect(()=>{
  if(!split)return
  const board=box.current,workspace=board.closest('.dual')
  if(!workspace)return
  let active=document.activeElement?.closest('.script')?'script':'map'
  let tab=false,previousWheel=0
  function activate(e){
   if(board.contains(e.target))active='map'
   else if(e.target.closest('.script'))active='script'
  }
  function focus(e){if(tab){activate(e);tab=false}}
  function adjust(step){
   if(active==='map'){
    if(!step)flow.zoomTo(1)
    else if(step>0)flow.zoomIn()
    else flow.zoomOut()
   }else{
    current.current.set(prev=>({...prev,size:step?Math.max(15,Math.min(26,prev.size+step)):19}))
   }
  }
  function keys(e){
   tab=e.key==='Tab'
   if(!(e.ctrlKey||e.metaKey)||e.altKey||e.isComposing)return
   const step=['+','='].includes(e.key)||e.code==='NumpadAdd'?1:
    e.key==='-'||e.code==='NumpadSubtract'?-1:e.key==='0'?0:null
   if(step===null)return
   e.preventDefault()
   if(document.querySelector('.shade,.helpGuide[open],.context,.hostPopup'))return
   e.stopImmediatePropagation()
   adjust(step)
  }
  function wheel(e){
   activate(e)
   if(active!=='script'||!(e.ctrlKey||e.metaKey)||!e.deltaY)return
   e.preventDefault()
   const now=performance.now()
   if(now-previousWheel>=70){adjust(-Math.sign(e.deltaY));previousWheel=now}
  }
  native?.postMessage('split:on')
  workspace.addEventListener('pointerdown',activate,true)
  workspace.addEventListener('beforeinput',activate,true)
  workspace.addEventListener('focusin',focus)
  workspace.addEventListener('wheel',wheel,{capture:true,passive:false})
  window.addEventListener('keydown',keys,true)
  return()=>{
   native?.postMessage('split:off')
   workspace.removeEventListener('pointerdown',activate,true)
   workspace.removeEventListener('beforeinput',activate,true)
   workspace.removeEventListener('focusin',focus)
   workspace.removeEventListener('wheel',wheel,true)
   window.removeEventListener('keydown',keys,true)
  }
 },[box,flow,split])
}
