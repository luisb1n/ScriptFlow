export const schemes={
 Clásico:['#b49aff','#65b6ff','#52d5bb','#ffba69','#fc839f','#ffdf65','#566179','#7045bd','#506ad1'],
 Océano:['#919cfa','#74c5ff','#5dd9d8','#86deb4','#f79982','#ffe8a1','#325c79','#4842ac','#167a92'],
 Tierra:['#d8a6cd','#99c1bd','#aece81','#eeb86e','#e58c77','#f7df8e','#705744','#99446f','#996136'],
 Pastel:['#d0b9fa','#a9d5fc','#aae5ca','#ffd29e','#ffa9c6','#fff2a9','#67637c','#934581','#7861aa']
}
export function tone(v){
 const index=['Gancho','Contexto','Desarrollo','Giro','Cierre','Idea'].indexOf(v.kind)
 return 'var(--role-'+(['Nota','Idea'].includes(v.status)?5:index)+')'
}
export function applyScheme(name){
 const palette=Object.hasOwn(schemes,name)?schemes[name]:schemes.Clásico
 palette.forEach((c,i)=>document.documentElement.style.setProperty('--role-'+i,c))
}
