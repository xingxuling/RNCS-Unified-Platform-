const esbuild=require('esbuild')
esbuild.buildSync({entryPoints:['apps/world-factory/characters/src/avatar.js'],globalName:'kit',bundle:true,outfile:'tmp/atelier-rig.js',nodePaths:[process.env.NODE_PATH]})
