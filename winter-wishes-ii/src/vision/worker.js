'use strict';
let detector;
async function unpack(data) {
  const bin = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : (()=>{
    const raw = atob(data), bytes = new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i);
    return bytes;
  })();
  const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
function scriptURL(bytes) {
  return URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
}
async function init(assets){
  const [sdk,loader,wasm,modelAssetBuffer] = await Promise.all(assets.map(unpack));
  const sdkURL=scriptURL(sdk),wasmLoaderPath=scriptURL(loader);
  try{
    self.exports={};
    importScripts(sdkURL);
    if(!await self.exports.FilesetResolver.isSimdSupported()) throw Error('设备缺少 WebAssembly SIMD 支持');
    self.Module={wasmBinary:wasm};
    detector=await self.exports.HandLandmarker.createFromOptions({
      wasmLoaderPath, wasmBinaryPath:'vision_wasm_internal.wasm'
    },{
      baseOptions:{modelAssetBuffer,delegate:'CPU'},
      runningMode:'VIDEO',numHands:2,
      minHandDetectionConfidence:.52,minHandPresenceConfidence:.51,minTrackingConfidence:.48
    });
    postMessage({ready:true});
  }finally{
    URL.revokeObjectURL(sdkURL);URL.revokeObjectURL(wasmLoaderPath);
  }
}
self.onmessage=async ({data})=>{
  const {bitmap,time,ms,assets}=data;
  try{
    if (assets){await init(assets);return;}
    const result=detector.detectForVideo(bitmap,time);
    postMessage({hands:result.landmarks,ms});
  }catch(err){postMessage({error:err?.message||String(err)});}
  finally{bitmap?.close();}
};
