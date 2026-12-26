/* PDF 비밀번호 걸기·풀기 — qpdf(웹어셈블리)로 이 브라우저 안에서. 비밀번호도 어디로 보내지 않는다 */
import { $, $$, dropzone, isPdf, looksPdf, loadScript, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status');
let file = null, tab = 'lock';

function show(t) {
  $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x.dataset.t === t));
  tab = t;
  $$('.tab').forEach((x) => { x.hidden = x.id !== tab; });
}
$$('.tabs button').forEach((b) => b.addEventListener('click', () => { status(st, '', ''); show(b.dataset.t); }));

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf), good = !!f && await looksPdf(f);
  file = good ? f : null;
  $('#fname').textContent = file ? `${file.name} · ${fmtBytes(file.size)}` : '';
  $('#go-lock').disabled = $('#go-unlock').disabled = !file;
  if (!file) return status(st, f ? 'PDF를 열지 못했습니다. 파일이 깨졌거나 PDF가 아닙니다.' : 'PDF 파일을 넣으세요.', 'err');
  status(st, '', '');
  if (await encrypted(file)) { show('unlock'); status(st, '비밀번호가 걸린 PDF입니다. 비밀번호를 넣고 푸세요.'); }
});

/* PDF 끝부분 트레일러에 /Encrypt 가 있으면 암호가 걸린 파일 */
async function encrypted(f) {
  const u8 = new Uint8Array(await f.arrayBuffer());
  const dec = (x) => new TextDecoder('latin1').decode(x);
  const head = dec(u8.subarray(0, Math.min(u8.length, 400000))), tail = dec(u8.subarray(Math.max(0, u8.length - 400000)));
  return head.includes('/Encrypt') || tail.includes('/Encrypt');
}

/* qpdf 한 번 실행 — 매번 새로 띄워야 상태가 깨끗하다(웹어셈블리 파일은 브라우저가 캐시) */
async function qpdf(args, input) {
  await loadScript('/vendor/qpdf.js');
  const factory = window.Module;
  const errs = []; // 이 빌드는 오류 글을 콘솔로만 내보내서 읽을 수 없다 — 판단은 결과 유무와 암호 표시로
  const m = await factory({ locateFile: () => '/vendor/qpdf.wasm', noInitialRun: true });
  m.FS.writeFile('/in.pdf', input);
  let code = 0;
  try { code = m.callMain([...args, '/in.pdf', '/out.pdf']); } catch (e) { code = e && typeof e.status === 'number' ? e.status : 2; if (!(e && 'status' in e)) errs.push(String(e && e.message)); }
  const msg = errs.join('\n');
  let out = null;
  try { out = m.FS.readFile('/out.pdf'); } catch (_) { /* 결과 없음 */ }
  // qpdf 종료코드 3 = 경고만 있고 결과는 있음
  if (!out || (code !== 0 && code !== 3)) throw Object.assign(new Error(msg || '처리하지 못했습니다.'), { qpdf: msg });
  return out;
}

$('#go-lock').addEventListener('click', async () => {
  const pw = $('#pw1').value, pw2 = $('#pw2').value;
  if (!pw) return status(st, '비밀번호를 넣으세요.', 'err');
  if (pw !== pw2) return status(st, '두 비밀번호가 다릅니다.', 'err');
  if (await encrypted(file)) return status(st, '이미 비밀번호가 걸린 PDF입니다. 「비밀번호 풀기」로 먼저 푸세요.', 'err');
  try {
    status(st, '비밀번호 거는 중…', 'busy');
    const owner = $('#limit').checked ? crypto.getRandomValues(new Uint32Array(4)).join('-') : pw;
    const rest = $('#limit').checked ? ['--print=none', '--modify=none', '--extract=n'] : [];
    const out = await qpdf(['--encrypt', pw, owner, '256', ...rest, '--'], new Uint8Array(await file.arrayBuffer()));
    const blob = new Blob([out], { type: 'application/pdf' });
    download(blob, `${baseName(file.name)}_잠금.pdf`);
    status(st, `비밀번호 걸기 완료 (AES-256) · ${fmtBytes(blob.size)}. 잊으면 열 수 없으니 적어 두세요.`, 'ok');
  } catch (e) { status(st, '비밀번호를 걸지 못했습니다. 파일이 깨졌을 수 있습니다.', 'err'); }
});

$('#go-unlock').addEventListener('click', async () => {
  const pw = $('#pw0').value;
  const enc = await encrypted(file);
  if (!enc) return status(st, '비밀번호가 걸려 있지 않은 PDF입니다.', 'err');
  try {
    status(st, '비밀번호 푸는 중…', 'busy');
    const out = await qpdf([`--password=${pw}`, '--decrypt'], new Uint8Array(await file.arrayBuffer()));
    const blob = new Blob([out], { type: 'application/pdf' });
    download(blob, `${baseName(file.name)}_해제.pdf`);
    status(st, `비밀번호 풀기 완료 · ${fmtBytes(blob.size)}. 비밀번호 없이 열립니다.`, 'ok');
  } catch (e) { status(st, pw ? '비밀번호가 맞지 않습니다. 대소문자와 띄어쓰기를 확인하세요.' : '비밀번호를 넣으세요.', 'err'); }
});
