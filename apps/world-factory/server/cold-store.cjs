'use strict';
// Immutable inactive-region pages. The main room transaction publishes only
// references to already-written pages; earlier room checkpoints remain valid.
const fs = require('node:fs');
const path = require('node:path');
const {createHash, randomUUID} = require('node:crypto');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function syncDirectory(directory) {
  let fd;
  try {
    fd=fs.openSync(directory,'r');
    fs.fsyncSync(fd);
  } catch (error) {
    // Windows does not expose fsync on directories through Node.
    if(!['EBADF','EISDIR','EINVAL','ENOTDIR','ENOTSUP','EPERM','EACCES'].includes(error.code)) throw error;
  } finally {
    if(fd!==undefined) fs.closeSync(fd);
  }
}

function createColdStore(directory) {
  const root=path.resolve(directory);
  fs.mkdirSync(root,{recursive:true});
  const counters={writes:0,reused:0,reads:0,bytesWritten:0};
  function fileFor(ref) {
    if(typeof ref!=='string'||!/^[0-9a-f]{64}$/.test(ref)) throw new TypeError('Invalid cold region reference');
    return path.join(root,ref.slice(0,2),ref.slice(2)+'.json');
  }
  function put(snapshot) {
    if (!snapshot || typeof snapshot!=='object') throw new TypeError('Expected a region snapshot');
    const data=Buffer.from(JSON.stringify(snapshot),'utf8'), ref=digest(data), final=fileFor(ref), dir=path.dirname(final);
    if(fs.existsSync(final)) {
      const existing=fs.readFileSync(final);
      if(existing.equals(data)){counters.reused++;return ref;}
      // The caller supplied the exact bytes for this digest; replace a damaged
      // page through the same atomic path as a first write.
    }
    if(fs.mkdirSync(dir,{recursive:true})) syncDirectory(root);
    const stage=path.join(dir,'.page-'+randomUUID()+'.tmp');
    let fd;
    try {
      fd=fs.openSync(stage,'wx',0o600);
      fs.writeFileSync(fd,data);
      fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;
      fs.renameSync(stage,final);syncDirectory(dir);
      counters.writes++;counters.bytesWritten+=data.length;
    } finally {
      if(fd!==undefined) fs.closeSync(fd);
      try {fs.unlinkSync(stage);} catch (error) {if(error.code!=='ENOENT') throw error;}
    }
    return ref;
  }
  function get(ref) {
    const data=fs.readFileSync(fileFor(ref));
    if(digest(data)!==ref) throw new Error('Cold region page checksum mismatch: '+ref);
    counters.reads++;
    return JSON.parse(data.toString('utf8'));
  }
  return {put,get,stats:()=>({...counters})};
}
module.exports={createColdStore};
