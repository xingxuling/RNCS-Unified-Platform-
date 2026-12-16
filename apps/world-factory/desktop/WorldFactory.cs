using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;

internal sealed class WorldFactory : Form {
    readonly string root=AppDomain.CurrentDomain.BaseDirectory;
    readonly string projectHome=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),"TaoWind","RNCS-Worlds");
    readonly JavaScriptSerializer json=new JavaScriptSerializer();
    readonly TextBox editor=new TextBox(), outcome=new TextBox(), address=new TextBox();
    readonly ComboBox templates=new ComboBox();
    readonly Button start=new Button(),stop=new Button(),create=new Button(),open=new Button();
    readonly CheckBox lan=new CheckBox();
    readonly Color ink=Color.FromArgb(232,239,235), muted=Color.FromArgb(172,193,186),bg=Color.FromArgb(21,31,32);
    Process host;string generated;string url;bool closing;
    static string Q(string s) {return "\""+s.Replace("\"","\\\"")+"\"";}
    string Node {get {return Path.Combine(root,"runtime","node.exe");}}
    ProcessStartInfo Info(string script,string args) {
        return new ProcessStartInfo(Node,Q(Path.Combine(root,"factory",script))+" "+args){
          WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,
          RedirectStandardError=true,RedirectStandardInput=true,StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8};
    }
    static bool IsSynthesis(string input) {
        var document=new JavaScriptSerializer().Deserialize<Dictionary<string,object>>(File.ReadAllText(input,Encoding.UTF8));
        return document!=null && document.ContainsKey("goal") && document.ContainsKey("world");
    }
    readonly Button repair=new Button();
    static ProcessStartInfo Generation(string directory,string input,string target,bool synthesize,bool adjust=false) {
        string script=synthesize?Path.Combine(directory,"synthesis","synthesize.cjs"):Path.Combine(directory,"factory","cli.cjs");
        return new ProcessStartInfo(Path.Combine(directory,"runtime","node.exe"),Q(script)+(synthesize?" ":adjust?" repair-order ":" generate ")+Q(input)+" "+Q(target)){
          WorkingDirectory=directory,UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,
          RedirectStandardError=true,StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8};
    }
    static int Run(ProcessStartInfo info,out string result) {
        using(Process p=Process.Start(info)){
          var std=p.StandardOutput.ReadToEndAsync();var err=p.StandardError.ReadToEndAsync();
          p.WaitForExit();result=p.ExitCode==0||String.IsNullOrWhiteSpace(err.Result)?std.Result:err.Result;return p.ExitCode;
        }
    }
    void OnUI(Action action){if(!IsDisposed && IsHandleCreated){try {BeginInvoke(action);}catch(InvalidOperationException){}}}
    void DrawLabel(TableLayoutPanel panel,string text,int row,bool heading) {
        panel.Controls.Add(new Label{Text=text,AutoSize=true,ForeColor=heading?ink:muted,
          Font=new Font("Microsoft YaHei UI",heading?15:9,heading?FontStyle.Bold:FontStyle.Regular),
          Margin=new Padding(0,heading?12:5,0,7)},0,row);
    }
    void SetupButton(Button b,string label,EventHandler click){
        b.Text=label;b.AutoSize=true;b.Height=35;b.FlatStyle=FlatStyle.Flat;b.ForeColor=ink;
        b.BackColor=Color.FromArgb(53,77,71);b.FlatAppearance.BorderSize=0;b.Padding=new Padding(9,4,9,4);
        b.Margin=new Padding(0,3,7,3);b.Click+=click;
    }
    WorldFactory() {
        Text="RNCS 世界工坊 0.13.0";MinimumSize=new Size(840,580);Size=new Size(1020,730);
        Font=new Font("Microsoft YaHei UI",10);BackColor=bg;ForeColor=ink;StartPosition=FormStartPosition.CenterScreen;
        var shell=new TableLayoutPanel{Dock=DockStyle.Fill,Padding=new Padding(23),ColumnCount=2,RowCount=1};
        shell.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,56));shell.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,44));Controls.Add(shell);
        var left=new TableLayoutPanel{Dock=DockStyle.Fill,ColumnCount=1,RowCount=5,Padding=new Padding(0,0,16,0)};
        left.RowStyles.Add(new RowStyle(SizeType.AutoSize));left.RowStyles.Add(new RowStyle(SizeType.AutoSize));left.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        left.RowStyles.Add(new RowStyle(SizeType.Percent,100));left.RowStyles.Add(new RowStyle(SizeType.AutoSize));shell.Controls.Add(left,0,0);
        DrawLabel(left,"RNCS 世界工坊",0,true);DrawLabel(left,"世界规格可以保存、修改，并再次生成。",1,false);
        templates.DropDownStyle=ComboBoxStyle.DropDownList;templates.Dock=DockStyle.Top;left.Controls.Add(templates,0,2);
        editor.Dock=DockStyle.Fill;editor.Multiline=true;editor.AcceptsReturn=true;editor.ScrollBars=ScrollBars.Both;editor.WordWrap=false;
        editor.BackColor=Color.FromArgb(14,23,24);editor.ForeColor=ink;editor.Font=new Font("Consolas",10);editor.BorderStyle=BorderStyle.FixedSingle;
        left.Controls.Add(editor,0,3);
        var actions=new FlowLayoutPanel{Dock=DockStyle.Fill,AutoSize=true};left.Controls.Add(actions,0,4);
        var load=new Button();SetupButton(load,"打开规格",LoadSpec);actions.Controls.Add(load);
        var save=new Button();SetupButton(save,"另存规格",SaveSpec);actions.Controls.Add(save);
        SetupButton(create,"生成独立世界",Generate);actions.Controls.Add(create);
        SetupButton(repair,"最小顺延并生成",Generate);actions.Controls.Add(repair);
        var right=new TableLayoutPanel{Dock=DockStyle.Fill,ColumnCount=1,RowCount=8,Padding=new Padding(14,0,0,0)};
        for(int i=0;i<7;i++)right.RowStyles.Add(new RowStyle(SizeType.AutoSize));right.RowStyles.Add(new RowStyle(SizeType.Percent,100));shell.Controls.Add(right,1,0);
        DrawLabel(right,"世界房间",0,true);DrawLabel(right,"生成后可开服，或带走整个输出文件夹。",1,false);
        lan.Text="允许同一局域网的设备加入";lan.AutoSize=true;lan.ForeColor=ink;lan.Margin=new Padding(0,12,0,10);right.Controls.Add(lan,0,2);
        var control=new FlowLayoutPanel{Dock=DockStyle.Fill,AutoSize=true};right.Controls.Add(control,0,3);
        SetupButton(start,"启动房间",StartRoom);SetupButton(stop,"保存并关闭",StopRoom);
        control.Controls.Add(start);control.Controls.Add(stop);start.Enabled=false;stop.Enabled=false;
        address.ReadOnly=true;address.Multiline=true;address.Dock=DockStyle.Top;address.Height=60;address.BackColor=bg;address.ForeColor=ink;right.Controls.Add(address,0,4);
        var links=new FlowLayoutPanel{Dock=DockStyle.Fill,AutoSize=true};right.Controls.Add(links,0,5);
        SetupButton(open,"进入世界",delegate {if(url!=null)Process.Start(new ProcessStartInfo(url){UseShellExecute=true});});open.Enabled=false;links.Controls.Add(open);
        var folder=new Button();SetupButton(folder,"打开输出目录",delegate{Directory.CreateDirectory(projectHome);Process.Start("explorer.exe",Q(generated??projectHome));});links.Controls.Add(folder);
        DrawLabel(right,"生成与运行记录",6,false);outcome.ReadOnly=true;outcome.Multiline=true;outcome.ScrollBars=ScrollBars.Vertical;outcome.Dock=DockStyle.Fill;outcome.BackColor=bg;outcome.ForeColor=muted;right.Controls.Add(outcome,0,7);
        var templateFiles=new Dictionary<string,string>();
        foreach(string file in Directory.GetFiles(Path.Combine(root,"examples"),"*.json"))templateFiles.Add(Path.GetFileName(file),file);
        string synthesisExample=Path.Combine(root,"synthesis","design-space.json");
        if(File.Exists(synthesisExample))templateFiles.Add("从资源目标合成新规则",synthesisExample);
        templates.SelectedIndexChanged+=delegate{try{if(templates.SelectedItem!=null)editor.Text=File.ReadAllText(templateFiles[(string)templates.SelectedItem],Encoding.UTF8).Replace("\r\n","\n").Replace("\n","\r\n");}catch(Exception ex){Log(ex.Message);}};
        foreach(string label in templateFiles.Keys)templates.Items.Add(label);
        if(templates.Items.Contains("00-auto.json"))templates.SelectedItem="00-auto.json";
        else if(templates.Items.Count>0)templates.SelectedIndex=0;
        FormClosing+=delegate(object sender,FormClosingEventArgs e){
          if(host!=null&&!host.HasExited&&!closing){e.Cancel=true;closing=true;StopRoom(this,EventArgs.Empty);}
        };
    }
    void Log(string s){outcome.AppendText(s.Trim()+Environment.NewLine+Environment.NewLine);}
    void LoadSpec(object sender,EventArgs e){
        using(var d=new OpenFileDialog{Filter="世界规格 (*.json)|*.json",CheckFileExists=true})if(d.ShowDialog()==DialogResult.OK)editor.Text=File.ReadAllText(d.FileName,Encoding.UTF8);
    }
    void SaveSpec(object sender,EventArgs e){
        try{
          json.DeserializeObject(editor.Text);
          using(var d=new SaveFileDialog{Filter="世界规格 (*.json)|*.json",FileName="world-goal.json"})
            if(d.ShowDialog()==DialogResult.OK)File.WriteAllText(d.FileName,editor.Text,new UTF8Encoding(false));
        }catch(Exception ex){Log(ex.Message);}
    }
    async void Generate(object sender,EventArgs e){
        if(host!=null&&!host.HasExited){Log("请先保存并关闭当前房间。");return;}
        bool adjust=sender==repair;string input=null;repair.Enabled=false;create.Enabled=false;start.Enabled=false;
        try{
          Directory.CreateDirectory(projectHome);input=Path.Combine(Path.GetTempPath(),"rncs-goals-"+Guid.NewGuid().ToString("N")+".json");
          File.WriteAllText(input,editor.Text,new UTF8Encoding(false));
          string target=Path.Combine(projectHome,DateTime.Now.ToString("yyyyMMdd-HHmmss")+"-"+Guid.NewGuid().ToString("N").Substring(0,6));
          bool synthesize=IsSynthesis(input);
          if(adjust&&synthesize)throw new Exception("请使用含有阶目标的世界规格。");
          string reply=null;Log(synthesize?"正在从库存与体验约束合成生产规则…":"正在求解世界规格并生成可独立开服的文件夹…");
          int exit=await System.Threading.Tasks.Task.Run(()=>Run(Generation(root,input,target,synthesize,adjust),out reply));
          if(exit!=0)throw new Exception(reply);generated=target;
          var result=json.Deserialize<Dictionary<string,object>>(reply);
          string recipes=adjust?"。各目标统一顺延 "+result["shift"]+" 轮，原规格保持不变。":"";
          if(synthesize){
            var certificate=(Dictionary<string,object>)result["certificate"];
            recipes="\r\n合成 "+certificate["links"]+" 条规则，"+certificate["runtimeSteps"]+" 步达到目标，材料成本 "+certificate["minimumRuntimeCost"]+"。";
            result=(Dictionary<string,object>)result["generated"];
          }
          string residual=Convert.ToDouble(result["goalResidual"],CultureInfo.InvariantCulture).ToString("0.######",CultureInfo.InvariantCulture);
          string transport=Convert.ToString(result["transportStatus"]);
          if(transport=="exact")transport="精确解";
          if(transport=="approximate")transport="近似解";
          Log("世界已生成 "+result["world"]+recipes+"\r\n输运反演为"+transport+"，协作目标误差 "+residual+"。\r\n输出目录 "+Path.GetFileName(target));
        }catch(Exception ex){Log(ex.Message);}finally{if(input!=null&&File.Exists(input))File.Delete(input);repair.Enabled=true;create.Enabled=true;start.Enabled=generated!=null;}
    }
    void StartRoom(object sender,EventArgs e){
        if(generated==null)return;
        try{
          var info=Info("serve.cjs",(lan.Checked?"--lan ":"")+"--port 0 --spec "+Q(Path.Combine(generated,"compiled","world.json"))+
            " --data "+Q(Path.Combine(generated,"saves"))+" --web "+Q(Path.Combine(generated,"web")));
          // The generated folder supplies its own host and all of its runtime assets.
          info.Arguments=Q(Path.Combine(generated,"factory","serve.cjs"))+" "+info.Arguments.Substring(Q(Path.Combine(root,"factory","serve.cjs")).Length+1);
          info.WorkingDirectory=generated;
          var next=new Process{StartInfo=info,EnableRaisingEvents=true};host=next;
          next.OutputDataReceived+=(o,line)=>{if(line.Data!=null)OnUI(delegate{try{
            var d=json.Deserialize<Dictionary<string,object>>(line.Data);url=(string)d["url"];address.Text=url;
            var a=d["addresses"] as System.Collections.ArrayList;if(a!=null)foreach(object v in a)address.AppendText("\r\n"+v);
            open.Enabled=true;Log("房间已启动。服务器就绪后由你选择进入。");
          }catch(Exception ex){Log(ex.Message);}});};
          next.ErrorDataReceived+=(o,line)=>{if(line.Data!=null)OnUI(()=>Log(line.Data));};
          next.Exited+=(o,evt)=>OnUI(delegate{next.Dispose();host=null;url=null;address.Clear();open.Enabled=false;stop.Enabled=false;create.Enabled=true;start.Enabled=true;lan.Enabled=true;Log("房间已关闭。");if(closing)Close();});
          next.Start();next.BeginOutputReadLine();next.BeginErrorReadLine();start.Enabled=false;create.Enabled=false;stop.Enabled=true;lan.Enabled=false;
        }catch(Exception ex){Log(ex.Message);host=null;}
    }
    void StopRoom(object sender,EventArgs e){if(host!=null&&!host.HasExited){stop.Enabled=false;host.StandardInput.WriteLine("stop");host.StandardInput.Flush();}}
    static void WriteCliResult(string text,bool error){
      using(var output=error?Console.OpenStandardError():Console.OpenStandardOutput()){
        byte[] data=new UTF8Encoding(false).GetBytes(text+Environment.NewLine);
        output.Write(data,0,data.Length);
      }
    }
    [STAThread] static int Main(string[] args){
      if(args.Length==3&&args[0]=="--generate"){
        string dir=AppDomain.CurrentDomain.BaseDirectory,reply;
        try {
          var input=Path.GetFullPath(args[1]);var target=Path.GetFullPath(args[2]);
          int code=Run(Generation(dir,input,target,IsSynthesis(input)),out reply);WriteCliResult(reply,code!=0);return code;
        } catch(Exception ex){WriteCliResult(ex.Message,true);return 1;}
      }
      if(args.Length!=0)return 2;
      try{Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);Application.Run(new WorldFactory());return 0;}
      catch(Exception ex){MessageBox.Show(ex.Message,"RNCS");return 1;}
    }
}
