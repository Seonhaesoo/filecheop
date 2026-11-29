/* QR·바코드 읽기 — 사진이나 카메라로. 브라우저 자체 기능(BarcodeDetector)이 있으면 쓰고, 없으면 zxing 으로 */
import { $, dropzone, loadBitmap, drawTo, loadScript, status } from './common.js';

const st = $('#status'), list = $('#found'), vid = $('#cam');
let stream = null, timer = 0;
const seen = new Set();
const NAMES = { qr_code: 'QR코드', QR_CODE: 'QR코드', ean_13: 'EAN-13 (상품 바코드)', EAN_13: 'EAN-13 (상품 바코드)', ean_8: 'EAN-8', EAN_8: 'EAN-8', code_128: 'Code 128', CODE_128: 'Code 128', code_39: 'Code 39', CODE_39: 'Code 39', upc_a: 'UPC-A', UPC_A: 'UPC-A', data_matrix: 'Data Matrix', DATA_MATRIX: 'Data Matrix', pdf417: 'PDF417', PDF_417: 'PDF417', itf: 'ITF', ITF: 'ITF' };

let native = null;
async function nativeDetector() {
  if (native !== null) return native;
  native = false;
  try {
    if ('BarcodeDetector' in window) {
      const fm = await window.BarcodeDetector.getSupportedFormats();
      if (fm.includes('qr_code')) native = new window.BarcodeDetector({ formats: fm });
    }
  } catch (_) { native = false; }
  return native;
}

let zx = null;
async function zxing() {
  if (zx) return zx;
  await loadScript('/vendor/zxing.min.js');
  const Z = window.ZXing, hints = new Map();
  hints.set(Z.DecodeHintType.TRY_HARDER, true); hints.set(Z.DecodeHintType.CHARACTER_SET, 'UTF-8'); // 한글 QR(와이파이 이름 등)
  const r = new Z.MultiFormatReader(); r.setHints(hints);
  zx = { Z, r };
  return zx;
}

/* 캔버스에서 찾기 — [{ text, format }] */
async function scan(c) {
  const nd = await nativeDetector();
  if (nd) {
    try { const res = await nd.detect(c); if (res.length) return res.map((x) => ({ text: x.rawValue, format: x.format })); } catch (_) { /* zxing 으로 */ }
  }
  const { Z, r } = await zxing();
  const tryOne = (cv) => {
    try { const x = r.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))); return [{ text: x.getText(), format: Z.BarcodeFormat[x.getBarcodeFormat()] }]; } catch (_) { return []; }
  };
  let out = tryOne(c);
  // 못 찾으면 크기를 바꾸거나 돌려서 다시
  if (!out.length && Math.max(c.width, c.height) > 1200) out = tryOne(drawTo(c, c.width / 2, c.height / 2));
  if (!out.length) { const t = document.createElement('canvas'); t.width = c.height; t.height = c.width; const g = t.getContext('2d'); g.translate(t.width, 0); g.rotate(Math.PI / 2); g.drawImage(c, 0, 0); out = tryOne(t); }
  return out;
}

/* 내용 풀이 — 링크·와이파이·연락처·문자 */
function explain(text) {
  if (/^WIFI:/i.test(text)) {
    const get = (k) => (text.match(new RegExp(`[:;]${k}:((?:\\\\.|[^;])*)`, 'i')) || [])[1]?.replace(/\\(.)/g, '$1') || '';
    return [['종류', '와이파이'], ['이름(SSID)', get('S')], ['비밀번호', get('P') || '(없음)'], ['보안', get('T') || '없음']];
  }
  if (/^BEGIN:VCARD/i.test(text)) {
    const get = (k) => (text.match(new RegExp(`^${k}[^:]*:(.*)$`, 'im')) || [])[1] || '';
    return [['종류', '연락처'], ['이름', get('FN') || get('N').replace(/;/g, ' ').trim()], ['전화', get('TEL')], ['이메일', get('EMAIL')], ['회사', get('ORG')]].filter((x) => x[1]);
  }
  if (/^(SMSTO|SMS):/i.test(text)) { const [, n, m] = text.split(':'); return [['종류', '문자 보내기'], ['받는 번호', n], ['내용', m || '']]; }
  if (/^tel:/i.test(text)) return [['종류', '전화 걸기'], ['번호', text.slice(4)]];
  if (/^mailto:/i.test(text)) return [['종류', '이메일'], ['주소', text.slice(7).split('?')[0]]];
  return null;
}

