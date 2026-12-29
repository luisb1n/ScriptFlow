import React from 'react'
import {Star} from 'lucide-react'
import {levels,automatic,preference} from './importance'

export function Importance({node,onChange,compact=false,multiple=false}){
 const value=multiple?'':preference(node.importance)
 const auto=multiple?'Auto':'Auto · '+levels[automatic(node)].label
 const choices=[['auto',auto],...Object.entries(levels).map(([id,v])=>[id,v.label])]
 if(compact)return <select className="levelSelect" aria-label={multiple?'Importancia de la selección':'Importancia del nodo'}
  title="Importancia en el mapa" value={value} onChange={ev=>onChange(ev.target.value)}>
  {multiple&&<option value="" disabled>Importancia</option>}
  {choices.map(([id,label])=><option value={id} key={id}>{label}</option>)}
 </select>
 return <div className="importance" role="group" aria-label="Importancia del nodo">
 <div>Importancia en el mapa <small>{value==='auto'?'Según el tipo · '+levels[automatic(node)].label:'Manual'}</small></div>
 <div>{choices.map(([id,label])=><button type="button" key={id} aria-pressed={id===value} onClick={()=>onChange(id)}>
 {id==='key'&&<Star size={12}/>} {id==='auto'?'Auto':label}</button>)}</div>
 </div>
}

