# Escribir juntos en ScriptFlow 7.9

Dos personas pueden editar los mismos capítulos y su mapa desde equipos distintos. Quien crea la sala conserva el proyecto original y recibe otro proyecto con el sufijo **· En vivo**. La persona invitada abre un enlace en el navegador o lo pega en **Colaborar → Unirme** en la aplicación. Ambos necesitan la nueva versión del cliente y del servidor.

## Trabajar en la sala

- **Mapa.** Arrastra los nodos o una sección, crea capítulos, une dos conectores y selecciona una conexión para etiquetarla, convertirla en referencia o eliminarla. Selecciona varios capítulos con Mayús y clic para agruparlos o cambiar su importancia. El tamaño se sincroniza al elegir **Auto**, **Apoyo**, **Normal** o **Clave** en la barra del mapa. Un doble clic abre el texto. Los capítulos nuevos se añaden al final del guion. El orden narrativo se conserva al mover las tarjetas.
- **Seguir a alguien.** Pulsa su avatar en la barra superior. Verás su capítulo, los cambios de vista entre mapa y guion, el nodo enfocado y el desplazamiento del mapa. Puedes seguir escribiendo por tu cuenta si sales con Esc, vuelves a pulsar su avatar o interactúas con el área de trabajo.
- **Historial.** Selecciona el nodo o coloca el cursor en el capítulo y pulsa **Historial**. El selector permite consultar otro capítulo. Usa **Actualizar** para recoger cambios recientes y **Comparar y restaurar** para leer ambas versiones. Restaurar reemplaza el título, el cuerpo y las marcas de ese capítulo para todos. No modifica otros capítulos ni la distribución del mapa.
- **Salir.** Puedes salir aunque seas el anfitrión. Para retomar el proyecto desde el mismo perfil, entra en **Colaborar → Mis salas → Volver a la sala**. El invitado conserva su enlace. Solo el anfitrión puede **Eliminar sala**, acción que retira el acceso y elimina los datos de esa sala del servidor. Las copias descargadas y los proyectos locales se conservan.

El historial compartido conserva los últimos 50 cambios de cada capítulo. Agrupa las ediciones consecutivas de la misma sesión separadas por menos de 12 segundos. Registra el nombre elegido al entrar y la hora de recepción en el servidor. Si alguien edita sin conexión, la actualización recibida al volver a conectarse puede incluir varias modificaciones. Los nombres son informativos y pueden repetirse.

## Menús y atajos en una sala

Haz clic derecho en una tarjeta, en la lista de capítulos o en el guion para abrir las acciones del capítulo. El clic derecho sobre el fondo del mapa muestra las acciones del lienzo. El botón de teclado abre la lista de atajos disponibles en la sala.

- **Ctrl + K** abre los comandos. **Ctrl + F** busca capítulos por título o contenido. **Ctrl + H** reemplaza coincidencias exactas en el capítulo que elijas, previa confirmación.
- **Ctrl + Intro** añade un capítulo. **Ctrl + D** duplica la selección. En el mapa puedes copiar y pegar nodos con **Ctrl + C** y **Ctrl + V**. **Supr** elimina la conexión o pide confirmación para eliminar capítulos.
- **Ctrl + Z** deshace tu último cambio en el mapa cuando trabajas allí. Al escribir, actúa sobre el texto. **Ctrl + Y** rehace. **Ctrl + Mayús + S** abre el historial del fragmento.
- Mientras arrastras una tarjeta los demás ven una posición provisional. La nueva posición se guarda al soltarla.

## Crear una sala desde Windows

Abre **ScriptFlow-Pizarra-7.9.exe**. El ejecutable para Windows x64 incluye el servidor, el entorno de Node.js y el conector de Cloudflare. La edición individual sigue funcionando sin conexión. Si usabas el lanzador de la beta anterior, detén esa instancia antes de iniciar el servidor integrado para liberar el puerto 8787.

