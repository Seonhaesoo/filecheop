/* 엑셀 시트 보호 풀기 — xlsx 안의 보호 표시만 지운다. 여는 암호(암호화)는 풀지 않는다 */
import { $, dropzone, status, download, baseName } from './common.js';
import { readZip, dataOf, setData, writeZip } from './zipio.js';

const st = $('#status'), ul = $('#results');
const dec = new TextDecoder(), enc = new TextEncoder();
export async function unlock(u8) {
  if (u8[0] === 0xd0 && u8[1] === 0xcf) throw new Error('열 때 암호를 묻는 파일이거나 옛날 xls 파일입니다. 여는 암호는 풀 수 없습니다. xls라면 엑셀에서 xlsx로 저장한 뒤 넣으세요.');
  if (u8[0] !== 0x50) throw new Error('엑셀(xlsx, xlsm) 파일이 아닙니다.');
  const z = readZip(u8);
  if (!z.some((e) => e.name === 'xl/workbook.xml')) throw new Error('엑셀(xlsx, xlsm) 파일이 아닙니다.');
  let sheets = 0, book = 0;
  for (const e of z) {
    const sheet = /^xl\/(worksheets|chartsheets)\/[^/]+\.xml$/.test(e.name);
    if (!sheet && e.name !== 'xl/workbook.xml') continue;
    const a = dec.decode(await dataOf(e)), re = sheet ? /<(?:\w+:)?sheetProtection\b[^>]*?(?:\/>|>[\s\S]*?<\/(?:\w+:)?sheetProtection>)/g : /<(?:\w+:)?workbookProtection\b[^>]*?(?:\/>|>[\s\S]*?<\/(?:\w+:)?workbookProtection>)/g, b = a.replace(re, '');
    if (a === b) continue;
    if (sheet) sheets++; else book++;
    await setData(e, enc.encode(b));
  }
  return { sheets, book, out: sheets + book ? writeZip(z, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') : null };
}
if (typeof document !== 'undefined' && $('#drop')) {
  dropzone($('#drop'), $('#file'), async (files) => {
    ul.replaceChildren(); status(st, '보는 중…', 'busy'); let ok = 0;
    for (const f of [...files].slice(0, 30)) {
      const li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('p');
      b.textContent = f.name; li.append(b, p); ul.append(li);
      try {
        const r = await unlock(new Uint8Array(await f.arrayBuffer()));
        if (!r.out) { p.textContent = '보호된 시트가 없습니다. 그대로 고칠 수 있는 파일입니다.'; continue; }
        p.textContent = [r.sheets && `시트 ${r.sheets}개의 보호를 풀었습니다.`, r.book && '시트 추가·이름 바꾸기 잠금도 풀었습니다.'].filter(Boolean).join(' ');
        const g = document.createElement('button'); g.type = 'button'; g.className = 'btn sm'; g.textContent = '받기';
        g.addEventListener('click', () => download(r.out, `${baseName(f.name)}_보호해제.${/xlsm$/i.test(f.name) ? 'xlsm' : 'xlsx'}`)); li.append(g); ok++;
      } catch (e) { p.textContent = /[가-힣]/.test(e.message || '') ? e.message : '파일을 읽지 못했습니다.'; }
    }
    if (ok) status(st, `${ok}개를 풀었습니다.`, 'ok'); else st.hidden = true;
  });
}
