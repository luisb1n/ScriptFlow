import React from 'react'
import {Plus,CopyPlus,Trash2,Scissors,Merge,BookOpen,GitBranch,Layers,Settings2,Feather,Search,Keyboard,Command,History,Lock,Maximize,LayoutGrid,Filter,Lightbulb,Archive,FileDown} from 'lucide-react'

const icons={new:Plus,add:Plus,project:Plus,duplicate:CopyPlus,remove:Trash2,split:Scissors,join:Merge,library:BookOpen,variants:GitBranch,groups:Layers,group:Layers,node:Settings2,write:Feather,find:Search,keys:Keyboard,commands:Command,history:History,lock:Lock,fit:Maximize,layout:LayoutGrid,filter:Filter,ideas:Lightbulb,selection:Lightbulb,toggle:Archive,save:FileDown}
export function ActionIcon({action}){
 const Icon=icons[action]
 return Icon?<Icon aria-hidden="true" size={16}/>:null
}
