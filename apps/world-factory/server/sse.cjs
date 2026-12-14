'use strict';
const zlib = require('node:zlib');

// One standard gzip stream per connection. Each independently compressed
// non-final DEFLATE block ends byte-aligned at Z_SYNC_FLUSH. This makes the
// compressed event reusable by observers that joined at different revisions.
const header = Buffer.from([31,139,8,0,0,0,0,0,4,3]);
function acceptsGzip(value='') {
  return String(value).split(',').some(item=>{
    const [token,...parameters]=item.trim().split(';');
    if(token.trim().toLowerCase()!=='gzip')return false;
    const quality=parameters.find(p=>/^\s*q\s*=/i.test(p));
    return !quality || Number(quality.split('=')[1])>0;
  });
}
function packet(text) {
  const plain=Buffer.from(text);
  let compressed;
  return {plain,compressed(){
    compressed??=zlib.deflateRawSync(plain,{level:1,finishFlush:zlib.constants.Z_SYNC_FLUSH});
    return compressed;
  }};
}
function stream(res,compressed) {
  let crc=0,bytes=0;
  if(compressed)res.write(header);
  return {
    write(event){
      let body=event.plain;
      if(compressed) {
        crc=zlib.crc32(body,crc);bytes=(bytes+body.length)>>>0;body=event.compressed();
      }
      return {ready:res.write(body),wireBytes:body.length,plainBytes:event.plain.length};
    },
    end(){
      if(!compressed){res.end();return;}
      // Final empty DEFLATE block, then the RFC 1952 checksum and ISIZE.
      const tail=Buffer.alloc(10);tail[0]=3;
      tail.writeUInt32LE(crc,2);tail.writeUInt32LE(bytes,6);res.end(tail);
    }
  };
}
module.exports={acceptsGzip,packet,stream};
