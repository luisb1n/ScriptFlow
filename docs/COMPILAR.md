# ScriptFlow 4

React, Tiptap, React Flow y un contenedor WinForms para Windows x64. La aplicación no requiere servidor. El HTML autónomo se compila con Vite. El contenedor usa el SDK WebView2 y el compilador de .NET Framework de Windows.

## Desarrollo

Se ha usado Node 24. Instala las versiones bloqueadas con `npm ci`. Para desarrollo usa `npm run dev`. Para generar dist/index.html ejecuta `npm run build`. Si pruebas con el servidor de desarrollo, tendrás un espacio de almacenamiento distinto al de la app.

## Compilar la aplicación

En PowerShell, desde la raíz del repositorio, con el runtime de WebView2 instalado, el compilador de .NET Framework 4.8 y una carpeta de salida limpia, ejecuta los siguientes comandos.

```powershell
npm.cmd ci
npm.cmd run build
Invoke-WebRequest -Uri 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg' -OutFile webview.zip
Expand-Archive -LiteralPath webview.zip -DestinationPath webview
& ./desktop/build.ps1 -Sdk ./webview -Out ./ScriptFlow.exe
```

El ejecutable incluye el HTML y los componentes de WebView2. La opción `--self-test` crea un perfil desechable y comprueba el inicio, la ventana de atajos, el guardado, la copia anterior y la generación de PDF. El código de salida esperado es cero.

## Datos

La persistencia se gestiona en vault.js. Los documentos y proyectos exportados contienen JSON. El paquete de colaboración usa protocol=scriptflow/1 con project, base, author y note. Se conservan los identificadores de nodos y el linaje del proyecto. La revisión se calcula por entidad respecto de la base. El historial de instantáneas queda en IndexedDB. La integración de escritorio añade una copia en disco y respaldos locales. No se usa alojamiento remoto. Las licencias de las fuentes se incluyen en el HTML y las del SDK en el ejecutable.
