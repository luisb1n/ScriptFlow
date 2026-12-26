using System;
using System.Windows.Forms;
using System.IO;
using System.Reflection;
using System.Drawing;
using System.Threading;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly: AssemblyTitle("ScriptFlow")]
[assembly: AssemblyVersion("4.0.0.0")]
class Launcher {
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  public static string Root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ScriptFlow");
  public static string Runtime;
  public static bool Test=false;
  public static string Read(string name){
    using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
    using(var r=new StreamReader(s))return r.ReadToEnd();
  }
  static void Extract(string name){
    using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
    using(var f=File.Create(Path.Combine(Runtime,name)))s.CopyTo(f);
  }
  [STAThread] static void Main(string[] args){
    Test=args.Length==1 && args[0]=="--self-test";
    if(Test) Root=Path.Combine(Path.GetTempPath(),"SFTest-"+Guid.NewGuid());
    bool first;
    using(var instance=new Mutex(true,Test?Guid.NewGuid().ToString():@"Local\ScriptFlowDesktop",out first)){
      if(!first){MessageBox.Show("ScriptFlow ya está abierto.");return;}
      try{
        SetProcessDPIAware();
        Runtime=Path.Combine(Root,"Runtime-4");
        Directory.CreateDirectory(Runtime);
        foreach(string name in new[]{"WebView2Loader.dll","Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll","LICENSE.txt","NOTICE.txt"})Extract(name);
        AppDomain.CurrentDomain.AssemblyResolve+=(o,a)=>{
          var n=new AssemblyName(a.Name).Name;
          if(n!="Microsoft.Web.WebView2.Core"&&n!="Microsoft.Web.WebView2.WinForms")return null;
          return Assembly.LoadFrom(Path.Combine(Runtime,n+".dll"));
        };
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Run();
      }catch(Exception ex){Error(ex);}
    }
  }
  [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
  static void Run(){Application.Run(new Studio());}
  public static void Error(Exception e){
    if(Test){Console.Error.WriteLine(e);Environment.Exit(1);}
    MessageBox.Show(e.Message,"ScriptFlow · Error",MessageBoxButtons.OK,MessageBoxIcon.Error);
  }
}
class Studio:Form{
  WebView2 web;
  string origin="https://studio.scriptflow.invalid/";
  string file=Path.Combine(Launcher.Root,"Proyectos","espacio.json");
  public Studio(){
    Text="ScriptFlow   ·   Estudio de guiones";
    Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
    BackColor=Color.FromArgb(24,26,34); MinimumSize=new Size(1000,650);
    Width=1420;Height=900;StartPosition=FormStartPosition.CenterScreen;
    if(Launcher.Test){Opacity=0;ShowInTaskbar=false;}
    else WindowState=FormWindowState.Maximized;
    CoreWebView2Environment.SetLoaderDllFolderPath(Launcher.Runtime);
    web=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};
    Controls.Add(web);
    Shown+=async (o,e)=>{
     try{
      var dir=Path.Combine(Launcher.Root,"App");
      Directory.CreateDirectory(dir);
      File.WriteAllText(Path.Combine(dir,"index.html"),Launcher.Read("app"));
      Directory.CreateDirectory(Path.GetDirectoryName(file));
      var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Launcher.Root,"Perfil"));
      await web.EnsureCoreWebView2Async(env);
      var core=web.CoreWebView2;
      core.SetVirtualHostNameToFolderMapping("studio.scriptflow.invalid",dir,CoreWebView2HostResourceAccessKind.Deny);
      core.Settings.AreDevToolsEnabled=false;
      core.Settings.IsStatusBarEnabled=false;
      core.Settings.AreBrowserAcceleratorKeysEnabled=false;
      core.NavigationStarting+=(s,ev)=>{if(ev.Uri!=origin+"index.html")ev.Cancel=true;};
      core.NewWindowRequested+=(s,ev)=>{
        ev.Handled=true;Uri u;
        if(Uri.TryCreate(ev.Uri,UriKind.Absolute,out u)&&(u.Scheme=="https"||u.Scheme=="http")&&
          MessageBox.Show("¿Abrir en el navegador?\n"+u.AbsoluteUri,"Referencia",MessageBoxButtons.YesNo)==DialogResult.Yes)
          System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(u.AbsoluteUri){UseShellExecute=true});
      };
      core.DownloadStarting+=(s,ev)=>{
        var deferral=ev.GetDeferral();
        BeginInvoke(new Action(()=>{
         try{
          if(Launcher.Test){ev.ResultFilePath=Path.Combine(Launcher.Root,"sample.scriptflow");ev.Handled=true;return;}
          using(var box=new SaveFileDialog{FileName=Path.GetFileName(ev.ResultFilePath),OverwritePrompt=true,Filter="Todos los archivos|*.*"}){
            if(box.ShowDialog(this)!=DialogResult.OK){ev.Cancel=true;return;}
            ev.ResultFilePath=box.FileName;ev.Handled=true;
          }
         }finally{deferral.Complete();}
        }));
      };
      core.WebMessageReceived+=(s,ev)=>{
        if(ev.Source!=origin+"index.html")return;
        try{
          string msg=ev.TryGetWebMessageAsString();
          if(msg.StartsWith("save:")){
            string data=msg.Substring(5);
            if(data.Length<20||data[0]!='[')return;
            File.WriteAllText(file+".tmp",data);
            if(File.Exists(file)){
             string prev=file+".anterior";
             File.Replace(file+".tmp",file,prev);
             var bak=Path.Combine(Path.GetDirectoryName(file),"respaldo-"+((int)DateTime.Now.DayOfWeek)+".json");
             if(!File.Exists(bak)||File.GetLastWriteTime(bak).Date!=DateTime.Today)File.Copy(prev,bak,true);
            }else File.Move(file+".tmp",file);
            core.PostWebMessageAsString("ok");
          }else if(msg=="folder")System.Diagnostics.Process.Start("explorer.exe",Path.GetDirectoryName(file));
          else if(msg=="print")BeginInvoke(new Action(()=>core.ShowPrintUI(CoreWebView2PrintDialogKind.Browser)));
          else if(msg=="ready"){
           if(File.Exists(file))core.PostWebMessageAsString("disk:"+File.ReadAllText(file));
           else core.PostWebMessageAsString("disk:");
          }
        }catch(Exception){core.PostWebMessageAsString("error");}
      };
      core.Navigate(origin+"index.html");
      if(Launcher.Test){
       for(int i=0;i<40;i++){
        await System.Threading.Tasks.Task.Delay(500);
        string ok=await core.ExecuteScriptAsync("!!document.querySelector('.script .paper .tiptap')");
        if(ok=="true"&&File.Exists(file)){
         var res=await core.ExecuteScriptAsync("document.querySelector('[title=\"Atajos de teclado\"]').click(); !!document.querySelector('.script')");
         await System.Threading.Tasks.Task.Delay(400);
         if(await core.ExecuteScriptAsync("document.body.innerText.includes('Ctrl')")!="true")throw new Exception("Atajos");
         await core.ExecuteScriptAsync("document.querySelector('.paneHead button').click()");
         await System.Threading.Tasks.Task.Delay(300);
         await core.ExecuteScriptAsync("document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'s',ctrlKey:true}))");
         await core.ExecuteScriptAsync("document.querySelector('header .primary').click()");
         var export=Path.Combine(Launcher.Root,"sample.scriptflow");
         for(int j=0;j<20;j++){
          await System.Threading.Tasks.Task.Delay(400);
          if(File.Exists(export)&&File.Exists(file+".anterior")&&new FileInfo(export).Length>400){
           if(await core.PrintToPdfAsync(Path.Combine(Launcher.Root,"sample.pdf")))Environment.Exit(0);
          }
         }
         throw new Exception("Error de persistencia");
        }
       }
       throw new Exception("No se pudo verificar la app.");
      }
     }catch(Exception ex){Launcher.Error(ex);Close();}
    };
  }
}
