; Compile with Inno Setup 6.4+ from the release workspace.
#define Release "7.9"
#define Tools "..\..\..\work"
[Setup]
#ifndef ProductId
#define ProductId "ScriptFlow.Desktop"
#endif
AppId={#ProductId}
UsePreviousAppDir=yes
UsePreviousTasks=yes
AppName=ScriptFlow
AppVersion={#Release}
AppVerName=ScriptFlow Pizarra {#Release}
VersionInfoVersion={#Release}.0.0
VersionInfoDescription=Instalador de ScriptFlow
DefaultDirName={localappdata}\Programs\ScriptFlow
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
MinVersion=10.0
DisableProgramGroupPage=yes
DisableDirPage=yes
DisableWelcomePage=no
WizardStyle=modern
SetupIconFile={#Tools}\webview\scriptflow.ico
UninstallDisplayIcon={app}\ScriptFlow.exe
UninstallDisplayName=ScriptFlow
OutputDir=..\..
OutputBaseFilename=ScriptFlow-{#Release}-Actualizar-x64
Compression=lzma2/fast
SolidCompression=yes
CloseApplications=no
RestartApplications=no

[Languages]
Name: "es"; MessagesFile: "compiler:Languages\Spanish.isl"

[Tasks]
Name: "desktopicon"; Description: "Crear un acceso directo en el escritorio"; Flags: unchecked

[Files]
Source: "..\..\ScriptFlow-Pizarra-{#Release}.exe"; DestDir: "{app}"; DestName: "ScriptFlow.exe"; Flags: ignoreversion
Source: "{#Tools}\MicrosoftEdgeWebview2Setup.exe"; Flags: dontcopy

[Icons]
Name: "{userprograms}\ScriptFlow"; Filename: "{app}\ScriptFlow.exe"
Name: "{userdesktop}\ScriptFlow"; Filename: "{app}\ScriptFlow.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\ScriptFlow.exe"; Description: "Abrir ScriptFlow"; Flags: nowait postinstall skipifsilent

[Code]
var Previous: String;

function InitializeSetup: Boolean;
var Installed, Current: Int64;
begin
  Result := True;
  if not RegQueryStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{#ProductId}_is1', 'DisplayVersion', Previous) then Exit;
  if StrToVersion(Previous, Installed) and StrToVersion('{#Release}', Current) then
    if ComparePackedVersion(Installed, Current) > 0 then begin
      SuppressibleMsgBox('Ya tienes una versión más reciente de ScriptFlow. Se conservará la versión ' + Previous + '.', mbInformation, MB_OK, IDOK);
      Result := False;
    end;
end;

procedure InitializeWizard;
begin
  if Previous = '' then Exit;
  WizardForm.WelcomeLabel1.Caption := 'Actualizar ScriptFlow';
  WizardForm.WelcomeLabel2.Caption :=
    'Versión instalada: ' + Previous + #13#10 + 'Versión nueva: {#Release}' + #13#10#13#10 +
    'Se actualizará la aplicación en su ubicación actual. Tus proyectos, salas y preferencias se conservarán.' + #13#10#13#10 +
    'Guarda tu trabajo y cierra ScriptFlow antes de continuar. Si alojas una sala, avisa a los participantes antes de cerrar.';
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := (Previous <> '') and (PageID = wpSelectTasks);
end;

procedure CurPageChanged(PageID: Integer);
begin
  if Previous = '' then Exit;
  if PageID = wpReady then WizardForm.NextButton.Caption := '&Actualizar';
  if PageID = wpFinished then WizardForm.FinishedHeadingLabel.Caption := 'ScriptFlow actualizado a {#Release}';
end;

function HasRuntime(Root: Integer): Boolean;
var V: String;
begin
  Result := RegQueryStringValue(Root, 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', V)
    and (V <> '') and (V <> '0.0.0.0');
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var ExitCode: Integer;
begin
  Result := '';
#ifndef TestBuild
  if CheckForMutexes('Local\ScriptFlowDesktop') then begin
    Result := 'ScriptFlow está abierto. Guarda los cambios, cierra la aplicación y vuelve a intentarlo.';
    Exit;
  end;
#endif
  if HasRuntime(HKLM32) or HasRuntime(HKCU32) then Exit;
  Result := 'ScriptFlow necesita Microsoft Edge WebView2. Instala el componente y vuelve a intentarlo.';
  if WizardSilent then Exit;
  if MsgBox('Falta Microsoft Edge WebView2. ¿Quieres descargarlo e instalarlo ahora desde Microsoft? Se necesita Internet.', mbConfirmation, MB_YESNO) <> IDYES then Exit;
  ExtractTemporaryFile('MicrosoftEdgeWebview2Setup.exe');
  if Exec(ExpandConstant('{tmp}\MicrosoftEdgeWebview2Setup.exe'), '/install', '', SW_SHOW, ewWaitUntilTerminated, ExitCode) then
    if HasRuntime(HKLM32) or HasRuntime(HKCU32) then Result := '';
end;
