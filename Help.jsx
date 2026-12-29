import bankShot from './docs/imagenes/IdeasRapidas.png'
import shareShot from './docs/imagenes/CompartirSimple.png'
import {Frame} from 'lucide-react'
import frames from './docs/imagenes/Marcos.png'
import writing from './docs/imagenes/Escritura.png'
import settings from './docs/imagenes/Personalizar.png'
import React,{useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {CircleHelp,Grid3X3,X,ChevronLeft,ChevronRight,Feather,StickyNote,Network,Link2,Users,History,ZoomIn,ZoomOut} from 'lucide-react'
import pages from './docs/imagenes/Paginas.png'
import notes from './docs/imagenes/Jerarquia.png'
import grid from './docs/imagenes/Cuadricula.png'
import map from './docs/imagenes/Dividir.png'
import story from './docs/imagenes/ConexionesGuia.png'
import team from './docs/imagenes/MenuEnVivo.png'
import versions from './docs/imagenes/VersionesGuia.png'

const chapters=[
 {label:'Guion',icon:Feather,title:'Escribe tu primer guion',image:pages,areas:[[13,1,15,5],[88,1,11,5],[55,87,12,6]],alt:'Índice de capítulos y hoja numerada del editor',steps:[
 ['Crea un proyecto','En Inicio elige un guion o pulsa Nuevo proyecto. Elige una plantilla o empieza en blanco. Para volver, pulsa el logo de ScriptFlow. La flecha superior derecha compacta o expande la barra y recuerda tu elección.'],
 ['Añade capítulos','Pulsa «Nuevo capítulo» o Ctrl + Intro. Escribe el título y pulsa Intro para pasar a la narración.'],
 ['Recorre las páginas','Usa las flechas del pie o escribe un número de página. En Aa puedes cambiar la letra, el fondo y la vista continua.']]},
 {label:'Ideas',icon:StickyNote,title:'Guarda una idea para después',image:bankShot,areas:[],alt:'Banco de ideas con captura rápida',steps:[
 ['Abre el banco','En tu proyecto local, pulsa la bombilla de la izquierda o Ctrl + Mayús + I. Escribe tu idea y pulsa Intro. Puedes seguir anotando sin completar más campos.'],
 ['Coloca la nota','Pulsa la idea para verla en el mapa o arrástrala sobre el lienzo desde el banco. Usa la papelera para descartarla y Deshacer si te arrepientes.'],
 ['Convierte la idea en capítulo','Pulsa «Incluir en guion» cuando esté lista. Se añadirá al final. Pasa a Desarrollo y adopta su color y tamaño.']]},
 {label:'Mapa',icon:Network,title:'Organiza el recorrido del video',image:map,areas:[[42,1,7,5]],alt:'Vista dividida con el mapa de capítulos y el texto correspondiente',steps:[
 ['Conecta dos tarjetas','Arrastra desde un círculo del borde de una tarjeta hasta otro círculo. Selecciona una flecha para editarla. En «Cuadrícula», abajo, elige puntos, líneas, cruces o fondo liso.'],
 ['Crea una sección','Arrastra desde el fondo para seleccionar varias tarjetas y pulsa «Crear sección». Para desplazar el mapa, mantén Espacio mientras arrastras.'],
 ['Escribe junto al mapa','En «Dividir», haz clic en el mapa o en el guion. Ctrl + y Ctrl − cambian solo ese panel. Ctrl + 0 restablece su escala.']]},
 {label:'Cuadrícula',icon:Grid3X3,title:'Elige el fondo del mapa',image:grid,areas:[[86,93,3.4,5.6]],alt:'Selector de cuadrícula con cuatro muestras y tres separaciones',steps:[
 ['Abre el selector','En la barra inferior del mapa, pulsa el icono de cuadrícula junto a Encuadrar.'],
 ['Elige un estilo','Prueba puntos, líneas o cruces. Si prefieres una superficie lisa, selecciona «Sin cuadrícula».'],
 ['Ajusta la separación','Elige fina, media o amplia. Tu preferencia se guarda en este equipo. Puedes cambiarla sin mover las tarjetas ni modificar la vista de los demás.']]},
 {label:'Conexiones',icon:Link2,title:'Recupera una promesa del inicio',image:story,areas:[[49,7.5,10,5],[85,7.5,9,5]],alt:'Panel de conexiones con planteamientos y resoluciones del guion',steps:[
 ['Plantea una pregunta','Selecciona una frase del guion y pulsa Setup. Por ejemplo, «¿Cuánto tiempo recuperé sin redes sociales?».'],
 ['Marca la respuesta','Selecciona la respuesta más adelante y pulsa Payoff. Si hay varias preguntas pendientes, elige la que corresponde.'],
 ['Revisa lo pendiente','Abre «Conexiones» para encontrar planteamientos sin resolver. Usa «Referencia» para relacionar dos frases en cualquier orden.']]},
 {label:'Colaboración',icon:Users,title:'Escribe con otra persona',image:shareShot,areas:[],alt:'Compartir con participantes en línea',steps:[
 ['Crea una invitación','En Inicio, pulsa Unirme a una sala y pega la invitación. Para invitar desde Windows, pulsa Compartir → Crear enlace y copiar. Quien reciba el enlace puede editar y descargar el guion. A/V comparte indicaciones, audio, estado y enlaces de material. El banco, las alternativas y la biblioteca siguen siendo privados.'],
 ['Trabaja en la misma sala','Mantén el equipo conectado y ScriptFlow abierto. La otra persona entra desde el navegador. Abre Compartir para ver quién está conectado. Pulsa su avatar en la cabecera para seguirla y Esc para dejar de seguirla.'],
 ['Usa las herramientas compartidas','Haz clic derecho en un capítulo o pulsa Ctrl + K para ver acciones. El banco, las variantes y los adjuntos de Fuentes quedan en tu copia local.']]},
 {label:'Historial',icon:History,title:'Conserva una versión y vuelve a ella',image:versions,areas:[[44.5,56,11,6]],alt:'Historial de versiones del proyecto con el campo para guardar una versión',steps:[
 ['Guarda un hito','En el proyecto local, pulsa Ctrl + Mayús + S. Escribe un nombre reconocible y pulsa «Guardar versión».'],
 ['Consulta los cambios','Abre «Historial y papelera» para revisar versiones locales. En una sala, selecciona un capítulo y abre «Historial del fragmento». Restaurarlo afecta a todos.'],
 ['Descarga una copia','Pulsa Ctrl + S para descargar un archivo .scriptflow. En tu proyecto local, «Archivos y exportación» también ofrece TXT, JSON y PDF.']]},
 {label:'Secciones',title:'Delimita una escena',image:frames,icon:Frame,areas:[],alt:'Sección del mapa con recuentos',steps:[
 ['Dibuja','Pulsa Dibujar sección. Haz clic para colocar un marco o arrastra para darle tamaño. Escribe el nombre y pulsa Crear sección. Esc cancela.'],
 ['Elige si va al índice','Suelta tarjetas cuando el marco se ilumine en verde. El marco visual crece para incluirlas. Mostrar en el índice vincula los capítulos y el marco los sigue al moverlos.'],
 ['Ajusta','Arrastra la etiqueta para mover las tarjetas desbloqueadas. Un clic permite renombrar o borrar solo la sección. Arrastra un borde o una esquina. En el índice, el marco respeta el espacio de sus capítulos.']]},
 {label:'Gestos',title:'Crea y mueve tarjetas con el ratón',image:frames,icon:Network,areas:[],alt:'Crea y mueve tarjetas con el ratón',steps:[["Crea y renombra","Haz doble clic en el fondo para crear un capítulo. Hazlo sobre un título para editarlo y pulsa Intro para guardar o Esc para cancelar. El doble clic en el cuerpo abre el guion."],["Selecciona en grupo","Arrastra sobre el fondo para seleccionar las tarjetas que toque el rectángulo. Mayús + clic suma o quita tarjetas. Arrastra la selección para trasladarla. Un clic en el fondo la limpia."],["Duplica o elimina","Alt + arrastrar deja una copia al soltar. También puedes usar Ctrl + D o Ctrl + C y Ctrl + V. Una copia de capítulo entra al final del guion. Supr elimina la selección."]]},
 {label:'Alineación',title:'Cuadra las tarjetas sin medir a mano',image:grid,icon:Grid3X3,areas:[],alt:'Cuadra las tarjetas sin medir a mano',steps:[["Alinea bordes o centros","En Cuadrícula, activa Guías magnéticas. Acerca una tarjeta al borde o al centro de otra. Suéltala cuando aparezca la línea rosa."],["Iguala los espacios","Mueve una tarjeta entre dos vecinas de la misma fila o columna. Dos medidas iguales indican que la separación es uniforme. Funciona al mover una tarjeta individual."],["Elige el ajuste","Ajustar a la cuadrícula lleva la esquina superior izquierda al paso elegido. Las guías cercanas tienen prioridad. Desactiva ambas opciones para colocar libremente."]]},
 {label:'Flechas',title:'Distingue una transición de una referencia',image:frames,icon:Link2,areas:[],alt:'Distingue una transición de una referencia',steps:[["Une dos tarjetas","Arrastra entre los círculos de dos nodos visibles. Al moverlos, la flecha busca paso alrededor de las tarjetas intermedias. Si tapas un punto de conexión, separa las tarjetas."],["Indica el sentido","La dirección y el estilo se ajustan automáticamente. Pulsa la flecha para añadir una etiqueta o marcarla como Referencia con trazo discontinuo. Eliminar quita el enlace y conserva ambos capítulos."],["Comprueba el sentido","Una flecha manual sirve para organizar el mapa. Para comprobar una promesa del guion, usa Setup y Payoff. Pulsa su flecha para revisar las frases vinculadas."]]},
 {label:'Apariencia',title:'Cambia todos los colores de una vez',image:settings,icon:Network,areas:[],alt:'Esquemas de color en preferencias',steps:[
 ['Elige el tipo','Gancho, Giro y Cierre se destacan. Contexto y Desarrollo usan tamaño normal. Las ideas y notas se muestran como pósits pequeños.'],
 ['Prueba un esquema','En Personalizar espacio elige Clásico, Océano, Tierra o Pastel. Lo verás en tus proyectos y salas. Cada participante mantiene su preferencia.'],
 ['Ordena','Traer al frente y Enviar al fondo ayudan con tarjetas superpuestas. Para distribuir el conjunto, pulsa Ordenar automáticamente.']]},
 {label:'Índice',title:'Organiza un desarrollo largo',image:frames,icon:Network,areas:[],alt:'Control para contraer una sección',steps:[
 ['Selecciona','Con Mayús y clic selecciona capítulos y pulsa Crear sección. También puedes abrir Secciones y editar una existente. Cada capítulo admite una sección del índice.'],
 ['Contrae','El signo menos pliega la sección. Puedes moverla plegada desde el cuerpo. Expándela para conectar tarjetas. El recuento de capítulos y palabras excluye el banco.'],
 ['Reordena','El mapa conserva el orden narrativo. Para modificarlo en local, arrastra las filas del índice. Los actos y marcos anteriores se abren como secciones.']]},
 {label:'Navegación',title:'Encuentra una tarjeta en un mapa grande',image:grid,icon:Network,areas:[],alt:'Encuentra una tarjeta en un mapa grande',steps:[["Recorre el mapa","Con Espacio y arrastre o con el botón central desplazas el lienzo. Acerca y aleja con la rueda o los botones. La posición y el zoom se recuerdan en este equipo."],["Recupera la vista","Encuadrar muestra el conjunto. Activa Minimapa para orientarte y navegar. En Filtrar mapa busca por texto o grupo, limita por estado u oculta conexiones. Limpia los filtros para volver a verlo todo."],["Ajusta los paneles","En Dividir arrastra el borde central para repartir el espacio. Ajusta también los bordes del índice y del inspector. Haz clic en un panel antes de usar Ctrl +, Ctrl − o Ctrl + 0."]]},
 {label:'Escritura',title:'Prepara una lectura cómoda',image:writing,icon:Feather,areas:[],alt:'Prepara una lectura cómoda',steps:[["Ajusta la tipografía","En Aa elige Guion, Editorial o Moderna. Cambia tamaño, interlineado, fondo o vista. Usa la barra para aplicar negrita, cursiva, subrayado, listas y citas."],["Organiza las páginas","En el lápiz activa Numerar párrafos o el corrector del sistema. En Páginas, inserta un salto en el cursor. En Continua verás una línea discontinua que puedes seleccionar y borrar."],["Mantén el foco","Máquina de escribir activa la vista continua y centra la línea al escribir. Concentración oculta paneles hasta que pulses Esc. La meta de minutos es manual e incluye tus pausas."]]},
 {label:'Marcapáginas',title:'Marca una frase para volver a ella',image:writing,icon:Feather,areas:[],alt:'Marca una frase para volver a ella',steps:[["Nombra el pasaje","Selecciona palabras del cuerpo y abre el lápiz. Pulsa Marcapáginas en la selección y escribe un nombre como «Grabar voz en off». La línea punteada identifica el pasaje."],["Salta a la marca","Abre de nuevo el lápiz y pulsa el nombre para ir al fragmento. La × del nombre quita la marca sin borrar la frase."],["Resalta por color","Selecciona texto y pulsa uno de los cinco colores. La × junto a los colores retira el resaltado. En una sala, los colores y los marcapáginas del texto son compartidos."]]},
 {label:'Imágenes',title:'Añade material visual al guion',image:writing,icon:StickyNote,areas:[],alt:'Añade material visual al guion',steps:[["Inserta en el texto","Arrastra un archivo al cuerpo de un capítulo o pega una imagen con Ctrl + V. Admite PNG, JPG, WebP y GIF de hasta 750 KB. Selecciónala para borrarla."],["Pega sobre el mapa","Pega sobre el mapa sin editar texto. En local se crea una idea del banco. En una sala se crea un capítulo visible para todos."],["Distingue inserción y adjunto","La imagen insertada forma parte del texto y viaja con él. Para conservar una referencia como archivo local usa Fuentes, que admite imágenes y PDF de hasta 8 MB."]]},
 {label:'Buscar',title:'Corrige un término en varios capítulos',image:writing,icon:Feather,areas:[],alt:'Corrige un término en varios capítulos',steps:[["Busca una frase","Ctrl + F abre la búsqueda. Los resultados resaltan las coincidencias en título y texto. Pulsa un resultado para ir al nodo. El proyecto local también busca en el banco."],["Reemplaza en local","Ctrl + H permite escribir el reemplazo. En local se aplica a todos los resultados y se guarda una versión previa. Revisa el alcance antes de confirmar."],["Corrige en equipo","En una sala, usa el guion y reemplaza en el capítulo indicado. Respeta mayúsculas y minúsculas. El reemplazo opera dentro de cada tramo de formato. Una palabra con varios estilos puede requerir edición manual."]]},
 {label:'Edición',title:'Prueba otra versión de la misma escena',image:pages,icon:Feather,areas:[],alt:'Prueba otra versión de la misma escena',steps:[["Ensaya un segundo final","Pulsa Alternativas en un nodo local o en la barra del guion. Escribe un nombre y pulsa Crear y activar. Puedes comparar los textos, activar otro o eliminar una alternativa inactiva."],["Planifica la imagen","En local, selecciona una frase y pulsa la claqueta de Visuales. Añade B-roll o gráficos y vincula una nota, una fuente o un enlace. Sin selección, se añade al capítulo. Añade varios visuales y arrastra su número para ordenarlos. También puedes usar ↑ y ↓ sobre el número. Vincular es opcional. En Guion y Dividir, cada capítulo tiene dos columnas en la hoja. Pulsa Añadir visual en Video. En Audio escribe la narración y consulta los sonidos numerados de cada visual. En Mapa, A/V abre el guion junto al lienzo. Haz doble clic en el subrayado verde para revisar las indicaciones."],["Divide o fusiona","Coloca el cursor entre fragmentos fuera de una marca. Con clic derecho elige Dividir en el cursor. Fusionar con el siguiente reúne dos capítulos. La bombilla guarda una selección en el banco de ideas."]]},
 {label:'Fuentes',title:'Comprueba una afirmación antes de grabar',image:pages,icon:Link2,areas:[],alt:'Comprueba una afirmación antes de grabar',steps:[["Vincula la fuente","Selecciona una frase y abre Fuentes. Añade nombre, URL, notas y capítulo. Comprueba que el campo Fragmento del guion contiene la cita exacta."],["Indica su estado","Elige Pendiente, Verificado, Sin fuente, Opinión o Recurso visual. Adjunta una imagen o PDF si lo necesitas y pulsa Guardar recurso."],["Revisa la cita","Haz doble clic en una cita señalada para volver a la biblioteca. Edita el recurso si cambiaste la frase. Quitar un recurso conserva la narración."]]},
 {label:'Revisión',title:'Comprueba si cada pregunta tiene respuesta',image:story,icon:Link2,areas:[],alt:'Comprueba si cada pregunta tiene respuesta',steps:[["Lee las alertas","En Conexiones, revisa Todas y Pendientes. Pulsa una frase para localizarla. Una respuesta antes de la pregunta puede indicar que cambiaste el orden."],["Repara un vínculo","Selecciona la frase que falta y asígnala a la conexión correcta. Quitar payoff permite elegir otra respuesta. La papelera quita las marcas y mantiene el texto."],["Evalúa sugerencias","En Sugerencias revisa las frases detectadas, marca las útiles y omite las demás. Puedes volver a mostrar las omitidas. El criterio final es tuyo."]]},
 {label:'Salas',title:'Gestiona el acceso a un guion compartido',image:shareShot,icon:Users,areas:[],alt:'Gestiona el acceso a un guion compartido',steps:[["Elige la conexión","Comparte la invitación solo con tu equipo. Un enlace local sirve en tu equipo. Para entrar desde otra casa, activa internet en el anfitrión o configura un servidor externo en Opciones avanzadas."],["Mantén el acceso","En Compartir puedes copiar la invitación actual. Si cambia la dirección de internet, envía la nueva. Al perder conexión revisa el estado y descarga una copia antes de cerrar."],["Distingue salir y eliminar","Salir deja la sala disponible. El anfitrión puede volver desde Mis salas. Opciones avanzadas permite gestionar el servidor y eliminar la sala para invalidar el acceso. Descarga primero el trabajo que quieras conservar."]]},
 {label:'Archivos',title:'Guarda el proyecto o entrega la narración',image:versions,icon:History,areas:[],alt:'Guarda el proyecto o entrega la narración',steps:[["Conserva una copia","El guardado local conserva tu espacio. Ctrl + S guarda un proyecto .scriptflow con ideas, variantes y adjuntos. El historial queda en el equipo. Guarda una copia antes de cambiar de dispositivo."],["Recupera trabajo","Importar abre una copia independiente del proyecto o JSON. En Historial y papelera puedes recuperar nodos y proyectos eliminados, restaurar versiones o borrar versiones guardadas."],["Entrega el guion","Usa Copiar texto para la voz en off. En Archivos y exportación elige TXT para texto plano o imprimir para guardar PDF. Revisa la paginación al imprimir."]]},
 {label:'Intercambio',title:'Pide comentarios sin abrir una sala',image:versions,icon:Users,areas:[],alt:'Pide comentarios sin abrir una sala',steps:[["Prepara la revisión","En Compartir abre Intercambiar archivos de revisión. Escribe tu nombre y una nota. Puedes asociarla a un capítulo, añadir comentarios, resolverlos o reabrirlos."],["Revisa lo que compartes","Envía el archivo .sfshare solo después de revisar las ideas, alternativas, comentarios y adjuntos incluidos. A diferencia de una sala, este paquete contiene el material local."],["Compara al recibir","Importa la devolución, revisa diferencias y conflictos, y elige qué cambios incorporar. Guarda una versión antes de combinar propuestas de distintas personas."]]},
 {label:'Preferencias',title:'Adapta ScriptFlow a tu forma de trabajar',image:settings,icon:CircleHelp,areas:[],alt:'Adapta ScriptFlow a tu forma de trabajar',steps:[["Elige tema y barra","Pulsa Personalizar espacio en la cabecera. Elige Claro, Oscuro o Automático según el sistema. Puedes ocultar minimapa, filtro, orden automático, formato y copia de texto."],["Personaliza atajos","Pulsa una combinación y escribe otra con Ctrl. Restablecer atajos recupera los valores iniciales. Esta guía usa los predeterminados. El teclado de la cabecera muestra los que tienes activos."],["Encuentra acciones","Ctrl + K busca comandos. El clic derecho ofrece acciones del elemento. Mantén el puntero sobre un botón para ver su función. Usa Deshacer en el aviso, Ctrl + Z para deshacer o Ctrl + Y para rehacer."]]}
]

const groups=[
 ['Inicio',[0,1,13,24]],
 ['Mapa',[2,8,11,12,7,3,9,10]],
 ['Escritura',[14,15,16,17,18]],
 ['Revisión',[4,20,19]],
 ['Equipo',[5,21,23]],
 ['Archivos',[6,22]]
]
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
export function HelpButton(){
 const ref=useRef(),body=useRef()
 const [index,choose]=useState(0),[zoom,enlarge]=useState(false)
 const [query,search]=useState('')
 const [group,category]=useState(0)
 const filter=q=>chapters.flatMap(({label,title,steps},i)=>clean([label,title,...steps.flat()].join(' ')).includes(clean(q.trim()))?[i]:[])
 const rows=query.trim()?filter(query):groups[group][1]
 function go(i){
  search('');category(i);choose(groups[i][1][0]);enlarge(false);body.current?.scrollTo(0,0)
 }
 function show(){if(!ref.current.open){go(group);ref.current.showModal();body.current?.scrollTo(0,0)}}
 useEffect(()=>{
  function help(e){if(e.key==='F1'){e.preventDefault();show()}}
  window.addEventListener('keydown',help)
  return()=>window.removeEventListener('keydown',help)
 },[])
 return <><button className="helpTrigger" title="Ayuda (F1)" aria-label="Ayuda" aria-haspopup="dialog" onClick={show}><CircleHelp size={20}/><span>Ayuda</span></button>
 {createPortal(<button className="mobileGuide" title="Ayuda" onClick={show}><CircleHelp size={18}/></button>,document.body)}
 {createPortal(<dialog ref={ref} className={'helpGuide'+(zoom?' enlarged':'')} aria-labelledby="guideTitle"
 onCancel={e=>{if(zoom){e.preventDefault();enlarge(false)}}}
 onClick={e=>{if(e.target===ref.current)ref.current.close()}}
 onKeyDown={e=>{e.stopPropagation();if(!zoom&&e.target.tagName!=="INPUT"&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go((group+groups.length+(e.key==='ArrowLeft'?-1:1))%groups.length)}}}>
 <div className="guideTop"><CircleHelp size={22}/><h2 id="guideTitle">Guía de ScriptFlow</h2>
 {!zoom&&<input className="helpSearch" type="search" value={query} placeholder="Buscar en la guía" onChange={e=>{
 const q=e.target.value;search(q);choose(q.trim()?filter(q)[0]??-1:groups[group][1][0]);body.current?.scrollTo(0,0)
 }}/>}
 <button title="Cerrar ayuda" aria-label="Cerrar ayuda" onClick={()=>ref.current.close()}><X size={18}/></button></div>
 {!zoom&&<div className="guideTopics">{groups.map(([label],i)=><button key={label} aria-pressed={!query.trim()&&i===group} onClick={()=>go(i)}>{label}</button>)}</div>}
 <div className="compactGuide" ref={body}>
 {!rows.length&&<p>Sin coincidencias. Prueba otra palabra o elige una categoría.</p>}
 {rows.map(i=>{
 const t=chapters[i],Icon=t.icon,opened=index===i
 if(zoom&&!opened)return null
 return <section key={i}>
 {!zoom&&<button className="topicRow" aria-expanded={opened} onClick={e=>{
  const row=e.currentTarget;choose(opened?-1:i)
  if(!opened)requestAnimationFrame(()=>row.scrollIntoView({block:'nearest'}))
 }}><Icon size={15}/><strong>{t.label}</strong><span>{t.title}</span><ChevronRight size={15}/></button>}
 {opened&&<div className="guideBody">
 <button className="guidePicture" title={zoom?'Reducir imagen':'Ampliar imagen'} onClick={()=>enlarge(!zoom)}>
 <img src={t.image} alt={t.alt}/>{!zoom&&t.areas.map(([x,y,w,h],j)=><i className="guideFocus" key={j} style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}}/>)}
 <span>{zoom?<ZoomOut size={16}/>:<ZoomIn size={16}/>}</span></button>
 {!zoom&&<ol>{t.steps.map(([title,text])=><li key={title}><strong>{title}. </strong>{text}</li>)}</ol>}
 </div>}
 </section>
 })}
 </div>
 </dialog>,document.body)}</>
}
