@echo off
setlocal
cd /d "%~dp0" || exit /b 1
echo ScriptFlow - Sala temporal por internet
echo Se usara Cloudflare para conectar a los participantes.
echo No compartas la clave de creacion. Comparte solo el enlace que genera la app.
echo Deja esta ventana abierta. Pulsa Ctrl+C para detener el servidor.
node live-server.mjs --tunnel
if errorlevel 1 pause
