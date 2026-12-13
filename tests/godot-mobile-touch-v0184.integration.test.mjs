import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'clients', 'godot-third-person');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v0.18.4 exposes native multitouch movement and camera controls', () => {
  const mobile = read('scripts/mobile_controls.gd');
  const player = read('scripts/player_controller.gd');
  assert.match(mobile, /signal move_changed/);
  assert.match(mobile, /signal camera_dragged/);
  assert.match(mobile, /_move_touch_id/);
  assert.match(mobile, /_camera_touch_id/);
  assert.match(player, /set_mobile_move_vector/);
  assert.match(player, /add_mobile_camera_delta/);
});

test('v0.18.4 has direct touch actions and five spell shortcuts', () => {
  const mobile = read('scripts/mobile_controls.gd');
  for (const action of ['attack', 'dodge', 'jump', 'lock', 'interact', 'voice']) {
    assert.ok(mobile.includes(`"${action}"`));
  }
  for (const spell of ['fire_lance', 'frost_aegis', 'thunder_chain', 'wind_step', 'healing_light']) {
    assert.ok(mobile.includes(spell));
  }
});

test('v0.18.4 keeps mobile input separate from desktop mouse capture', () => {
  const player = read('scripts/player_controller.gd');
  const hud = read('scripts/hud.gd');
  assert.match(player, /Input\.MOUSE_MODE_VISIBLE if _mobile_device/);
  assert.match(hud, /_mobile_device and mobile_controls != null/);
});

test('Godot 4.7 boots a clean project and reports a missing startup script immediately', t => {
  if (process.platform !== 'linux') return t.skip('This smoke test uses an isolated Linux data directory');
  const command = process.env.RNCS_GODOT_COMMAND ?? 'godot';
  const version = spawnSync(command, ['--version'], {encoding:'utf8', timeout:5000});
  const engine = version.stdout?.match(/^4\.(\d+)\./);
  if (version.status !== 0 || !engine || Number(engine[1]) < 7) return t.skip('Godot 4.7 or later is unavailable');
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'rncs-godot-cold-'));
  t.after(() => fs.rmSync(scratch, {recursive:true,force:true}));
  function boot(name, omitScript = false) {
    const project = path.join(scratch,name,'project');
    const data = path.join(scratch,name,'user-data');
    fs.mkdirSync(project,{recursive:true});
    fs.mkdirSync(data,{recursive:true});
    for (const entry of ['project.godot','scenes','scripts']) {
      fs.cpSync(path.join(root,entry),path.join(project,entry),{recursive:true});
    }
    if (omitScript) {
      const scene = path.join(project,'scenes','GameWorld.tscn');
      const contents = fs.readFileSync(scene,'utf8');
      fs.writeFileSync(scene,contents.replace(/^script = ExtResource\("1_main"\)\r?\n/m,''));
    }
    const booted = spawnSync(command, ['--headless','--path',project,'--max-fps','120','--quit-after','180'],
      {encoding:'utf8',timeout:20_000,env:{...process.env,XDG_DATA_HOME:data}});
    const output = (booted.stdout ?? '') + (booted.stderr ?? '');
    assert.equal(booted.status,0,output || booted.error?.message);
    const log = fs.readdirSync(data,{recursive:true}).find(file => path.basename(file) === 'startup_diagnostics.log');
    assert.ok(log,output);
    return {output,diagnostics:fs.readFileSync(path.join(data,log),'utf8')};
  }
  const healthy = boot('healthy');
  assert.doesNotMatch(healthy.output,/SCRIPT ERROR|^ERROR:/m);
  const report = JSON.parse(healthy.diagnostics.match(/GameWorld ready: (\{[^\n]+\})/)?.[1] ?? 'null');
  assert.ok(report?.ok,healthy.diagnostics);
  assert.deepEqual([report.enemies,report.npc_players,report.player],[14,16,true]);
  const invalid = boot('missing-startup-script',true);
  assert.match(invalid.diagnostics,/GameWorld.tscn 缺少启动信号：initialization_progress/);
  assert.doesNotMatch(invalid.diagnostics,/GameWorld ready:/);
});
