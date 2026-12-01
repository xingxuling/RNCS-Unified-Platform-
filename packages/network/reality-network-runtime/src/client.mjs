import {spatial} from '@taowind/reality-simulation-runtime';
import {clone, FORMATS, frameObjectProjection, hash, makeCorrectionReceipt, NETWORK_PROTOCOL} from './protocol.mjs';
import {applyAuthoritativeStateDelta, projectAuthoritativeBodies} from '@taowind/reality-simulation-runtime/network-reconciliation';
import {verifySpatialEmbodimentSnapshot} from '@taowind/reality-simulation-runtime/spatial-embodiment';
import {SnapshotInterpolator} from './interpolation.mjs';

const invalidRsrDeltas = new Set(['RSR_BASE_SNAPSHOT_INTEGRITY_MISMATCH', 'RSR_DELTA_INTEGRITY_MISMATCH', 'RSR_DELTA_TARGET_ROOT_MISMATCH']);

function authorityOrder(packet, current, sessionId) {
  if (!packet || packet.sessionId !== sessionId || !Number.isSafeInteger(packet.tick) || packet.tick < 0
    || typeof packet.worldId !== 'string' || !packet.worldId || typeof packet.stateRoot !== 'string' || !packet.stateRoot) return null;
  if (!current) return 1;
  if (packet.worldId !== current.worldId || (packet.tick === current.tick && packet.stateRoot !== current.stateRoot)) return null;
  return Math.sign(packet.tick - current.tick);
}

function snapshotMatchesPacket(packet, snapshot) {
  return snapshot?.tick === packet.tick && snapshot.worldId === packet.worldId && snapshot.stateRoot === packet.stateRoot;
}

function verifyPacketSnapshot(packet, snapshot) {
  if (!snapshotMatchesPacket(packet, snapshot)) return false;
  try {
    return verifySpatialEmbodimentSnapshot(snapshot);
  } catch {
    return false;
  }
}

