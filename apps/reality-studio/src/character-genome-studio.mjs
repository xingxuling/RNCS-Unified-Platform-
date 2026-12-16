import fs from 'node:fs';
import path from 'node:path';
import {clone,seededRandom} from '../../../packages/world/reality-asset-genesis-fabric/src/canonical.mjs';
import {applyAppearanceLoadout,applyStateOverlay,compareCharacterIdentitySignatures,createCharacterGenome,createCharacterIdentitySignature,createReferenceCharacterCatalog} from '../../../packages/world/character-genome-runtime/src/index.mjs';
import {buildCharacterGeometry,rebuildCharacterPhenotype,rollbackCharacterAsset,snapshotCharacterAsset} from '../../../packages/world/character-phenotype-compiler/src/index.mjs';
import {commitCharacterAsset,compileCharacterSourceToAssets} from '../../../packages/integration/rcl-character-genome-bridge/src/index.mjs';

const readJson=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const writeJson=(file,value)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,`${JSON.stringify(value,null,2)}\n`)};
const safe=value=>String(value).replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,80)||'character';
const dataUrl=(file,mime)=>fs.existsSync(file)?`data:${mime};base64,${fs.readFileSync(file).toString('base64')}`:null;

function rebuildGenome(genome,changePath,value){
  if(changePath.startsWith('appearance_loadout.'))return applyAppearanceLoadout(genome,{[changePath.slice('appearance_loadout.'.length)]:value});
  if(changePath.startsWith('state_overlays.'))return applyStateOverlay(genome,{[changePath.slice('state_overlays.'.length)]:value});
  const face=clone(genome.identity_genome.identity_parameters),body=clone(genome.morphology_genome.body_parameters);if(changePath.startsWith('face.'))face[changePath]=Number(value);else if(changePath.startsWith('body.'))body[changePath]=Number(value);
  const topology=changePath==='topology_family'?String(value):genome.topology_family;
  return createCharacterGenome({...clone(genome),name:genome.identity_genome.name,seed:genome.lineage.seed,character_id:genome.character_id,genome_id:genome.genome_id,topology_family:topology,identity_parameters:face,body_parameters:body,face_genome:{...genome.face_genome,parameters:face},body_genome:{...genome.body_genome,parameters:body},expression_profile:genome.expression_profile.profile_id,motion_profile:genome.motion_profile.profile_id,appearance_loadout:clone(genome.appearance_loadout),identity_genome:{...clone(genome.identity_genome),descriptors:clone(genome.identity_genome.descriptors)},voice_binding:clone(genome.voice_binding),state_overlays:clone(genome.state_overlays)});
}

