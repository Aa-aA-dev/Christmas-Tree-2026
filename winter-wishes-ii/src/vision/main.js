// Data stays on the device. The worker loads and decodes the model on demand.
async function createVision(onResult,onError) {
  if (!globalThis.Worker || !globalThis.OffscreenCanvas || !globalThis.createImageBitmap ||
      !globalThis.WebAssembly || !globalThis.DecompressionStream) {
    throw new Error('当前浏览器缺少本地识别支持，请使用新版 Edge 或 Chrome');
  }
  const script = /*WORKER_SOURCE*/;
  const assets = /*PACKED_ASSETS*/;
  const url = URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
  let worker;
  try { worker = new Worker(url,{name:'winter-hands'}); }
  finally { URL.revokeObjectURL(url); }
  let pending = false,closed = false,loaded = false,watchdog = 0;
  let last = -1;
  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(watchdog);
    worker.terminate();
  }
  return new Promise((resolve,reject)=>{
    const fail = reason => {
      if (closed) return;
      close();
      const error = reason instanceof Error ? reason : new Error(String(reason));
      if (loaded) onError?.(error); else reject(error);
    };
    function send(video, ms=performance.now()) {
      if (closed || pending || video.readyState < 2 || !Number.isFinite(ms)) return false;
      pending = true;
      const time = last = Math.max(last+1,Math.round(ms));
      watchdog=setTimeout(()=>fail('手部识别超时，请重新开启'),15000);
      try{
        const width=video.videoWidth||video.width, height=video.videoHeight||video.height;
        const ratio=Math.min(1,720/Math.max(width,height));
        const opt=ratio<1 ? {resizeWidth:Math.round(width*ratio),resizeHeight:Math.round(height*ratio),resizeQuality:'low'} : {};
        createImageBitmap(video,opt).then(bitmap=>{
          if (closed){ bitmap.close();return; }
          try {worker.postMessage({bitmap,time,ms},[bitmap]);}
          catch(err){bitmap.close();fail(err);}
        },fail);
      }catch(err){fail(err);}
      return true;
    }
    worker.onmessage=({data})=>{
      if (closed) return;
      clearTimeout(watchdog);
      if(data.error){fail(data.error);return;}
      if(data.ready){loaded=true;resolve({send,close});return;}
      pending=false;
      onResult(data.hands,data.ms);
    };
    worker.onerror=ev=>{ev.preventDefault();fail(ev.message||'本地识别模块启动失败');};
    worker.onmessageerror=()=>fail('本地识别通信失败');
    watchdog=setTimeout(()=>fail('手部识别模型加载超时'),30000);
    try{worker.postMessage({assets});}catch(err){fail(err);}
  });
}