export class ClientPredictionRuntime {
  static async create({player,delegation,initialSnapshot}) {
    const {SpatialEmbodimentWorld}=await spatial();
    const instance=new ClientPredictionRuntime({player,delegation,World:SpatialEmbodimentWorld});
    instance.applyFullSnapshot(initialSnapshot);
    return instance;
  }
  constructor({player,delegation,World}) {
    this.player=clone(player);this.delegation=clone(delegation);this.World=World;
    this._world=null;this.cachedSnapshot=null;this.nextSequence=1;this.unacknowledged=[];
    this.predictionSnapshots=[];this.lastConfirmed=null;this.predictionRootHistory=[];this.corrections=[];
    this.rollbackCount=0;this.replayCount=0;this.lastRejection=null;this.deltaBaseMismatchCount=0;this.lastDeltaMismatch=null;this.interpolator=new SnapshotInterpolator();this.connected=true;
  }
  get world(){if(!this._world){const snapshot=this.cachedSnapshot??this.lastConfirmed?.rsrSnapshot;if(!snapshot)throw new Error('CLIENT_SNAPSHOT_MISSING');this._world=this.World.fromSnapshot(snapshot);}return this._world;}
  set world(value){this._world=value;}
  currentSnapshot(){return this._world?this._world.snapshot():clone(this.cachedSnapshot??this.lastConfirmed?.rsrSnapshot);}
  #rememberConfirmed(packet) {
    const {rsrSnapshot: snapshot} = packet;
    const advances = this.lastConfirmed?.tick !== snapshot.tick;
    const objects = advances ? projectAuthoritativeBodies(snapshot.bodies).map(frameObjectProjection) : this.lastConfirmed.objects;
    this.lastConfirmed = clone({...packet, stepHz: snapshot.stepHz, objects, worldEvents: snapshot.events});
    if (advances) this.interpolator.push({tick: snapshot.tick, stepHz: snapshot.stepHz, fullSnapshot: true, objects});
  }

  applyFullSnapshot(packet){
    const order=authorityOrder(packet,this.lastConfirmed,this.player.sessionId);
    if(order===null||!verifyPacketSnapshot(packet,packet.rsrSnapshot))throw new Error('CLIENT_AUTHORITY_SNAPSHOT_MISMATCH');
    if(order<0)return clone(this.lastConfirmed.rsrSnapshot);
    this.#rememberConfirmed(packet);this.cachedSnapshot=clone(packet.rsrSnapshot);this._world=null;
    this.predictionSnapshots=[clone(packet.rsrSnapshot)];this.predictionRootHistory=[{tick:packet.tick,root:packet.stateRoot}];
    return clone(packet.rsrSnapshot);
  }
  commandToRsr(command,tick,sequence){
    if(command.type==='move')return {id:`client:${this.player.playerId}:${sequence}`,tick,type:'move-character',characterId:this.player.characterId,direction:{x:Math.round(command.x??0),y:0,z:Math.round(command.z??0)},speedQ:Math.round(command.speedQ??1000000)};
    if(command.type==='jump')return {id:`client:${this.player.playerId}:${sequence}`,tick,type:'jump-character',characterId:this.player.characterId};
    if(command.type==='impulse')return {id:`client:${this.player.playerId}:${sequence}`,tick,type:'apply-impulse',bodyId:this.player.bodyId,impulse:{x:Math.round(command.x??0),y:Math.round(command.y??0),z:Math.round(command.z??0)}};
    throw new Error('ACTION_NOT_ALLOWED');
  }
  createInput(command,{targetServerTick=this.currentSnapshot().tick+1}={}){
    const world=this.world,sequence=this.nextSequence++,clientTick=world.tick,clientPredictionRoot=world.snapshot().stateRoot;
    const input={format:FORMATS.input,protocol:NETWORK_PROTOCOL,subjectId:this.player.subjectId,playerId:this.player.playerId,sessionId:this.player.sessionId,inputSequence:sequence,clientTick,targetServerTick,command:clone(command),authorizationRoot:this.delegation.delegation_root,clientPredictionRoot};
    const result=world.step([this.commandToRsr(command,world.tick+1,sequence)]).snapshot;
    this.cachedSnapshot=null;this.unacknowledged.push({input:clone(input),lastSentTransportTick:-1});
    this.predictionSnapshots.push(clone(result));this.predictionRootHistory.push({tick:result.tick,root:result.stateRoot});return input;
  }
  markSent(sequence,transportTick){const item=this.unacknowledged.find(x=>x.input.inputSequence===sequence);if(item)item.lastSentTransportTick=transportTick;}
  dueForResend(transportTick,interval=3){return this.unacknowledged.filter(x=>x.lastSentTransportTick<0||transportTick-x.lastSentTransportTick>=interval).map(x=>clone(x.input));}
  receiveRejection(receipt){this.lastRejection=clone(receipt);this.unacknowledged=this.unacknowledged.filter(x=>x.input.inputSequence!==receipt.inputSequence);}
  receiveDelta(packet){
    if(authorityOrder(packet,this.lastConfirmed,this.player.sessionId)!==1||!this.lastConfirmed?.rsrSnapshot)return null;
    let snapshot;
    let verifiedDelta = false;
    if(packet.fullSnapshot&&packet.rsrSnapshot)snapshot=clone(packet.rsrSnapshot);
    else if(packet.rsrDelta){
      try {
        snapshot = applyAuthoritativeStateDelta(this.lastConfirmed.rsrSnapshot, packet.rsrDelta);
        verifiedDelta = true;
      } catch (error) {
        if (error.message === 'RSR_DELTA_BASE_MISMATCH') {
          this.deltaBaseMismatchCount++;
          this.lastDeltaMismatch = {expectedRoot: this.lastConfirmed.rsrSnapshot.stateRoot, deltaBaseRoot: packet.rsrDelta.baseStateRoot, tick: packet.tick};
          return null;
        }
        if (invalidRsrDeltas.has(error.message)) return null;
        throw error;
      }
    }
    else {
      snapshot=clone(this.lastConfirmed.rsrSnapshot);const changed=new Map((packet.changedBodies??[]).map(body=>[body.id,body]));
      const removed=new Set(packet.removedBodyIds??[]);snapshot.tick=packet.tick;snapshot.bodies=snapshot.bodies.filter(body=>!removed.has(body.id)).map(body=>changed.has(body.id)?clone(changed.get(body.id)):body);
      for(const body of packet.changedBodies??[])if(!snapshot.bodies.some(existing=>existing.id===body.id))snapshot.bodies.push(clone(body));
      snapshot.bodies.sort((a,b)=>a.id.localeCompare(b.id));snapshot.characters=clone(packet.characters??snapshot.characters);snapshot.joints=clone(packet.joints??snapshot.joints);snapshot.listeners=clone(packet.listeners??snapshot.listeners);snapshot.contacts=clone(packet.contacts??[]);snapshot.events=clone(packet.worldEvents??[]);snapshot.diagnostics=clone(packet.diagnostics??snapshot.diagnostics);
      if(packet.roots)Object.assign(snapshot,clone(packet.roots));snapshot.stateRoot=packet.stateRoot;
    }
    if (!(verifiedDelta ? snapshotMatchesPacket(packet, snapshot) : verifyPacketSnapshot(packet, snapshot))) return null;
    const full={format:FORMATS.snapshot,protocol:NETWORK_PROTOCOL,sessionId:this.player.sessionId,reason:'delta-reconstruction',tick:packet.tick,worldId:snapshot.worldId,stepHz:snapshot.stepHz,worldEvents:snapshot.events,stateRoot:packet.stateRoot,previousRoot:packet.previousRoot,serverReceiptRoot:packet.serverReceiptRoot,rsrAuthorityProtocol:packet.rsrAuthorityProtocol,rsrFrame:packet.rsrFrame,rsrSnapshot:snapshot};
    this.#rememberConfirmed(full);
    if(this.unacknowledged.length===0){this._world=null;this.cachedSnapshot=clone(snapshot);this.predictionSnapshots.push(clone(snapshot));this.predictionRootHistory.push({tick:snapshot.tick,root:snapshot.stateRoot});return clone(snapshot);}
    this._world=this.World.fromSnapshot(snapshot);this.cachedSnapshot=null;
    for(const item of this.unacknowledged.sort((a,b)=>a.input.inputSequence-b.input.inputSequence)){const tick=this._world.tick+1;this._world.step([this.commandToRsr(item.input.command,tick,item.input.inputSequence)]);}
    const result=this._world.snapshot();this.predictionSnapshots.push(clone(result));this.predictionRootHistory.push({tick:result.tick,root:result.stateRoot});return result;
  }
  receiveAck(ack, snapshotPacket, {cumulative = true} = {}) {
    const order = authorityOrder(snapshotPacket, this.lastConfirmed, this.player.sessionId);
    if (order === null || !verifyPacketSnapshot(snapshotPacket, snapshotPacket.rsrSnapshot)
      || ack?.format !== FORMATS.ack || ack.protocol !== NETWORK_PROTOCOL || ack.status !== 'accepted'
      || ack?.sessionId !== this.player.sessionId || ack.playerId !== this.player.playerId
      || !Number.isSafeInteger(ack.inputSequence) || ack.inputSequence < 1
      || ack.serverTick !== snapshotPacket.tick || ack.stateRoot !== snapshotPacket.stateRoot) return null;
    const {sessionId, playerId, inputSequence, serverTick, stateRoot} = ack;
    if (ack.ackRoot !== hash({sessionId, playerId, inputSequence, serverTick, stateRoot})) return null;

    const confirmed = order < 0 ? this.lastConfirmed : snapshotPacket;
    const before = this.currentSnapshot().stateRoot;
    this.unacknowledged = this.unacknowledged.filter(item => cumulative
      ? item.input.inputSequence > inputSequence
      : item.input.inputSequence !== inputSequence);
    if (order >= 0) this.#rememberConfirmed(confirmed);
    const replayed = [];
    if (this.unacknowledged.length > 0) {
      this._world = this.World.fromSnapshot(confirmed.rsrSnapshot);
      this.cachedSnapshot = null;
      for (const {input} of this.unacknowledged.sort((left, right) => left.input.inputSequence - right.input.inputSequence)) {
        this._world.step([this.commandToRsr(input.command, this._world.tick + 1, input.inputSequence)]);
        replayed.push(input.inputSequence);
        this.replayCount++;
      }
    } else if (!this._world || this._world.tick !== confirmed.tick || before !== confirmed.stateRoot) {
      this._world = null;
      this.cachedSnapshot = clone(confirmed.rsrSnapshot);
    }

    const current = this.currentSnapshot();
    const after = current.stateRoot;
    let correction = null;
    if (before !== confirmed.stateRoot) {
      this.rollbackCount++;
      correction = makeCorrectionReceipt({
        sessionId: this.player.sessionId, playerId: this.player.playerId, serverTick: confirmed.tick,
        beforeRoot: before, authorityRoot: confirmed.stateRoot, replayedSequences: replayed,
        afterRoot: after, reason: 'authoritative-ack-mismatch'
      });
      this.corrections.push(correction);
    }
    this.predictionSnapshots.push(clone(current));
    this.predictionRootHistory.push({tick: current.tick, root: after});
    return {converged: this.unacknowledged.length === 0 && after === confirmed.stateRoot, correction, afterRoot: after};
  }
  forcePredictionError(offset=1234){const snap=this.world.snapshot(),body=snap.bodies.find(b=>b.id===this.player.bodyId);if(!body)throw new Error('CLIENT_BODY_NOT_FOUND');const errorWorld=this.World.fromSnapshot(snap);errorWorld.step([{id:`client-error:${this.player.playerId}:${snap.tick+1}`,tick:snap.tick+1,type:'teleport',bodyId:this.player.bodyId,position:{...body.position,x:body.position.x+offset},rotationDeg:body.rotationDeg}]);this._world=errorWorld;this.cachedSnapshot=null;return this._world.snapshot().stateRoot;}
  reconcile(snapshotPacket){
    const order=authorityOrder(snapshotPacket,this.lastConfirmed,this.player.sessionId);
    if(order===null||order<0||!verifyPacketSnapshot(snapshotPacket,snapshotPacket.rsrSnapshot))return null;
    const before=this.currentSnapshot().stateRoot,replayed=[];this.#rememberConfirmed(snapshotPacket);
    if(this.unacknowledged.length===0){this._world=null;this.cachedSnapshot=clone(snapshotPacket.rsrSnapshot);}
    else {this._world=this.World.fromSnapshot(snapshotPacket.rsrSnapshot);this.cachedSnapshot=null;for(const item of this.unacknowledged){const tick=this._world.tick+1;this._world.step([this.commandToRsr(item.input.command,tick,item.input.inputSequence)]);replayed.push(item.input.inputSequence);}}
    const after=this.currentSnapshot().stateRoot;if(before===after)return null;this.rollbackCount++;const receipt=makeCorrectionReceipt({sessionId:this.player.sessionId,playerId:this.player.playerId,serverTick:snapshotPacket.tick,beforeRoot:before,authorityRoot:snapshotPacket.stateRoot,replayedSequences:replayed,afterRoot:after,reason:'manual-reconcile'});this.corrections.push(receipt);return receipt;
  }
  metrics(serverRoot){const snapshot=this.currentSnapshot(),root=snapshot.stateRoot;return {clientTick:snapshot.tick,unacknowledgedInputs:this.unacknowledged.length,predictionError:root===serverRoot?0:1,rollbackCount:this.rollbackCount,replayCount:this.replayCount,clientStateRoot:root,syncStatus:root===serverRoot&&this.unacknowledged.length===0?'synchronized':'predicting',lastRejection:this.lastRejection?.code??null,deltaBaseMismatchCount:this.deltaBaseMismatchCount,lastDeltaMismatch:this.lastDeltaMismatch};}
}
