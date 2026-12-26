# ScriptFlow

**Planifica, escribe y revisa guiones de YouTube en un mapa y un documento sincronizados.** Puedes mover una idea por el lienzo sin cambiar el orden del video, probar tres aperturas y enlazar una pregunta del inicio con la frase que la resuelve al final.

[Descargar para Windows x64](https://github.com/luisb1n/ScriptFlow/releases/latest/download/ScriptFlow-Windows.zip) · [Descargar el HTML sin conexión](https://github.com/luisb1n/ScriptFlow/releases/latest/download/ScriptFlow.html) · [Guía de uso](docs/GUIA.md) · [Todas las versiones](https://github.com/luisb1n/ScriptFlow/releases)

![ScriptFlow en vista dividida con un mapa de tres actos a la izquierda y el guion a la derecha](docs/imagenes/Dividir.png)

## Empieza en cinco minutos

1. **Windows.** Descarga y extrae el ZIP. Abre `ScriptFlow.exe`. La aplicación usa WebView2 y .NET Framework en Windows de 64 bits. Esta primera compilación pública no tiene firma digital.
2. **Navegador.** También puedes descargar `ScriptFlow.html` y abrirlo localmente en Edge o Chrome. Las fuentes y el editor están incluidos. No hace falta crear una cuenta ni levantar un servidor.
3. **Prueba el ejemplo.** Pulsa **Importar proyecto** y elige `Ejemplo.scriptflow` del ZIP. También puedes [descargar el ejemplo por separado](https://github.com/luisb1n/ScriptFlow/releases/latest/download/Ejemplo.scriptflow).
4. En **Dividir**, contrae el acto *El experimento* y pulsa el nodo *¿Cuánto aguantas?*. Abre **Alternativas** para comparar dos comienzos del mismo video.
5. El ejemplo promete contar cuántas horas se recuperaron en una semana. Escribe la respuesta en el último capítulo, selecciónala y pulsa **Payoff**. Revisa el cambio en **Conexiones → Pendientes**.

> El navegador y el ejecutable guardan espacios de trabajo independientes. Para pasar de uno al otro, usa **Archivos y exportación → Exportar todos los proyectos activos** e importa el JSON donde quieras continuar.

## Tres formas de trabajar

| Vista | Para qué sirve |
| --- | --- |
| **Mapa** | Desarrollar ideas, agrupar temas en actos y visualizar referencias entre capítulos. |
| **Guion** | Escribir el documento completo, dar formato y revisar el tiempo estimado de cada sección. |
| **Dividir** | Tener el lienzo y el documento a la vista. Pulsa un nodo para localizar su capítulo mientras escribes. |

## Mapa narrativo

![Mapa de un video con actos agrupados, una nota fuera del guion y un enlace entre el inicio y el cierre](docs/imagenes/Mapa.png)

- Crea, mueve, duplica y elimina nodos. Cada tarjeta muestra su tipo, título, extracto, número de palabras y, si participa en la narración, duración estimada.
- Clasifica cada nodo como **Gancho, Contexto, Desarrollo, Giro, Cierre o Idea**. Personaliza su color y bloquea su posición si quieres mantenerlo fijo.
- Conecta las tarjetas arrastrando entre sus puntos. Puedes etiquetar cada enlace, marcarlo como referencia, eliminarlo u ocultar las conexiones temporalmente.
- Agrupa capítulos en **actos** con nombre. Puedes moverlos, contraerlos y ver la duración conjunta de sus capítulos activos. Agrupar redistribuye el mapa. El orden de lectura se modifica por separado en la barra lateral.
- Selecciona varios nodos, copia y pega conjuntos, usa el menú contextual y organiza el lienzo en horizontal o vertical.
- Busca por texto o grupo, filtra por estado, activa el minimapa y encuadra el proyecto. Al alejar el zoom las tarjetas simplifican su contenido.

## Ideas y versiones alternativas

El **banco de ideas** mantiene a la vista el material que todavía no entra en el video. Arrastra una fila al lienzo para colocarla. También puedes copiar texto seleccionado al banco y añadir notas adhesivas.

| Estado | En el documento | En la duración |
| --- | :---: | :---: |
| Borrador, Confirmado | Sí | Sí |
| Idea, Investigación, Producción, Nota, Archivado | No | No |

El tipo describe la función narrativa y el estado determina si el nodo se incluye en el guion. Puedes cambiar ambos desde el editor del mapa.

En **Alternativas**, prueba otra redacción de una frase seleccionada dentro de un párrafo o crea una versión del capítulo completo. Puedes partir de una copia o empezar en blanco. Compara el texto y la duración de las opciones y activa una. Cada alternativa guarda el título, el contenido y las marcas del capítulo. Solo la activa entra en el cálculo del video.

## Escritura, lectura y duración

![Editor del guion sobre una página marfil, con el índice de capítulos y los planteamientos resaltados](docs/imagenes/Guion.png)

- Empieza con una página en blanco o con una plantilla de ensayo para YouTube, documental o tutorial.
- Edita títulos y narración en un documento continuo. Usa negrita, cursiva, subrayado, listas, citas, deshacer y rehacer.
- Reordena capítulos con arrastre o flechas. Para separar un desarrollo largo, coloca el cursor dentro del texto y elige **Dividir en el cursor**. También puedes fusionar un capítulo con el siguiente.
- Busca en los títulos y el texto del guion y el banco. El reemplazo actúa dentro de tramos con el mismo formato y guarda una versión previa.
- En **Aa**, elige Courier Prime, Source Serif 4 o DM Sans, regula el tamaño y el interlineado y prueba los fondos Marfil, Blanco y Noche. **Concentración** oculta los paneles y los resaltados de revisión.
- Consulta las palabras y el tiempo del texto seleccionado, la duración por nodo y acto, el inicio estimado de cada capítulo y el total del guion. Define una duración objetivo para ver el progreso.
- Ajusta la velocidad de locución entre 60 y 300 palabras por minuto. El valor inicial es 150. El cálculo excluye los títulos y el banco, y no suma silencios ni pausas de montaje.
- Copia solo la narración, descarga un TXT o usa la vista de impresión para guardar en PDF.

## Setup, payoff y referencias

| Acción | Resultado |
| --- | --- |
| **Setup** | Marca un planteamiento, una pregunta o una promesa en naranja. |
| **Payoff** | Asocia una respuesta con un planteamiento. Si hay varios abiertos, elige cuál responde. |
| **Referencia** | Vincula dos pasajes en cualquier orden, incluso dentro de un mismo capítulo. |

El panel **Conexiones** reúne los pares, permite saltar a sus frases y quitar las marcas sin borrar el texto. El mapa muestra los vínculos narrativos y los indicadores de revisión. Si borras una de las dos partes o colocas un payoff antes de su setup, el panel lo señala.

**Sugerencias** busca preguntas y expresiones de promesa en español mediante reglas locales. Tú decides cuáles necesitan respuesta. El detector no evalúa la calidad de la resolución. Cada marca debe estar dentro de un párrafo y no solaparse con otra conexión.

## Biblioteca de investigación

Guarda enlaces, videos con marcas de tiempo, notas, citas, estadísticas, transcripciones e imágenes o PDF de hasta **8 MB por adjunto**. Las tarjetas pueden mostrar una miniatura de la imagen vinculada.

La biblioteca permite buscar recursos y clasificarlos como *Pendiente*, *Verificado*, *Sin fuente*, *Opinión* o *Recurso visual*. La verificación es manual. Selecciona una frase antes de guardar la fuente para vincularla al capítulo. Haz doble clic en el subrayado punteado para abrir la biblioteca. El vínculo busca la cita literal en el texto. Si la reescribes, actualiza la cita guardada.

## Archivos, historial y recuperación

| Archivo | Contenido |
| --- | --- |
| `.scriptflow` | Proyecto individual con nodos, banco, alternativas, comentarios, conexiones y adjuntos. |
| `.json` | Proyecto compatible o conjunto de proyectos para migrar o recuperar. |
| `.sfshare` | Paquete de revisión con el proyecto, una base de comparación, autor y nota. |
| `.txt` y `.pdf` | Narración limpia o documento para lectura e impresión. |

La aplicación guarda los cambios localmente. Puedes poner nombre a una versión, comparar versiones y restaurarlas. Se conservan hasta 20 instantáneas automáticas por proyecto, separadas por al menos tres minutos. Las versiones manuales se conservan hasta que las elimines. La papelera permite recuperar proyectos y nodos eliminados mientras exista su copia previa.

En Windows, **Historial y papelera → Ver copias en disco** abre `%LOCALAPPDATA%\ScriptFlow\Proyectos`. Allí se guardan el espacio de trabajo, la copia anterior y respaldos rotativos por día de la semana. En el navegador, los datos dependen del perfil y del almacenamiento del sitio o archivo local. **El historial local no se incluye en las exportaciones.** Los archivos no están cifrados. Mantén una copia adicional fuera del equipo.

## Colaboración por archivos

1. El autor crea un paquete en **Colaborar** y lo envía por el canal que prefiera.
2. El revisor importa el paquete, elige **Abrir como copia de trabajo**, edita el guion y añade comentarios generales o por capítulo. Puede marcar comentarios como resueltos.
3. El revisor pulsa **Devolver revisión**. El autor importa la devolución con el proyecto original abierto.
4. ScriptFlow compara la versión inicial, la local y la propuesta. Si ambos editaron el mismo nodo, aparece **Conflicto**. El autor elige qué cambios aceptar. El programa guarda una versión antes de integrarlos.

La revisión es asíncrona y se realiza por nodo completo, orden, enlace, recurso o comentario. Aceptar un nodo puede sustituir sus alternativas y posición. No hay edición simultánea ni verificación de identidad. Comprueba qué información contienen el banco, la versión de partida y los adjuntos antes de compartir un paquete.

## Atajos de teclado

Pulsa el **botón circular con un teclado** en la barra superior para ver la lista dentro de la aplicación. El menú contextual se abre con clic derecho.

| Atajo | Acción |
| --- | --- |
| Ctrl + K | Buscar comandos |
| Ctrl + F / Ctrl + H | Buscar / reemplazar |
| Ctrl + S | Guardar un archivo de proyecto |
| Ctrl + Mayús + S | Abrir el historial para guardar una versión |
| Ctrl + Mayús + I | Abrir el banco de ideas |
| Ctrl + Entrar | Crear un capítulo |
| Ctrl + D | Duplicar el nodo seleccionado |
| Ctrl + Z / Ctrl + Y | Deshacer / rehacer |
| Ctrl + B / Ctrl + I / Ctrl + U | Negrita / cursiva / subrayado |
| Mayús + clic o arrastre | Selección múltiple o por área en el mapa |
| Ctrl + C / Ctrl + V | Copiar / pegar nodos en el mapa |
| Supr | Eliminar el nodo o enlace seleccionado |
| Ctrl + / | Mostrar los atajos |
| Esc | Cerrar un panel o salir del modo de concentración |

## Desarrollo

ScriptFlow combina React, React Flow y Tiptap. Vite genera el documento HTML autónomo. La aplicación de escritorio utiliza C#, WinForms y Microsoft WebView2.

Con Node 24 y npm instalados, ejecuta en la raíz del repositorio

```sh
npm ci
npm run dev
```

Para generar `dist/index.html`, ejecuta `npm run build`. Consulta las [instrucciones de compilación para Windows y la prueba del ejecutable](docs/COMPILAR.md) y los [avisos de dependencias](docs/TERCEROS.txt).

## Comentarios y errores

[Abre una incidencia](https://github.com/luisb1n/ScriptFlow/issues) con la versión, la vista utilizada, los pasos para reproducir el problema y el resultado esperado. Si adjuntas un guion, usa un ejemplo ficticio y revisa sus datos y recursos antes de publicarlo.
