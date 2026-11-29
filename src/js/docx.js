/* 워드(docx) 열기 — mammoth 로 본문·표·그림을 HTML 로. 글자 복사·TXT·인쇄 */
import { $, dropzone, loadScript, status, download, baseName } from './common.js';

const st = $('#status'), view = $('#view'), bar = $('#dx-bar');
let fname = 'document';

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  fname = baseName(f.name);
  view.innerHTML = ''; bar.hidden = true;
  try {
    const u8 = new Uint8Array(await f.arrayBuffer());
    if (u8[0] === 0xd0 && u8[1] === 0xcf) throw new Error('옛 워드 형식(.doc)은 열지 못합니다. 워드에서 .docx로 다시 저장하세요.');
    if (!(u8[0] === 0x50 && u8[1] === 0x4b)) throw new Error('docx 파일이 아닙니다.');
    status(st, '여는 중…', 'busy');
    await loadScript('/vendor/mammoth.browser.min.js');
    const r = await window.mammoth.convertToHtml({ arrayBuffer: u8.buffer });
    const doc = document.createElement('div'); doc.className = 'docx-doc';
    // 받은 HTML 은 문서 안의 글·표·그림뿐 — 스크립트·이벤트 속성은 걸러서 넣는다
    const tpl = document.createElement('template'); tpl.innerHTML = r.value;
    tpl.content.querySelectorAll('script,iframe,object,embed').forEach((n) => n.remove());
    tpl.content.querySelectorAll('*').forEach((n) => [...n.attributes].forEach((a) => { if (/^on/i.test(a.name) || /^javascript:/i.test(a.value)) n.removeAttribute(a.name); }));
    doc.append(tpl.content);
    view.append(doc);
    bar.hidden = false;
    status(st, `${f.name} 열림. 글꼴·쪽 나눔·머리글은 원본과 다를 수 있습니다.`, 'ok');
  } catch (e) { status(st, e.message || '열지 못했습니다.', 'err'); }
});

$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(view.innerText); status(st, '본문 글자를 복사했습니다.', 'ok'); } catch (_) { status(st, '복사하지 못했습니다.', 'err'); } });
$('#txt').addEventListener('click', () => download(new Blob(['﻿' + view.innerText], { type: 'text/plain;charset=utf-8' }), `${fname}.txt`));
$('#print').addEventListener('click', () => window.print());
