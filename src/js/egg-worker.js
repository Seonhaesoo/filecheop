/* egg·alz 풀기 작업 스레드 — 화면이 멈추지 않게 목록 읽기와 풀기를 여기서 한다 */
import { openArchive, extractEntry, summary } from './egg-core.js';

let arc = null;
self.onmessage = async (ev) => {
  const { id, op } = ev.data;
  try {
    if (op === 'open') {
      arc = null;
      const vols = ev.data.files.map((f) => ({ name: f.name, data: new Uint8Array(f.buf) }));
      arc = await openArchive(vols);
      self.postMessage({ id, ok: true, info: summary(arc) });
    } else if (op === 'extract') {
      if (!arc) throw Object.assign(new Error('압축 파일을 다시 넣으세요.'), { code: 'STATE' });
      const r = await extractEntry(arc, ev.data.i, ev.data.pw);
      const out = r.data.byteOffset === 0 && r.data.byteLength === r.data.buffer.byteLength ? r.data : r.data.slice();
      self.postMessage({ id, ok: true, buf: out.buffer, crcOk: r.crcOk, macOk: r.macOk }, [out.buffer]);
    }
  } catch (e) {
    self.postMessage({ id, ok: false, code: e.code || 'ERR', message: e.code ? e.message : '풀지 못했습니다: ' + (e.message || e) });
  }
};
