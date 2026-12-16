// Validate an editor export using only the modules in its generated world.
import {compileTo} from '../../world-factory/factory/cli.cjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import path from 'node:path'
const dir=path.resolve(process.argv[2])
const source=JSON.parse(readFileSync(path.join(dir,'edited.rncs.json')))
const parent=path.join(dir,'esm-parent')
mkdirSync(parent)
writeFileSync(path.join(parent,'package.json'),JSON.stringify({type:'module'}))
const cwd=path.join(parent,'preview')
const {world}=compileTo(source,cwd,{includeRuntime:false})
const call=cmd=>JSON.parse(execFileSync(process.execPath,['factory/cli.cjs',cmd,'compiled/world.json'],{cwd}))
const check=call('verify'),stream=call('verify-stream')
assert.ok(check.valid&&check.id===world&&stream.world===world&&stream.verifiedPages>0)
const actual=JSON.parse(readFileSync(path.join(cwd,'compiled/world.json')))
assert.deepEqual(actual.studio,source.studio)
assert.equal(actual.studio.objects[64].speed,.33)
writeFileSync(path.join(dir,'roundtrip.json'),JSON.stringify({check,stream,count:actual.studio.objects.length,speed:actual.studio.objects[64].speed},null,2))
console.log('Roundtrip verified',world,stream.verifiedPages)
