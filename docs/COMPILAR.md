# ScriptFlow 7.9

React, Tiptap, React Flow y un contenedor WinForms para Windows x64. La edición individual funciona sin servidor. El HTML autónomo se compila con Vite. El contenedor usa el SDK WebView2 y el compilador de .NET Framework de Windows.

La aplicación de Windows incluye un servidor opcional que se inicia desde **Colaborar**. En desarrollo, puedes compilar el cliente y arrancar el servidor independiente con `npm run live` en Node.js 24. El servidor usa Hocuspocus y guarda las salas en una base SQLite mediante `node:sqlite`. Consulta la [guía de colaboración](EN-VIVO.md) para configurar la persistencia y probar la versión de escritorio por internet.

## Desarrollo

Se ha usado Node 24. Instala las versiones bloqueadas con `npm ci`. Para desarrollo usa `npm run dev`. Para generar dist/index.html ejecuta `npm run build`. Si pruebas con el servidor de desarrollo, tendrás un espacio de almacenamiento distinto al de la app.

## Compilar la aplicación

En PowerShell, desde la raíz del repositorio, con Node 24 para Windows x64, el runtime de WebView2 instalado, el compilador de .NET Framework 4.8 y una carpeta de salida limpia, ejecuta los siguientes comandos. El empaquetador comprueba la suma SHA-256 del conector antes de incluirlo.

```powershell
npm.cmd ci
npm.cmd run build
Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/download/2026.12.2/cloudflared-windows-amd64.exe' -OutFile cloudflared.exe
Invoke-WebRequest -Uri 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg' -OutFile webview.zip
Expand-Archive -LiteralPath webview.zip -DestinationPath webview
& ./desktop/build.ps1 -Sdk ./webview -Out ./ScriptFlow-Pizarra-7.9.exe
```

El ejecutable incluye el HTML, las bibliotecas de WebView2, el servidor empaquetado con Rolldown, Node y cloudflared. Al iniciar el servidor, la aplicación extrae los componentes en `%LOCALAPPDATA%\ScriptFlow\Runtime-4\Servidor`. Las licencias de los componentes quedan allí en `Licencias.txt`. La aplicación se compiló con Node 24.14.1. Revisa las licencias incluidas y la suma del conector antes de actualizar los binarios del paquete.

La opción `--self-test` crea un perfil desechable y comprueba el inicio, la ventana de atajos, el guardado, la copia anterior, la generación de PDF, el servidor integrado en un puerto local, la creación de una sala y su recuperación tras reiniciar el servidor. El código de salida esperado es cero. El modo de prueba bloquea el arranque real del túnel.

Después de compilar el cliente, `npm run test:host` comprueba el servidor empaquetado con un proceso de túnel simulado. `npm run test:live` verifica la coedición con dos sesiones de Edge. Las pruebas no requieren publicar una dirección de internet.

## Datos

La persistencia local se gestiona en vault.js. Los documentos y proyectos exportados contienen JSON. El paquete de revisión por archivos usa protocol=scriptflow/1 con project, base, author y note. Se conservan los identificadores de nodos y el linaje del proyecto. La revisión se calcula por entidad respecto de la base. El historial de instantáneas queda en IndexedDB. La integración de escritorio añade una copia en disco y respaldos locales. Las licencias de las fuentes se incluyen en el HTML y las del SDK en el ejecutable.
