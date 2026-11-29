/* ffmpeg.wasm 공용 — 동영상 줄이기·자르기, 음악 자르기가 같이 쓴다. 처음 한 번 약 32MB */
const CORE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';
let ff = null, loading = null, onProg = null;

async function blobURL(url, type, say) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('변환 도구를 받지 못했습니다. 인터넷 연결을 확인하세요.');
  const total = +r.headers.get('content-length') || 0, reader = r.body.getReader(), parts = [];
  let got = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; if (total && say) say(`변환 도구 받는 중 (처음 한 번, 약 32MB) ${Math.round(got / total * 100)}%`); }
  return URL.createObjectURL(new Blob(parts, { type }));
}

export async function loadFF(say) {
  if (ff) return ff;
  if (!loading) loading = (async () => {
    const { FFmpeg } = await import('/vendor/ffmpeg/index.js');
    const f = new FFmpeg();
    const coreURL = await blobURL(`${CORE}/ffmpeg-core.js`, 'text/javascript');
    const wasmURL = await blobURL(`${CORE}/ffmpeg-core.wasm`, 'application/wasm', say);
    say && say('변환 도구 여는 중…');
    await f.load({ coreURL, wasmURL });
    f.on('progress', ({ progress }) => { if (onProg && progress > 0 && progress <= 1) onProg(progress); });
    ff = f;
    return f;
  })().catch((e) => { loading = null; throw e; });
  return loading;
}

/* 한 번 돌리기 — 입력 파일을 넣고 args 를 실행해 결과 바이트를 돌려준다 */
export async function runFF(file, args, outName, say, pre = []) {
  const f = await loadFF(say);
  onProg = (p) => say && say(`변환 중… ${Math.round(p * 100)}%`);
  const ext = (file.name.match(/\.[^.]+$/) || ['.bin'])[0].toLowerCase();
  const inName = 'in' + ext;
  say && say('파일 넣는 중…');
  await f.writeFile(inName, new Uint8Array(await file.arrayBuffer()));
  try {
    const code = await f.exec([...pre, '-i', inName, ...args, outName]);
    if (code !== 0) throw new Error('변환하지 못했습니다. 지원하지 않는 파일일 수 있습니다.');
    return await f.readFile(outName);
  } finally {
    onProg = null;
    try { await f.deleteFile(inName); } catch (_) { /* 없음 */ }
    try { await f.deleteFile(outName); } catch (_) { /* 없음 */ }
  }
}

/* 여러 파일 넣고 돌리기 — inputs: [{ name, data(Uint8Array|Blob|File) }]. args 안에서 name 으로 가리킨다 */
export async function execFF(inputs, args, outName, say) {
  const f = await loadFF(say);
  onProg = (p) => say && say(`만드는 중… ${Math.round(p * 100)}%`);
  try {
    for (let i = 0; i < inputs.length; i++) {
      say && say(`파일 넣는 중… ${i + 1}/${inputs.length}`);
      const d = inputs[i].data;
      const dir = inputs[i].name.replace(/\/[^/]*$/, '');
      if (dir && dir !== inputs[i].name) { try { await f.createDir(dir); } catch (_) { /* 이미 있음 */ } }
      await f.writeFile(inputs[i].name, d instanceof Uint8Array ? d : new Uint8Array(await d.arrayBuffer()));
    }
    const logs = [], on = ({ message }) => { logs.push(message); if (logs.length > 30) logs.shift(); };
    f.on('log', on);
    const code = await f.exec([...args, outName]).finally(() => f.off('log', on));
    if (code !== 0) { console.error('ffmpeg:', logs.join('\n')); throw new Error('만들지 못했습니다. 지원하지 않는 파일이 섞여 있을 수 있습니다.'); }
    return await f.readFile(outName);
  } finally {
    onProg = null;
    for (const x of inputs) { try { await f.deleteFile(x.name); } catch (_) { /* 없음 */ } }
    try { await f.deleteFile(outName); } catch (_) { /* 없음 */ }
  }
}

/* 파일 정보 — 길이·크기·회전·소리 유무·코덱. ffmpeg -i 의 안내 글을 읽는다 */
export async function probeFF(name, data, say) {
  const f = await loadFF(say);
  const lines = [];
  const on = ({ message }) => lines.push(message);
  f.on('log', on);
  try {
    await f.writeFile(name, data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer()));
    await f.exec(['-hide_banner', '-i', name]);
  } finally {
    f.off('log', on);
    try { await f.deleteFile(name); } catch (_) { /* 없음 */ }
  }
  const t = lines.join('\n');
  const d = t.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  const v = t.match(/Stream #\d+:\d+[^\n]*?: Video: (\w+)[^\n]*?, (\d{2,5})x(\d{2,5})/);
  const fps = t.match(/Video:[^\n]*?([\d.]+) fps/);
  const a = t.match(/Stream #\d+:\d+[^\n]*?: Audio: (\w+)[^\n]*?(\d+) Hz/);
  const r = t.match(/rotation of (-?[\d.]+) degrees/) || t.match(/rotate\s*:\s*(-?\d+)/);
  const rot = r ? ((Math.round(+r[1]) % 360) + 360) % 360 : 0;
  let w = v ? +v[2] : 0, h = v ? +v[3] : 0;
  if (rot === 90 || rot === 270) [w, h] = [h, w];
  return { dur: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, vcodec: v ? v[1] : '', w, h, fps: fps ? +fps[1] : 0, acodec: a ? a[1] : '', rate: a ? +a[2] : 0, rot };
}