1. Pulsa **Compartir**, revisa tu nombre y elige **Crear enlace y copiar**. El servidor integrado inicia la conexión temporal por Cloudflare. Si el portapapeles está bloqueado, copia manualmente el enlace seleccionado.
2. Envía la invitación en privado. Cualquier persona con el enlace podrá editar, restaurar y descargar el guion.
3. La otra persona abre el enlace, escribe su nombre y entra. Verás un aviso y su avatar en la barra superior. Pulsa el avatar para seguirla. El banco y los adjuntos siguen siendo privados.
4. Abre **Compartir** para volver a copiar el enlace o salir. Si trabajas en la copia vinculada, al compartir de nuevo se retoma la versión de la sala. Antes de volver, ScriptFlow guarda una instantánea de los cambios locales.

Para practicar sin abrir el acceso a internet usa **Compartir → Opciones avanzadas → Trabajar solo en este equipo**. El enlace local funciona en otra ventana del mismo equipo.

### Administrar el servidor

| Quiero… | Qué hacer |
| --- | --- |
| Activar internet con una sala local abierta | Pulsa **Compartir → Habilitar internet** en la cabecera de la sala. |
| Desconectar el acceso público | Pulsa **Compartir → Desactivar internet**. Esto desconecta a los invitados de todas las salas de este servidor. La edición local continúa. |
| Gestionar el servidor mientras trabajo en otro proyecto | Pulsa el indicador del servidor en la cabecera, junto al estado de guardado. Muestra las conexiones de todas las salas, incluida la tuya. |
| Retomar una sala | En **Compartir**, busca **Mis salas → Volver a la sala**. Si se ha reiniciado el túnel, copia una invitación nueva para tus colaboradores. La aplicación reconoce las salas de la misma base de datos. |
| Seguir compartiendo al cerrar la ventana | Con el servidor activo, cierra la ventana y elige **Sí** para dejar la aplicación en la bandeja de Windows. Vuelve con doble clic en su icono. El equipo debe permanecer encendido y conectado. |
| Detener el servidor | Primero pulsa **Salir** en el editor compartido. Después pulsa **Colaborar → Detener servidor**. Las salas se guardan. También puedes elegir **No** al cerrar la aplicación con el servidor activo. |
| Usar un servidor independiente | Marca **Usar un servidor externo** y escribe su origen HTTPS y su clave de creación. |

La dirección temporal de Cloudflare cambia en cada arranque del túnel. El tráfico público pasa por Cloudflare. El botón para habilitar internet inicia ese servicio solo cuando lo solicitas. Un problema del túnel permite seguir trabajando en local. Las salas de este equipo usan la misma base SQLite que el lanzador anterior.

## Probar desde el código fuente en un solo equipo

