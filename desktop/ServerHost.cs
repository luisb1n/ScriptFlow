using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

// All process paths, arguments and commands are fixed here. The web client cannot launch a shell.
sealed class ServerHost : IDisposable {
 readonly Form form;
 readonly Action<string> notify;
 readonly string dir=Path.Combine(Launcher.Runtime,"Servidor");
 Process worker;
 IntPtr job;
 bool prepared,disposed,stopping;
 string state="host:{\"phase\":\"off\"}";
 public bool Active { get {return worker!=null||Starting;} }
 bool Starting;

 [DllImport("kernel32.dll",CharSet=CharSet.Unicode)] static extern IntPtr CreateJobObject(IntPtr security,string name);
 [DllImport("kernel32.dll")] static extern bool AssignProcessToJobObject(IntPtr handle,IntPtr process);
 [DllImport("kernel32.dll")] static extern bool SetInformationJobObject(IntPtr handle,int kind,IntPtr data,uint size);
 [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);
 static IntPtr NewJob(){
  // JOBOBJECT_EXTENDED_LIMIT_INFORMATION on Windows x64. Kill this process tree if the app exits.
  var handle=CreateJobObject(IntPtr.Zero,null);
  if(handle==IntPtr.Zero)throw new InvalidOperationException();
  var bytes=new byte[144];
  BitConverter.GetBytes(0x2000).CopyTo(bytes,16);
  var pinned=GCHandle.Alloc(bytes,GCHandleType.Pinned);
  try{
   if(!SetInformationJobObject(handle,9,pinned.AddrOfPinnedObject(),(uint)bytes.Length)){
    CloseHandle(handle);throw new InvalidOperationException();
   }
  }finally{pinned.Free();}
  return handle;
 }
 public ServerHost(Form window,Action<string> send){form=window;notify=send;}
 void Publish(string value){
  if(disposed)return;
  state=value;notify(value);
 }
 void Ui(Action callback){
  if(disposed||!form.IsHandleCreated)return;
  try{form.BeginInvoke(new Action(()=>{if(!disposed)callback();}));}catch(InvalidOperationException){}
 }
 void Extract(){
  Directory.CreateDirectory(dir);
  foreach(string name in new[]{"node.exe","cloudflared.exe","host.mjs","Licencias.txt"}){
   using(var bytes=Assembly.GetExecutingAssembly().GetManifestResourceStream(name+".gz"))
   using(var gz=new GZipStream(bytes,CompressionMode.Decompress))
   using(var file=File.Create(Path.Combine(dir,name)))gz.CopyTo(file);
  }
  File.WriteAllText(Path.Combine(dir,"index.html"),Launcher.Read("app"));
 }
 void Error(string problem){Publish("host:{\"phase\":\"off\",\"problem\":\""+problem+"\"}");}
 void Release(){
  var old=worker;
  worker=null;
  if(job!=IntPtr.Zero){CloseHandle(job);job=IntPtr.Zero;}
  if(old!=null)old.Dispose();
 }
 void End(Process p){
  if(worker!=p)return;
  int code=p.ExitCode;
  Release();
  if(stopping)Publish("host:{\"phase\":\"off\"}");
  else Error(code==48?"El puerto 8787 está ocupado. Cierra el servidor anterior y vuelve a intentarlo.":"El servidor se detuvo. Comprueba el espacio en disco y vuelve a iniciarlo.");
  stopping=false;
 }
 async void Start(bool online){
  if(Active||disposed)return;
  Starting=true;
  Publish("host:{\"phase\":\"starting\"}");
  try{
   if(!prepared){await Task.Run((Action)Extract);prepared=true;}
   if(disposed)return;
   job=NewJob();
   var info=new ProcessStartInfo(Path.Combine(dir,"node.exe"),"host.mjs --desktop"){
    WorkingDirectory=dir,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden,
    RedirectStandardOutput=true,RedirectStandardError=true,RedirectStandardInput=true,
    StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8
   };
   foreach(var key in new[]{"NODE_OPTIONS","NODE_PATH","SF_CREATE_KEY","SF_ORIGIN","NODE_EXTRA_CA_CERTS"})info.EnvironmentVariables.Remove(key);
   info.EnvironmentVariables["PORT"]=Launcher.Test?"0":"8787";
   info.EnvironmentVariables["SF_DATABASE"]=Path.Combine(Launcher.Root,"Salas","live.sqlite");
   var p=new Process{StartInfo=info,EnableRaisingEvents=true};
   worker=p;
   p.Exited+=(sender,e)=>Ui(()=>End(p));
   p.OutputDataReceived+=(sender,e)=>{
    if(e.Data!=null&&e.Data.StartsWith("host:{"))Ui(()=>{if(worker==p&&!stopping)Publish(e.Data);});
   };
   p.ErrorDataReceived+=(sender,e)=>{if(Launcher.Test&&e.Data!=null)Console.Error.WriteLine(e.Data);};
   p.Start();
   if(!AssignProcessToJobObject(job,p.Handle)){
    if(!p.HasExited)p.Kill();
    throw new InvalidOperationException();
   }
   p.BeginOutputReadLine();p.BeginErrorReadLine();
   if(online)Send("internet");
  }catch(Exception){
   Release();
   Error("No se pudo iniciar el servidor integrado. Comprueba los permisos y el espacio en disco.");
  }finally{Starting=false;}
 }
 void Send(string command){
  if(worker==null||stopping)return;
  try{worker.StandardInput.WriteLine(command);worker.StandardInput.Flush();}
  catch(IOException){Release();Error("Se perdió la conexión con el servidor integrado.");}
  catch(InvalidOperationException){Release();Error("El servidor se cerró.");}
 }
 async void Stop(){
  if(worker==null||stopping)return;
  var p=worker;
  Send("stop");
  if(worker!=p)return;
  stopping=true;Publish("host:{\"phase\":\"stopping\"}");
  await Task.Delay(4500);
  if(!disposed&&worker==p){Release();stopping=false;Publish("host:{\"phase\":\"off\"}");}
 }
 public void Command(string msg){
  switch(msg){
   case "host:status":notify(state);break;
   case "host:start":Start(false);break;
   case "host:internet":if(!Launcher.Test){if(worker==null)Start(true);else Send("internet");}break;
   case "host:local":Send("local");break;
   case "host:stop":Stop();break;
  }
 }
 public void Dispose(){
  disposed=true;
  if(worker!=null){
   try{worker.StandardInput.WriteLine("stop");worker.StandardInput.Close();worker.WaitForExit(1800);}catch(Exception){}
  }
  Release();
 }
}

