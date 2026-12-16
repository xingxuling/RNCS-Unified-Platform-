using System;
using System.IO;
using System.Drawing;
using System.Diagnostics;
using System.Windows.Forms;
using System.Threading;

internal static class Launch {
  [STAThread] static int Main(string[] args) {
    string dir=AppDomain.CurrentDomain.BaseDirectory;
    bool test=args.Length==1 && args[0]=="--probe";
    var info=new ProcessStartInfo(Path.Combine(dir,"runtime","node.exe"),test?"portable.mjs --probe":"portable.mjs --tray"){
      WorkingDirectory=dir,UseShellExecute=false,CreateNoWindow=true,
      RedirectStandardInput=true,RedirectStandardOutput=true,RedirectStandardError=true
    };
    try {
      using(var p=Process.Start(info)) {
        string error="";
        p.ErrorDataReceived+=(s,e)=>{if(e.Data!=null)error+=e.Data+"\n";};
        p.BeginErrorReadLine();
        string url=p.StandardOutput.ReadLine();
        if(test) {p.WaitForExit();return p.ExitCode;}
        if(url==null || !url.StartsWith("http://127.0.0.1:"))throw new Exception(error);
        using(var tray=new NotifyIcon())using(var timer=new System.Windows.Forms.Timer()) {
          var menu=new ContextMenuStrip();
          EventHandler open=(s,e)=>Process.Start(url);
          menu.Items.Add("打开 RNCS Studio",null,open);
          menu.Items.Add("工程与构建目录",null,(s,e)=>Process.Start(Path.Combine(dir,"RNCS-Projects")));
          menu.Items.Add("退出",null,(s,e)=>{if(!p.HasExited)p.StandardInput.WriteLine("stop");});
          tray.ContextMenuStrip=menu;tray.Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
          tray.Text="RNCS Studio";tray.DoubleClick+=open;tray.Visible=true;
          timer.Interval=600;timer.Tick+=(s,e)=>{if(p.HasExited)Application.ExitThread();};timer.Start();
          open(null,null);Application.Run();tray.Visible=false;
        }
        if(p.ExitCode!=0)throw new Exception(error);
      }
      return 0;
    }catch(Exception e){if(!test)MessageBox.Show(e.Message,"RNCS Studio");return 1;}
  }
}