Usa [Node.js 24](https://nodejs.org/) y abre una terminal en la carpeta que contiene `package.json`. En Windows puedes usar `npm.cmd` en lugar de `npm`.

```sh
npm ci
npm run build
npm run live
```

1. Abre [ScriptFlow local](http://127.0.0.1:8787) en Edge o Chrome y usa el ejemplo o importa un archivo `.scriptflow`.
2. Entra en **Colaborar → Crear sala**. Escribe tu nombre, conserva la dirección propuesta y deja la clave vacía para esta prueba local.
3. Pulsa **Iniciar sesión en vivo → Copiar invitación**. Abre el enlace en una ventana privada, introduce otro nombre y entra.
4. Escriban al mismo tiempo en un párrafo. Prueben **Ctrl+Z** y comprueben que cada uno deshace sus propios cambios.
5. Pulsa **Salir**. Prueba a editar con el invitado y vuelve con **Colaborar → Mis salas → Volver a la sala**. Detén y reinicia el servidor si quieres comprobar la persistencia. Cuando termines la prueba, puedes usar **Eliminar sala** para invalidar el enlace.

La dirección `127.0.0.1` solo funciona en el mismo equipo. La aplicación de Windows y el navegador guardan sus proyectos en espacios diferentes.

## Lanzador opcional para desarrollo

Quien crea la sala debe tener Node.js y [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) disponible en la terminal. En Windows también se puede colocar el ejecutable oficial de 64 bits como `cloudflared.exe` junto a `live-server.mjs`. La carpeta de desarrollo de esta beta ya lo incluye localmente. Para una instalación desde las fuentes hay que descargarlo aparte.

El invitado solo necesita un navegador moderno. El [túnel temporal](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) genera una dirección pública de prueba. El tráfico pasa por Cloudflare. El servidor del guion se ejecuta en el equipo del anfitrión.

1. Ejecuta `npm ci` y `npm run build` una vez en la carpeta del proyecto si acabas de extraer las fuentes. En el espacio de desarrollo ya compilado puedes omitirlos.
2. Detén cualquier prueba local con **Ctrl+C** y abre **Iniciar-sala-por-internet.cmd** en Windows o ejecuta `npm run live:internet`. El comando inicia el servidor y solicita una dirección temporal HTTPS. Deja la terminal abierta. Se muestran la dirección y una clave privada de creación.
3. Abre **ScriptFlow-Pizarra-7.9.exe** y elige tu guion. También puedes abrir la dirección temporal en el navegador e importar tu proyecto. En **Colaborar → Crear sala** selecciona **Usar un servidor externo** si estás en la aplicación. Escribe tu nombre y pega la dirección y la clave que mostró la terminal.
4. Cuando aparezca **Sincronizado**, pulsa **Copiar invitación** y envía ese enlace completo por un canal privado. Mantén la clave de creación en tu equipo. La otra persona abre el enlace, escribe su nombre y pulsa **Entrar en la sala**.
5. Antes de terminar, espera a que ambos vean **Sincronizado**. Cada uno puede pulsar **Copia** o **Ctrl+S** para descargar un archivo. Usa **Salir** para dejar la sala disponible y **Ctrl+C** en la terminal para retirar la dirección temporal.

**Si cambia la dirección de un túnel externo**, vuelve a iniciarlo sobre la misma base de datos. En la aplicación de escritorio, usa **Colaborar → Cambiar servidor** en la sala externa guardada. Pega únicamente la nueva dirección de tu propia terminal. Pulsa **Volver a la sala** y comparte la nueva invitación. Para administrar una sala con un túnel temporal, créala desde la aplicación de Windows. En el navegador los datos de acceso del anfitrión quedan asociados a la dirección web original.

Si el túnel no arranca, comprueba `cloudflared --version` (o `.\cloudflared.exe --version` en la carpeta local) y las [limitaciones de Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/). Usa material de prueba hasta comprobar la conexión desde las dos redes.

## Qué se comparte

| Elemento | Comportamiento durante la sesión |
| --- | --- |
| Capítulos existentes | Ambos editan títulos, texto y formato. Se comparten el nombre del proyecto, el orden, los identificadores, los tipos y los colores. |
| Narrativa | Las marcas de setup, payoff y referencia viajan con el texto. El panel de conexiones se recalcula en cada equipo. |
| Presencia | Nombre, cursor, selección, vista y ubicación en el mapa. |
| Mapa y estructura | Se comparten las posiciones, secciones, tipos y enlaces entre capítulos del guion. Se pueden duplicar y eliminar capítulos. La reordenación narrativa se hace en una copia local. |
| Guion audiovisual | Pulsa **A/V** desde Guion o Mapa. Al guardar una indicación se comparten el tipo de visual, el texto, la frase, el audio adicional, el estado y el enlace de material. Se conservan al reabrir la sala. El historial del fragmento se refiere a la narración. |
| Material privado | El banco de ideas y sus enlaces, las variantes, los comentarios, las fuentes, los adjuntos y las versiones locales anteriores se quedan en la copia del anfitrión. |
| Descargas | El anfitrión exporta el proyecto completo, incluido su material privado. El invitado recibe el guion, el mapa y las indicaciones A/V compartidas. El historial de la sala se consulta en el servidor. |

## Límites y privacidad

- Cualquier persona con la invitación puede leer, modificar, restaurar y descargar el guion. La sala permanece activa sin fecha de caducidad. Evita publicar el enlace. La beta está pensada para colaboradores de confianza.
- El servidor acepta un guion inicial de hasta 2 MB en formato Yjs. Si se interrumpe la red, mantén la ventana abierta para que los cambios puedan sincronizarse al reconectar. Una recarga puede perder los cambios pendientes.
- Las credenciales del anfitrión quedan en el almacenamiento local de su perfil. Si borras el perfil o los datos del sitio, puedes perder el acceso de administración. El archivo exportado no contiene la invitación ni las credenciales.
- El servidor procesa el texto en claro. La conexión pública usa HTTPS y WebSocket seguro. La aplicación carece de cifrado de extremo a extremo, cuentas verificadas y permisos individuales. Para guiones confidenciales, revisa quién administra el servidor y el servicio de túnel.

## Persistencia y acceso continuo

El servidor guarda los documentos Yjs, sus credenciales y las versiones de los capítulos en una base SQLite. En Windows la ruta predeterminada es `%LOCALAPPDATA%\ScriptFlow\Salas\live.sqlite`. En otros sistemas se usa `~/ScriptFlow/Salas/live.sqlite`. La variable `SF_DATABASE` permite elegir una ruta en un volumen persistente. Mantén el directorio fuera de carpetas públicas. Para una copia completa, detén el servidor y respalda la carpeta de la base de datos, incluidos sus ficheros auxiliares.

**Persistencia y disponibilidad son independientes.** Puedes cerrar el editor y seguir trabajando desde otro equipo. Si apagas el equipo que ejecuta el servidor, la sala se conserva y vuelve a estar disponible cuando lo enciendas. Para que otras personas editen con tu PC apagado, ejecuta el servidor en otro equipo que permanezca encendido. Para mantener el mismo enlace entre reinicios, usa una dirección HTTPS estable.

Ejecuta una sola instancia de `npm run live` detrás de un proxy HTTPS en el mismo equipo. Define `SF_ORIGIN` con el origen público exacto, por ejemplo `https://guion.example.org`, y `SF_CREATE_KEY` con un secreto aleatorio de al menos 24 caracteres. Guárdalo fuera del repositorio. El proceso escucha en `127.0.0.1` y usa el puerto indicado por `PORT` o 8787 por defecto. Conserva la cabecera Host y permite WebSockets.

Ejemplo de configuración de [Caddy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) para sustituir por tu dominio con el DNS y [HTTPS automático](https://caddyserver.com/docs/automatic-https) configurados.

```caddyfile
guion.example.org {
    reverse_proxy 127.0.0.1:8787
}
```

Para un servicio abierto al público habría que añadir control de abuso, límites de recursos por usuario, copias de seguridad periódicas y permisos por identidad.

## Diseño y prueba reproducible

El anfitrión convierte el manuscrito a un documento Yjs una sola vez. La persona invitada abre un documento vacío que se sincroniza antes de mostrar el editor. [Tiptap Collaboration](https://tiptap.dev/docs/editor/extensions/functionality/collaboration) combina las operaciones de edición y ofrece deshacer por participante. [CollaborationCaret](https://tiptap.dev/docs/editor/extensions/functionality/collaboration-caret) muestra la presencia. [Hocuspocus](https://tiptap.dev/docs/hocuspocus/server/hooks) valida el acceso al documento. El archivo `.scriptflow` es una copia que se puede abrir fuera de la sesión.

Tras compilar, ejecuta `npm run test:live` con Edge instalado y el puerto 19731 libre. La prueba usa dos perfiles y una base aislada. Comprueba coedición, deshacer, reconexión, invitaciones, autores, movimientos y enlaces, seguimiento, capítulos nuevos, edición tras salir el anfitrión, reinicio del servidor, restauración, exportación y eliminación. Los rechazos de clave e invitación son intencionados. Esta prueba se ejecuta en el equipo local y no abre un túnel.