function add(res, from) {
  for (const x of res) {
    if (seen.has(x.text)) continue;
    seen.add(x.text);
    const li = document.createElement('li');
    const isUrl = /^https?:\/\/\S+$/i.test(x.text);
    li.innerHTML = `<div class="qr-h"><b></b><span class="spec"></span></div><pre class="qr-t"></pre><dl class="qr-dl"></dl><div class="row" style="margin:6px 0 0"><button type="button" class="btn sm" data-a="copy">복사</button></div>`;
    li.querySelector('b').textContent = NAMES[x.format] || x.format || '코드';
    li.querySelector('.spec').textContent = from;
    li.querySelector('.qr-t').textContent = x.text;
    const ex = explain(x.text), dl = li.querySelector('.qr-dl');
    if (ex) ex.forEach(([k, v]) => { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; dl.append(dt, dd); });
    else dl.remove();
    if (isUrl) {
      let host = ''; try { host = new URL(x.text).host; } catch (_) { /* 이상한 주소 */ }
      const a = document.createElement('a');
      a.className = 'btn ghost sm'; a.href = x.text; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow';
      a.textContent = `열기 (${host})`;
      li.querySelector('.row').append(a);
      const warn = document.createElement('p'); warn.className = 'spec'; warn.textContent = '주소가 믿을 만한 곳인지 확인한 뒤 여세요. 주차장·전단지 QR을 덧붙여 가짜 사이트로 보내는 사기가 있습니다.';
      li.append(warn);
    }
    li.querySelector('[data-a=copy]').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(x.text); e.target.textContent = '복사됨'; } catch (_) { /* 무시 */ } });
    list.prepend(li);
  }
}

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    try {
      status(st, `${f.name} 읽는 중…`, 'busy');
      const bmp = await loadBitmap(f);
      const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const res = await scan(drawTo(bmp, bmp.width * k, bmp.height * k));
      if (res.length) add(res, f.name);
      status(st, res.length ? `${res.length}개 찾음` : `${f.name}: 코드를 찾지 못했습니다. 코드가 크고 흔들리지 않게 찍힌 사진인지 확인하세요.`, res.length ? 'ok' : 'err');
    } catch (e) { console.error(e); status(st, `${f.name}: 읽지 못했습니다.`, 'err'); }
  }
});

/* 카메라 — 0.3초마다 화면을 읽는다 */
$('#camon').addEventListener('click', async () => {
  if (stream) return stopCam();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
  } catch (e) { return status(st, e.name === 'NotAllowedError' ? '카메라 사용을 허용하세요.' : '카메라를 찾지 못했습니다.', 'err'); }
  vid.srcObject = stream; vid.hidden = false; await vid.play();
  $('#camon').textContent = '카메라 끄기';
  status(st, '코드를 화면 가운데에 비추세요.', 'busy');
  const c = document.createElement('canvas');
  let busy = false;
  timer = setInterval(async () => {
    if (busy || !vid.videoWidth) return;
    busy = true;
    c.width = vid.videoWidth; c.height = vid.videoHeight; c.getContext('2d').drawImage(vid, 0, 0);
    const res = await scan(c).catch(() => []);
    if (res.length) { add(res, '카메라'); status(st, '찾았습니다. 계속 비추면 다른 코드도 읽습니다.', 'ok'); if (navigator.vibrate) navigator.vibrate(60); }
    busy = false;
  }, 300);
});
function stopCam() {
  clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); stream = null;
  vid.hidden = true; vid.srcObject = null; $('#camon').textContent = '카메라로 읽기';
}
$('#paste').addEventListener('click', async () => {
  try {
    const items = await navigator.clipboard.read();
    for (const it of items) { const t = it.types.find((x) => x.startsWith('image/')); if (t) { const b = await it.getType(t); const bmp = await createImageBitmap(b); const res = await scan(drawTo(bmp, bmp.width, bmp.height)); if (res.length) add(res, '붙여넣은 그림'); status(st, res.length ? '찾았습니다.' : '코드를 찾지 못했습니다.', res.length ? 'ok' : 'err'); return; } }
    status(st, '복사한 그림이 없습니다. 화면 캡처(Win+Shift+S) 후 누르세요.', 'err');
  } catch (_) { status(st, '붙여넣기를 쓸 수 없습니다. 그림 파일을 넣으세요.', 'err'); }
});
