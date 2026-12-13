import assert from 'node:assert/strict';
import test from 'node:test';
import {createBrowserSpatialHaptics} from '../src/browser-spatial-haptics.mjs';

const bodies = new Set(['player','peer','crate']);
function haptic({id,bodyId='player',tick=1,amplitudeQ=400_000}={}) {
  return {kind:'haptic',id,bodyId,tick,amplitudeQ,zone:'foot.left',frequencyHz:90,durationMs:24};
}

test('only explicitly bound, visible RSR haptics reach a supported gamepad', async () => {
  let visible = true;
  let reads = 0;
  const calls = [];
  const gamepads = [
    {connected:true,vibrationActuator:{effects:['dual-rumble'],
      playEffect:(type,options)=>{calls.push({type,options});return Promise.resolve('complete');}}},
    {connected:true,vibrationActuator:{effects:['trigger-rumble'],playEffect:()=>assert.fail('wrong actuator')}},
  ];
  const runtime = createBrowserSpatialHaptics({readGamepads:()=>{reads++;return gamepads;},isVisible:()=>visible});
  runtime.dispatch(0, [haptic({id:'unbound',tick:0})]);
  assert.equal(reads, 0);
  runtime.setBindings([{bodyId:'player',gamepadIndex:0},{bodyId:'peer',gamepadIndex:0},{bodyId:'crate',gamepadIndex:1}], bodies);
  runtime.dispatch(1, [
    haptic({id:'quiet',amplitudeQ:120_000}),
    haptic({id:'tied-z',amplitudeQ:650_000}),
    haptic({id:'tied-a',bodyId:'peer',amplitudeQ:650_000}),
    haptic({id:'unsupported',bodyId:'crate'}),
    haptic({id:'old',tick:0}),
  ]);
  await Promise.resolve();
  assert.deepEqual(calls, [{type:'dual-rumble',options:{duration:24,strongMagnitude:.65,weakMagnitude:.65}}]);
  assert.deepEqual(runtime.snapshot().receipts.map(({eventId,status})=>[eventId,status]), [
    ['quiet','coalesced'], ['tied-z','coalesced'], ['tied-a','complete'], ['unsupported','device-unavailable'],
  ]);
  runtime.dispatch(1, [haptic({id:'duplicate'})]);
  visible = false;
  runtime.dispatch(2, [haptic({id:'hidden',tick:2})]);
  assert.equal(reads, 1);
  assert.throws(()=>runtime.setBindings([{bodyId:'missing',gamepadIndex:0}],bodies), /SPATIAL_HAPTIC_BODY_UNKNOWN/);
  assert.equal(runtime.snapshot().bindings.length, 3);
});

test('failed effects preserve a pending device until it can be stopped', async () => {
  let complete;
  let calls = 0;
  let resets = 0;
  const actuator = {
    playEffect() {
      if (++calls === 2) return Promise.reject(new Error('controller rejected effect'));
      return new Promise(resolve=>{complete=resolve;});
    },
    reset() { resets++; return Promise.resolve('complete'); },
  };
  const runtime = createBrowserSpatialHaptics({readGamepads:()=>[{vibrationActuator:actuator}]});
  runtime.setBindings([{bodyId:'player',gamepadIndex:0}],bodies);
  runtime.dispatch(1,[haptic({id:'original'})]);
  runtime.dispatch(2,[haptic({id:'failed',tick:2})]);
  await Promise.resolve();
  runtime.stopEffects();
  assert.equal(resets,1);
  complete('complete');
  await Promise.resolve();
  assert.deepEqual(runtime.snapshot().receipts.map(({status})=>status), ['stopped','provider-error']);
  runtime.reset();
  assert.deepEqual(runtime.snapshot().bindings, []);
  assert.deepEqual(runtime.snapshot().receipts, []);
});