export class CharacterGenomeSession{
  constructor({sessionId,source,outDir}){this.session_id=sessionId;this.source=source;this.out_dir=outDir;const built=compileCharacterSourceToAssets(source,{outDir});this.compiled=built.compiled;this.generated=built.generated;this.genome=built.compiled.genome;this.initial_genome=clone(this.genome);this.preview_geometry=this.generated.geometry_set.main.geometry;this.history=[];this.future=[];this.snapshots=new Map();this.locked=new Set();this.symmetry=true;this.random_index=0;this.last_impact=null;this.committed=null}
  family(){return readJson(path.join(this.out_dir,'family.json'))}
  previewAssets(){return{portrait:dataUrl(path.join(this.out_dir,'portrait-preview.png'),'image/png'),anime:dataUrl(path.join(this.out_dir,'anime-projection.png'),'image/png'),front:dataUrl(path.join(this.out_dir,'front-view.svg'),'image/svg+xml'),side:dataUrl(path.join(this.out_dir,'side-view.svg'),'image/svg+xml'),back:dataUrl(path.join(this.out_dir,'back-view.svg'),'image/svg+xml'),native_2d:dataUrl(path.join(this.out_dir,'native-2d','face.svg'),'image/svg+xml'),two_five_d:dataUrl(path.join(this.out_dir,'3d-assisted-2d','depth.png'),'image/png'),assisted:dataUrl(path.join(this.out_dir,'3d-assisted-2d','color.png'),'image/png')};}
  inspect(){const family=this.family(),quality=readJson(path.join(this.out_dir,'quality-report.json')),evidence=readJson(path.join(this.out_dir,'evidence.json')),continuity=readJson(path.join(this.out_dir,'continuity-report.json')),geometry=this.preview_geometry;return{session_id:this.session_id,character_id:this.genome.character_id,genome_id:this.genome.genome_id,genome_root:this.genome.genome_root,identity_root:this.genome.identity_root,identity_signature_root:family.identity_signature.signature_root,asset_root:family.asset_root,family_root:family.family_root,topology_family:this.genome.topology_family,appearance:clone(this.genome.appearance_loadout),state_overlays:clone(this.genome.state_overlays),palette:clone(this.genome.style_genome.palette),parameters:Object.fromEntries(this.genome.semantic_morph_graph.parameters.map(item=>[item.parameter_id,{value:item.normalized_value,min:item.safe_min,max:item.safe_max,scope:item.rebuild_scope,locked:this.locked.has(item.parameter_id)}])),counts:clone(family.counts),continuity:{status:continuity.status,score:continuity.status==='pass'?1:0,report_root:continuity.report_root},impact:this.last_impact,provider:family.provider_receipt,quality:{tier:family.quality_tier,valid:quality.valid,report_root:quality.report_root,gates:quality.gates},evidence:{status:evidence.status,ledger_root:evidence.ledger_root},lineage:{...clone(family.lineage),seed:this.genome.lineage.seed,parents:clone(this.genome.lineage.parents)},license:family.license,history:{undo:this.history.length,redo:this.future.length},symmetry:this.symmetry,locked:[...this.locked],committed:this.committed,preview_assets:this.previewAssets(),preview_mesh:{positions:geometry.positions,indices:geometry.indices,parts:geometry.parts,regions:geometry.regions,palette:clone(this.genome.style_genome.palette)}}}
  compileChange(next,changePath,{record=true}={}){if(record){this.history.push(clone(this.genome));this.future=[]}const result=rebuildCharacterPhenotype(this.genome,next,{outDir:this.out_dir,changePath});this.genome=next;this.generated=result;if(result.geometry_set?.main?.geometry)this.preview_geometry=result.geometry_set.main.geometry;this.last_impact={...result.impact,rebuild_receipt:result.rebuild_receipt};writeJson(path.join(this.out_dir,'studio-session.json'),{session_id:this.session_id,genome_root:this.genome.genome_root,identity_root:this.genome.identity_root,asset_root:result.family.asset_root,last_impact_root:result.impact.impact_root});return this.inspect()}
  patch(changePath,value){if(this.locked.has(changePath))throw Object.assign(new Error(`CHARACTER_PARAMETER_LOCKED:${changePath}`),{code:'CHARACTER_PARAMETER_LOCKED'});return this.compileChange(rebuildGenome(this.genome,changePath,value),changePath)}
  randomize(){const random=seededRandom(`${this.genome.lineage.seed}:studio-candidate:${this.random_index++}`),face=clone(this.genome.identity_genome.identity_parameters);for(const id of ['face.face_width','face.face_length','face.jaw_width','face.jaw_definition','face.eye_size','face.eye_spacing','face.nose_bridge','face.mouth_width'])if(!this.locked.has(id)){const definition=this.genome.semantic_morph_graph.parameters.find(item=>item.parameter_id===id);face[id]=Math.round((definition.safe_min+random()*(definition.safe_max-definition.safe_min))*1000)/1000}face['face.eye_spacing']=Math.max(face['face.eye_spacing'],Math.round(face['face.eye_size']*.6*1000)/1000);face['face.mouth_width']=Math.min(face['face.mouth_width'],Math.round((face['face.jaw_width']+.2)*1000)/1000);face['face.chin_projection']=Math.min(face['face.chin_projection'],Math.round((face['face.jaw_definition']+.2)*1000)/1000);const next=createCharacterGenome({...clone(this.genome),name:this.genome.identity_genome.name,seed:this.genome.lineage.seed,character_id:this.genome.character_id,genome_id:this.genome.genome_id,identity_parameters:face,body_parameters:clone(this.genome.morphology_genome.body_parameters),appearance_loadout:clone(this.genome.appearance_loadout)});return this.compileChange(next,'face.random-candidate')}
  setLock(parameter,locked=true){if(locked)this.locked.add(parameter);else this.locked.delete(parameter);return this.inspect()}
  setSymmetry(value){this.symmetry=Boolean(value);return this.inspect()}
  undo(){if(!this.history.length)throw Object.assign(new Error('CHARACTER_UNDO_EMPTY'),{code:'CHARACTER_UNDO_EMPTY'});const target=this.history.pop();this.future.push(clone(this.genome));return this.compileChange(target,'full-character',{record:false})}
  redo(){if(!this.future.length)throw Object.assign(new Error('CHARACTER_REDO_EMPTY'),{code:'CHARACTER_REDO_EMPTY'});const target=this.future.pop();this.history.push(clone(this.genome));return this.compileChange(target,'full-character',{record:false})}
  snapshot(id='snapshot'){const receipt=snapshotCharacterAsset(this.out_dir,id);this.snapshots.set(receipt.snapshot_id,createCharacterIdentitySignature(this.genome));return{...receipt,genome_root:this.genome.genome_root,identity_root:this.genome.identity_root}}
  compare(snapshotId){const before=this.snapshots.get(snapshotId)??createCharacterIdentitySignature(readJson(path.join(this.out_dir,'snapshots',safe(snapshotId),'genome.json'))),after=createCharacterIdentitySignature(this.genome);return compareCharacterIdentitySignatures(before,after,{reason:`studio-compare:${snapshotId}`})}
  rollback(snapshotId){const receipt=rollbackCharacterAsset(this.out_dir,snapshotId),restored=readJson(path.join(this.out_dir,'genome.json'));this.history.push(clone(this.genome));this.genome=restored;this.preview_geometry=buildCharacterGeometry(restored,{lod:0}).geometry;this.future=[];this.last_impact={scope:'rollback',receipt};return this.inspect()}
  abort(){return this.compileChange(clone(this.initial_genome),'full-character')}
  commit({libraryDir,approved=false}={}){this.committed=commitCharacterAsset({workspaceDir:this.out_dir,libraryDir,approved});return{...this.committed,session_id:this.session_id}}
  exportArtifacts(){const family=this.family();return{session_id:this.session_id,out_dir:this.out_dir,character_id:family.character_id,asset_root:family.asset_root,family_root:family.family_root,files:family.manifest.files.map(item=>({path:path.join(this.out_dir,item.path),role:item.role,root:item.root}))}}
  restore(data,face){
    const info=this.inspect(),values={...data?.params,...face}
    let next=this.genome
    if(data?.topology&&data.topology!==info.topology_family)next=rebuildGenome(next,'topology_family',data.topology)
    for(const [k,v] of Object.entries(values)){
      const p=info.parameters[k]
      if(!p||!Number.isFinite(v)||!(/^(face|body)\./.test(k)))continue
      if(p.value!==v)next=rebuildGenome(next,k,Math.min(p.max,Math.max(p.min,v)))
    }
    for(const [group,src,base] of [['appearance_loadout',data?.appearance,info.appearance],['state_overlays',data?.overlays,info.state_overlays]]){
      for(const [k,v] of Object.entries(src||{}))if(Object.hasOwn(base,k)&&JSON.stringify(base[k])!==JSON.stringify(v))next=rebuildGenome(next,group+'.'+k,v)
    }
    if(next!==this.genome)this.compileChange(next,'face.face_width',{record:false})
  }
  animeBinding(){return{family:this.family(),visualProfile:readJson(path.join(this.out_dir,'vsr-character-profile.json')),bodyProfile:readJson(path.join(this.out_dir,'rsr-character-body-profile.json'))}}
}

export class CharacterGenomeSessionRegistry{
  constructor({dataDir,sampleSource}){this.dataDir=dataDir;this.sampleSource=sampleSource;this.sessions=new Map()}
  create(source=this.sampleSource){const token=safe(`character-${Date.now()}-${this.sessions.size}`),outDir=path.join(this.dataDir,'character-genome',token),session=new CharacterGenomeSession({sessionId:token,source,outDir});this.sessions.set(token,session);return session}
  get(id){const session=this.sessions.get(String(id));if(!session)throw Object.assign(new Error(`CHARACTER_SESSION_NOT_FOUND:${id}`),{code:'CHARACTER_SESSION_NOT_FOUND'});return session}
  catalog(){return createReferenceCharacterCatalog()}
}
