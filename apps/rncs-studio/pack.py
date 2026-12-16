"""Stage the portable Windows preview from the locked monorepo after npm run build:world."""
from pathlib import Path
import json,shutil,os,subprocess,sys,hashlib,zipfile
root=Path(__file__).resolve().parents[2]
name='RNCS-Studio-0.1.0-alpha.1-Windows-x64'
out=Path(sys.argv[1]).resolve()
app=out/name
studio=root/'apps/rncs-studio'
def copy(src,dst):
    if src.is_file():
        dst.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(src,dst)
    elif src.is_dir():
        shutil.copytree(src,dst,ignore=shutil.ignore_patterns('.git','node_modules','__pycache__','*.pdb','*.apk','*.exe','*.log','outputs','test-results','test','tests','benchmarks','docs'))
def pack():
    app.mkdir(parents=True,exist_ok=False)
    workspaces={}
    for src in [*root.glob('packages/*/*/package.json'),root/'apps/reality-studio/package.json']:
        p=json.loads(src.read_bytes())
        if not p['name'].startswith('@taowind/'):continue
        pkg=src.parent.relative_to(root)
        workspaces[p['name'].split('/')[1]]=pkg.as_posix()
        for f in src.parent.iterdir():
            if f.is_file() and f.suffix.lower() in ('.mjs','.js','.json','.cjs','.txt','.md','') or f.name in ('src','dist','web','schemas','examples','assets','data','resources','runtime','lib','contracts','providers','definitions','packages','native','policies','templates'):
                copy(f,app/pkg/f.name)
    (app/'workspaces.json').write_text(json.dumps(workspaces))
    for key in ('apps/rncs-studio','apps/world-factory','examples/studio-authored-network-world-v03','LICENSE','README.md','package.json'):
        copy(root/key,app/key)
    copy(studio/'portable.mjs',app/'portable.mjs')
    copy(studio/'README.md',app/'START-HERE.md')
    copy(Path(shutil.which('node')),app/'runtime/node.exe')
    copy(root/'apps/world-factory/vendor/Node-LICENSE.txt',app/'runtime/Node-LICENSE.txt')
    compiler=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    subprocess.run([compiler,'/nologo','/target:winexe','/platform:x64','/codepage:65001','/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/out:'+str(app/'RNCS-Studio.exe'),studio/'Launcher.cs'],check=True)
    # Zip before probing, never distribute junctions, user saves or test outputs.
    archive=out/(name+'.zip')
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        for p in sorted(app.rglob('*')):
            if p.is_file():z.write(p,p.relative_to(out).as_posix())
    with zipfile.ZipFile(archive) as z:
        assert not z.testzip()
        z.extractall(out/'verify')
    (out/'SHA256SUMS.txt').write_text(hashlib.sha256(archive.read_bytes()).hexdigest()+'  '+archive.name+'\n')
    print(archive,archive.stat().st_size,flush=True)
    check=out/'verify'/name
    subprocess.run([check/'runtime/node.exe','portable.mjs','--probe'],cwd=check,check=True,timeout=60)
    subprocess.run([check/'RNCS-Studio.exe','--probe'],cwd=check,check=True,timeout=60)
if __name__=='__main__':pack()
