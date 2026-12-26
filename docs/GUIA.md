# ScriptFlow 4 · Guía de escritorio

Abre **ScriptFlow.exe** en Windows x64. El ejecutable usa WebView2 y .NET Framework. No necesitas Node, una cuenta ni un servidor para escribir. Esta compilación local no tiene firma digital.

## Recuperar tus guiones anteriores

1. En el navegador y perfil con el que escribías, vuelve a abrir el mismo archivo **ScriptFlow.html** actualizado. Si tienes una pestaña antigua, exporta primero los cambios pendientes y ciérrala.
2. En **Archivos y exportación** usa **Exportar todos los proyectos activos**. Si utilizabas una copia anterior en otra carpeta, abre aquella copia y exporta cada proyecto en JSON.
3. Abre el ejecutable, pulsa **Importar proyecto** en la barra superior y elige el JSON. Revisa los títulos y las conexiones antes de retirar cualquier copia anterior.

La app y el navegador tienen espacios de trabajo separados. Las importaciones normales crean copias. Los cambios que hagas después en uno de los espacios no pasan automáticamente al otro.

## Prueba de cinco minutos

- Importa **Ejemplo.scriptflow** y elige **Dividir**. El mapa queda a la izquierda y el guion a la derecha. Pulsa un capítulo del mapa para ir a su texto.
- Contrae el segundo acto con la flecha. Arrastra el grupo desde los puntos del borde superior izquierdo. Para cambiar de grupo varios nodos, selecciónalos con Mayús y clic, y abre **Actos y grupos**. Agrupar redistribuye el lienzo. El orden del documento lo controlan las filas de Guion.
- Prueba a incluir en el guion la nota de la libreta. La narración y la duración se actualizan. Deshazlo con Ctrl + Z.
- Selecciona el primer capítulo y abre **Alternativas** para comparar las dos aperturas. Puedes cambiar la versión activa. Para probar una redacción de solo una frase, selecciónala dentro de un párrafo antes de abrir el panel. Las alternativas guardan el capítulo completo y sus marcas.
- El ejemplo deja pendiente la promesa de contar cuántas horas se recuperaron. Escribe una respuesta en el último capítulo, selecciónala y pulsa **Payoff**.

## Ideas, grupos y fuentes

Los estados Borrador y Confirmado cuentan en la narración. Idea, Investigación, Producción, Nota y Archivado quedan en el banco. Tipo y estado se eligen por separado. Puedes asignar un estado desde el editor de un nodo. Arrastra una fila al lienzo para situarla. Arrastra texto al mapa desde la vista dividida o usa el menú de selección para copiarlo al banco.

Para separar un desarrollo largo, coloca el cursor entre dos fragmentos de la narración fuera de una marca y abre **Ctrl + K → Dividir en el cursor**. Para unirlos, selecciona el primero y elige **Fusionar con el siguiente**. Guarda una versión antes de reorganizar capítulos con varias alternativas. Al dividir, las alternativas anteriores quedan en el primer nodo.

Selecciona una frase y abre **Biblioteca**. Guarda una fuente, enlace, nota, captura o PDF de hasta 8 MB por adjunto. La cita se vincula al nodo y al texto literal. El subrayado punteado busca esa frase en el capítulo. Si la reescribes, actualiza la cita en la biblioteca. Haz doble clic en el subrayado para abrir las fuentes.

El círculo de teclado junto al botón de nuevo capítulo muestra los atajos. Con **Ctrl + K** puedes buscar comandos. Con **Ctrl + F** buscas en el texto y los títulos activos de guion y banco. **Ctrl + H** reemplaza dentro de tramos con el mismo formato. Una selección muestra palabras y segundos estimados.

## Guardado y recuperación

- **Ctrl + S** guarda un archivo independiente .scriptflow. Incluye banco, alternativas, adjuntos y comentarios. Para trabajar varios días basta abrir la app y elegir tu proyecto. Volver a importar el archivo crea otra copia.
- **Ctrl + Mayús + S** abre el historial. Pon nombre a un hito para conservarlo. Se mantienen hasta 20 versiones automáticas por proyecto, con un intervalo mínimo de tres minutos entre ellas. El historial es local y no se incluye en el archivo compartido.
- En **Historial y papelera** puedes comparar versiones, recuperar un nodo eliminado, restaurar el proyecto o recuperar un proyecto retirado. Las recuperaciones de nodos dependen de la versión previa a su eliminación.
- El botón **Ver copias en disco** abre la carpeta de proyectos de Windows. El espacio actual, la copia anterior y las copias rotativas por día de la semana están en `%LOCALAPPDATA%\ScriptFlow\Proyectos`. Las copias diarias se generan con la actividad de la aplicación. La app también conserva una base local en su perfil.
- Importar una copia del espacio completo recupera los proyectos como copias activas. Los archivos son locales y no están cifrados. Conserva una copia exportada en otra unidad para cubrir pérdidas del equipo.
- En **Archivos y exportación** también puedes obtener TXT y abrir impresión para guardar en PDF. El TXT solo contiene narración.

## Colaboración por turnos

1. **Autor.** Abre tu proyecto, pulsa **Colaborar**, escribe tu nombre y crea un paquete .sfshare. Envía el archivo por el canal que prefieras. Incluye todo el proyecto y una base de comparación, con sus recursos y alternativas. Revisa cualquier material privado antes de compartirlo.
2. **Revisor.** Importa el paquete en ScriptFlow 4 y pulsa **Abrir como copia de trabajo**. Edita, añade comentarios generales o por capítulo y usa **Colaborar → Devolver revisión**. Devuelve ese archivo al autor.
3. **Autor.** Abre el proyecto original, importa la devolución y compara las columnas Local y Propuesta. Si ambos modificaron un nodo, aparece **Conflicto**. Revisa el nodo completo, incluidas posición y alternativas. Si quieres conservar ambas redacciones, crea una copia o una versión antes de aceptar. Aplica solo las casillas deseadas.
4. Para iniciar otra ronda, genera un nuevo paquete desde el proyecto integrado. Cada revisor debe partir del mismo paquete inicial de esa ronda.

El intercambio es asíncrono. No hay envío automático, edición simultánea, cuentas ni verificación de identidad. La unidad de revisión es el nodo completo, el orden, el enlace, el recurso o el comentario. El nombre del proyecto y los ajustes personales permanecen locales. Para revisar varios archivos de vuelta, incorpóralos uno por uno al proyecto original.
