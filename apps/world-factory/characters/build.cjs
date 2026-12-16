const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const bundle=entry=>esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['src/'+entry+'.js'],bundle:true,write:false,minify:true,charset:'utf8',target:'chrome101',legalComments:'inline',loader:{'.txt':'text'},nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)}).outputFiles[0].text
const html=read('src/shell.html').replace('__BUNDLE__',()=>bundle('editor'))+'\n<!--\n'+read('LICENSES/three.txt')+'\n-->'
const m=require('../factory/compiler.cjs').compile(require('../examples/00-auto.json'))
const roster=require('../factory/character-roots.cjs').roster(m)
fs.writeFileSync('../web/characters.html',html.replace('__ROSTER__',()=>JSON.stringify(roster)))
fs.writeFileSync('../web/characters.js',bundle('adapter'))
fs.writeFileSync('../web/characters-license.txt',read('LICENSES/three.txt'))
