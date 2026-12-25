// Offline rebuild. The shipped HTML holds the sole copy of the large assets.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const input = read('index.html');
const extract = re => {
  const match = re.exec(input);
  assert(match, 'Missing embedded asset. Restore the original index.html first.');
  return match[1];
};
const title = extract(/id="script"[^>]+src="data:image\/png;base64,([^"]+)"/);
const music = extract(/id="song"[^>]+(src="data:audio\/mpeg;base64,[^"]+")/);
const packed = extract(/const assets = (\["[A-Za-z0-9+/=",]+\]);/);
assert.equal(JSON.parse(packed).length, 4);
const notice = extract(/(\/\*! MediaPipe Tasks Vision [\s\S]*?\*\/\n)\/\/ Data stays/);
const vision = notice + read('src/vision/main.js')
  .replace('/*WORKER_SOURCE*/', () => JSON.stringify(read('src/vision/worker.js')))
  .replace('/*PACKED_ASSETS*/', () => packed);
const order = ['basic','gifts','landscape','cloud','engine','fallback','gestures',
  'decor','scene','effects','forms','export','controls','camera'];
const script = order.map(name => read('src/' + name + '.js')).concat(vision).join('\n\n');
new Function(script);
const styles = ['style','v2','final'].map(name => read('src/' + name + '.css')).join('\n');
const html = read('src/page.html')
  .replace('__CSS__', () => styles)
  .replace('__ART__', () => title)
  .replace('__MUSIC__', () => music)
  .replace('__JS__', () => script);
assert.equal((html.match(/<\/script/ig) || []).length, 1);
fs.mkdirSync(path.join(__dirname, 'dist'), {recursive:true});
fs.writeFileSync(path.join(__dirname, 'dist/index.html'), html);
console.log('Built dist/index.html', Buffer.byteLength(html), 'bytes');

