# ScriptFlow 7.9

**Escribe guiones de YouTube con video y audio en la misma hoja.** Organiza los capítulos en un mapa, compara alternativas y trabaja en vivo con otra persona.

[Instalar o actualizar en Windows x64](https://github.com/luisb1n/ScriptFlow/releases/download/v7.9.0/ScriptFlow-7.9-Actualizar-x64.exe) · [Versión portátil](https://github.com/luisb1n/ScriptFlow/releases/download/v7.9.0/ScriptFlow-Pizarra-7.9.exe) · [HTML sin conexión](https://github.com/luisb1n/ScriptFlow/releases/download/v7.9.0/ScriptFlow-Pizarra-7.9.html)

[Guía](docs/GUIA.md) · [Novedades desde 4.0](docs/NOVEDADES-7.9.md) · [Salas e invitaciones](docs/EN-VIVO.md) · [Versiones](https://github.com/luisb1n/ScriptFlow/releases)

![Guion audiovisual con dos visuales y una indicación sonora junto a la narración](docs/imagenes/Guion79.png)

## Guion audiovisual

En **Guion** y **Dividir**, cada capítulo tiene dos columnas. Pulsa **Añadir visual** para describir un plano, una captura o una animación. Si seleccionas una frase antes, la indicación quedará asociada a ese momento. Los vínculos a notas, fuentes y enlaces son opcionales. Arrastra el número de cada visual para ajustar su orden. Las pausas, la música y los efectos aparecen junto a la narración con el número del visual correspondiente.

Para escribir en equipo, pulsa **Compartir → Crear enlace y copiar** en Windows. Envía la invitación en privado. Las personas con el enlace pueden editar y descargar el guion. El banco, la biblioteca y las alternativas se mantienen privados. Pulsa **F1** para consultar la guía.

## Empieza en cinco minutos

1. **Windows.** Cierra la aplicación y ejecuta el instalador de la versión 7.9. La aplicación usa WebView2 y .NET Framework en Windows de 64 bits. Esta compilación no tiene firma digital.
2. **Navegador.** También puedes descargar `ScriptFlow-Pizarra-7.9.html` y abrirlo localmente en Edge o Chrome. Las fuentes y el editor están incluidos. No hace falta crear una cuenta ni levantar un servidor.
3. **Prueba el ejemplo.** Pulsa **Importar proyecto** y elige `Ejemplo.scriptflow`. También puedes [descargar el ejemplo por separado](https://github.com/luisb1n/ScriptFlow/releases/latest/download/Ejemplo.scriptflow).
4. En **Dividir**, contrae la sección *El experimento* y pulsa el nodo *¿Cuánto aguantas?*. Abre **Alternativas** para comparar dos comienzos del mismo video.
5. El ejemplo promete contar cuántas horas se recuperaron en una semana. Escribe la respuesta en el último capítulo, selecciónala y pulsa **Payoff**. Revisa el cambio en **Conexiones → Pendientes**.

> El navegador y el ejecutable guardan espacios de trabajo independientes. Para pasar de uno al otro, usa **Archivos y exportación → Exportar todos los proyectos activos** e importa el JSON donde quieras continuar.

## Jerarquía visual en el mapa

Las ideas y notas ocupan menos espacio. El gancho, los giros y el cierre se destacan con una estrella. En Personalizar espacio puedes elegir entre cuatro esquemas de color.

## Tres formas de trabajar

| Vista | Para qué sirve |
| --- | --- |
| **Mapa** | Desarrollar ideas, agrupar temas en secciones y visualizar referencias entre capítulos. |
| **Guion** | Escribir el documento completo, dar formato y revisar el número de palabras de cada sección. |
| **Dividir** | Tener el lienzo y el documento a la vista. Pulsa un nodo para localizar su capítulo mientras escribes. |

## Mapa narrativo

![Mapa de capítulos con una idea en una nota adhesiva y un enlace entre el inicio y el cierre](docs/imagenes/Jerarquia.png)

- Crea, mueve, duplica y elimina nodos. Cada tarjeta muestra su tipo, título, extracto y número de palabras.
- Clasifica cada nodo como **Gancho, Contexto, Desarrollo, Giro, Cierre o Idea**. Elige un esquema de color y bloquea su posición si quieres mantenerlo fijo.
- Conecta las tarjetas arrastrando entre sus puntos. Puedes etiquetar cada enlace, marcarlo como referencia, eliminarlo u ocultar las conexiones temporalmente.
- Reúne capítulos en **secciones**. Puedes moverlas, contraerlas y ver sus recuentos de capítulos y palabras. Elige si deben aparecer en el índice.
- Arrastra con el botón izquierdo desde el fondo del mapa para seleccionar las tarjetas que toque el rectángulo. Puedes moverlas juntas o hacer clic derecho para agruparlas, duplicarlas o eliminarlas.
- Usa el selector **Cuadrícula** para elegir puntos, cruces, líneas o fondo liso. Los cambios de fondo y separación son locales.
- Consulta la guía visual con **F1** o el botón **?** de la barra izquierda. El verde indica añadir o guardar, el rojo eliminar, el ámbar restaurar o reemplazar y el azul navegar o compartir.
- Busca por texto o grupo, filtra por estado, activa el minimapa y encuadra el proyecto. Al alejar el zoom las tarjetas simplifican su contenido.

## Ideas y versiones alternativas

El **banco de ideas** mantiene a la vista el material que todavía no entra en el video. Arrastra una fila al lienzo para colocarla. También puedes copiar texto seleccionado al banco y añadir notas adhesivas.

| Estado | En el documento | En el recuento del guion |
| --- | :---: | :---: |
| Borrador, Confirmado | Sí | Sí |
| Idea, Investigación, Producción, Nota, Archivado | No | No |

El tipo describe la función narrativa y el estado determina si el nodo se incluye en el guion. Puedes cambiar ambos desde el editor del mapa.

En **Alternativas**, prueba otra redacción de una frase seleccionada dentro de un párrafo o crea una versión del capítulo completo. Puedes partir de una copia o empezar en blanco. Compara el texto y el número de palabras de las opciones y activa una. Cada alternativa guarda el título, el contenido y las marcas del capítulo. Solo la activa se incluye en el guion.

## Escritura y lectura

![Editor del guion sobre una página marfil, con el índice de capítulos y los planteamientos resaltados](docs/imagenes/Paginas.png)

- Empieza con una página en blanco o con una plantilla de ensayo para YouTube, documental o tutorial.
- Edita títulos y narración en hojas numeradas. Desde **Aa** puedes elegir la vista continua. Usa negrita, cursiva, subrayado, listas, citas, deshacer y rehacer.
- Reordena capítulos con arrastre o flechas. Para separar un desarrollo largo, coloca el cursor dentro del texto y elige **Dividir en el cursor**. También puedes fusionar un capítulo con el siguiente.
- Busca en los títulos y el texto del guion y el banco. El reemplazo actúa dentro de tramos con el mismo formato y guarda una versión previa.
- En **Aa**, elige Courier Prime, Source Serif 4 o DM Sans, regula el tamaño y el interlineado y prueba los fondos Marfil, Blanco y Noche. **Concentración** oculta los paneles y los resaltados de revisión.
- Consulta el recuento de palabras por selección, capítulo o guion. Puedes anotar una duración objetivo manual que incluya los silencios y las pausas de montaje.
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
| Mayús + clic | Añadir o quitar una tarjeta de la selección |
| Arrastrar sobre el fondo | Selección por área en el mapa |
| Espacio + arrastrar o botón central | Desplazar el lienzo |
| Ctrl +, Ctrl −, Ctrl + 0 | Acercar, alejar o restablecer el panel activo de Dividir |
| F1 | Abrir la guía visual |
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
