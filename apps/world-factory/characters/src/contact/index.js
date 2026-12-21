// Explicit RNCS posed-mesh contact adapter. No default renderer is replaced.
import {bodyColliders} from './cloth-contact.js';
import {project} from './project.js';
const floats=a=>a instanceof Float32Array||a instanceof Float64Array;
function points(a,name){
  if(!floats(a)||a.length%3||!a.every(Number.isFinite))throw new TypeError(name+' must contain finite xyz triples');
}
// Input body positions and garment coordinates MUST be expressed in the same
// posed frame in metres. A closed outward-wound mesh is required for inside tests.
// Prepare once per pose, then project one or more independent garments.
export function preparePosedContact(body,frame){
  if(!body||typeof body!=='object'||!frame||typeof frame!=='object')throw new TypeError('body and frame required');
  const positions=frame.refinement?.positions??frame.positions,triangles=frame.refinement?.triangles??body.triangles;
  points(positions,'body');
  if(!triangles||!triangles.length||triangles.length%3||!Array.from(triangles).every(i=>Number.isInteger(i)&&i>=0&&i<positions.length/3))throw new RangeError('invalid body triangles');
  const tree=bodyColliders(body,frame)[0]?.tree;
  if(!tree)throw new RangeError('missing contact surface');
  return {project(garment,contacts=null,clearance=.002){
    points(garment,'garment');
    if(garment.buffer===positions.buffer)throw new TypeError('garment must not alias body geometry');
    if(contacts!==null&&(!floats(contacts)||contacts.length!==garment.length||contacts.buffer===positions.buffer||contacts.buffer===garment.buffer))throw new TypeError('invalid or aliased contact buffer');
    if(!Number.isFinite(clearance)||clearance<0||clearance>.032)throw new RangeError('clearance outside contact budget');
    project(tree,garment,contacts,clearance);
    return garment;
  }};
}
