/* PPT 템플릿 만들기 — 모양·색·목차로 pptx를 만든다. 자리표시자가 든 진짜 레이아웃이라 파워포인트에서 쪽을 더하고 색을 한 번에 바꿀 수 있다 */
import { $, $$, status, download } from './common.js';
import { newEntry, writeZip } from './zipio.js';

const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value, st = $('#status'), box = $('#pt-view'), W = 1280, H = 720, E = 9525;
const PAL = { navy: ['1F3A68', 'E8A33D', 'EEF2F8'], green: ['2F6B52', 'E0B04A', 'EDF4EF'], wine: ['7A2E3A', 'D99A6C', 'F8EFEE'], sky: ['2B7DB8', 'F28C5A', 'EAF4FA'], purple: ['5B4B8A', 'E7A6B8', 'F2EFF8'], gray: ['333A45', '8E9AAB', 'F1F2F4'] };
/* 색 이름: dk 진한 글, wh 흰색, a1 주색, a2 덧색, bg 옅은 바탕, mu 흐린 글 */
const SCH = { dk: 'tx1', wh: 'bg1', a1: 'accent1', a2: 'accent2', bg: 'bg2', mu: 'tx2' }, TXT = { dk: '222831', wh: 'FFFFFF', mu: '5F6875' };
const hex = (c) => { const p = PAL[val('ptc')]; return `#${{ a1: p[0], a2: p[1], bg: p[2] }[c] || TXT[c]}`; };
const R = (x, y, w, h, c, s = 'rect') => ({ x, y, w, h, c, s }), T = (k, idx, x, y, w, h, z, o = {}) => ({ k, idx, x, y, w, h, z, c: 'dk', ...o });

/* 모양마다 표지·본문 꾸밈 */
const LOOK = {
  band: { cover: [R(0, 0, 440, H, 'a1'), R(440, 0, 14, H, 'a2')], ct: T('ctrTitle', 0, 520, 210, 690, 170, 50, { b: 1, v: 'b' }), cs: T('subTitle', 1, 520, 400, 690, 110, 22, { c: 'mu' }), page: [R(0, 0, 26, H, 'a1'), R(26, 0, 6, H, 'a2')], tx: 84, ty: 44, tc: 'dk' },
  line: { cover: [R(90, 330, 90, 8, 'a1')], ct: T('ctrTitle', 0, 90, 140, 1100, 170, 54, { b: 1, v: 'b' }), cs: T('subTitle', 1, 90, 370, 1100, 110, 22, { c: 'mu' }), page: [R(70, 132, 1140, 3, 'a1'), R(70, 128, 120, 10, 'a1')], tx: 70, ty: 40, tc: 'dk' },
  block: { cover: [R(0, 0, W, H, 'a1'), R(90, 470, 1100, 3, 'a2')], ct: T('ctrTitle', 0, 90, 220, 1100, 220, 56, { b: 1, v: 'b', c: 'wh' }), cs: T('subTitle', 1, 90, 495, 1100, 100, 22, { c: 'wh' }), page: [R(0, 0, W, 116, 'a1')], tx: 70, ty: 18, tc: 'wh' },
  round: { cover: [R(0, 0, W, H, 'bg'), R(850, -170, 620, 620, 'a1', 'ellipse'), R(1010, 400, 220, 220, 'a2', 'ellipse'), R(780, 330, 90, 90, 'a1', 'ellipse')], ct: T('ctrTitle', 0, 90, 230, 700, 190, 50, { b: 1, v: 'b' }), cs: T('subTitle', 1, 90, 440, 700, 100, 22, { c: 'mu' }), page: [R(1130, -90, 230, 230, 'bg', 'ellipse'), R(70, 60, 34, 34, 'a1', 'ellipse'), R(92, 82, 18, 18, 'a2', 'ellipse')], tx: 128, ty: 34, tc: 'dk' },
};
const NAMES = { cover: '표지', toc: '차례', body: '제목과 글', two: '두 칸 비교', card: '세 가지', pic: '사진과 글', sec: '사이 표지', end: '마침' };
function layouts() {
  const L = LOOK[val('pts')], X = 70, tt = () => T('title', 0, L.tx, L.ty, 1200 - L.tx, 80, 32, { b: 1, v: 'ctr', c: L.tc }), B = (idx, x, y, w, h, z = 20, o = {}) => T('body', idx, x, y, w, h, z, { bu: 1, ...o }), dark = val('pts') === 'block', x0 = val('pts') === 'band' ? 84 : X, w0 = 1210 - x0, half = (w0 - 40) / 2, th = (w0 - 60) / 3;
  return {
    cover: { sh: L.cover, ph: [L.ct, L.cs] },
    toc: { sh: L.page, ph: [tt(), B(1, x0 + 30, 180, w0 - 60, 460, 26, { bu: 0, num: 1, sp: 1 })] },
    body: { sh: L.page, ph: [tt(), B(1, x0, 175, w0, 470, 24, { sp: 1 })] },
    two: { sh: [...L.page, R(x0, 180, half, 56, 'a1'), R(x0 + half + 40, 180, half, 56, 'a2')], ph: [tt(), T('body', 11, x0, 180, half, 56, 22, { b: 1, al: 'ctr', v: 'ctr', c: 'wh' }), B(12, x0, 256, half, 390), T('body', 13, x0 + half + 40, 180, half, 56, 22, { b: 1, al: 'ctr', v: 'ctr', c: 'dk' }), B(14, x0 + half + 40, 256, half, 390)] },
    card: { sh: [...L.page, ...[0, 1, 2].flatMap((i) => [R(x0 + i * (th + 30), 185, th, 440, 'bg'), R(x0 + i * (th + 30), 185, th, 8, i === 1 ? 'a2' : 'a1')])], ph: [tt(), ...[0, 1, 2].flatMap((i) => [T('body', 11 + i * 2, x0 + i * (th + 30) + 20, 215, th - 40, 70, 24, { b: 1, al: 'ctr', v: 'ctr', c: 'a1' }), T('body', 12 + i * 2, x0 + i * (th + 30) + 24, 300, th - 48, 300, 18, { al: 'ctr' })])] },
    pic: { sh: L.page, ph: [tt(), T('pic', 11, x0, 180, half + 40, 460, 16, { c: 'mu' }), B(12, x0 + half + 80, 180, half - 40, 460, 20, { sp: 1 })] },
    sec: { sh: [R(0, 0, W, H, dark ? 'bg' : 'a1'), R(90, 400, 90, 8, 'a2')], ph: [T('title', 0, 90, 210, 1100, 170, 46, { b: 1, v: 'b', c: dark ? 'a1' : 'wh' }), T('body', 1, 90, 430, 1100, 90, 22, { c: dark ? 'mu' : 'wh' })] },
    end: { sh: L.cover, ph: [{ ...L.ct, k: 'title' }, { ...L.cs, k: 'body', idx: 1 }] },
  };
}
function deck() {
  const t = $('#pt-t').value.trim() || '발표 제목', s = $('#pt-s').value.trim(), items = $('#pt-toc').value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 12), sec = $('#pt-sec').checked, kinds = ['body', 'two', 'card', 'pic'];
  const D = [['cover', { 0: t, 1: s }]]; if (items.length) D.push(['toc', { 0: '차례', 1: items.join('\n') }]);
  const fill = { body: { 1: '가장 하고 싶은 말을 한 줄로 적습니다\n그 까닭이나 근거를 적습니다\n숫자나 사례를 하나 듭니다' }, two: { 11: '지금', 12: '지금 모습을 적습니다\n불편한 점을 적습니다', 13: '바꾼 뒤', 14: '달라지는 점을 적습니다\n얼마나 나아지는지 적습니다' }, card: { 11: '첫째', 12: '짧은 설명을\n두세 줄로 적습니다', 13: '둘째', 14: '짧은 설명을\n두세 줄로 적습니다', 15: '셋째', 16: '짧은 설명을\n두세 줄로 적습니다' }, pic: { 11: '', 12: '사진에서 볼 것을 적습니다\n출처를 함께 적습니다' } };
  (items.length ? items : ['내용']).forEach((it, i) => { if (sec) D.push(['sec', { 0: it, 1: `${i + 1}` }]); const k = kinds[i % 4]; D.push([k, { 0: it, ...fill[k] }]); });
  D.push(['end', { 0: '감사합니다', 1: s }]); return D;
}

/* 미리보기 */
function lines(cx, t, w) { const o = []; for (const p of t.split('\n')) { let l = ''; for (const c of p.split(/(?<=\s)/)) { if (l && cx.measureText(l + c).width > w) { o.push(l); l = c; } else l += c; } o.push(l); } return o; }
function paint(cv, [k, tx], L) {
  const cx = cv.getContext('2d'); cv.width = 640; cv.height = 360; cx.scale(0.5, 0.5); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
  for (const r of L[k].sh) { cx.fillStyle = hex(r.c); if (r.s === 'ellipse') { cx.beginPath(); cx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, 7); cx.fill(); } else cx.fillRect(r.x, r.y, r.w, r.h); }
  for (const p of L[k].ph) {
    if (p.k === 'pic') { cx.fillStyle = '#d9dee7'; cx.fillRect(p.x, p.y, p.w, p.h); cx.fillStyle = '#5F6875'; cx.font = '600 26px Pretendard, "Malgun Gothic", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('사진 넣는 자리', p.x + p.w / 2, p.y + p.h / 2); continue; }
    const s = p.z * 4 / 3, lh = s * (p.sp ? 1.75 : 1.3), ind = p.bu ? 28 : p.num ? 52 : 0; cx.font = `${p.b ? 800 : 500} ${s}px Pretendard, "Malgun Gothic", sans-serif`; cx.fillStyle = hex(p.c); cx.textBaseline = 'middle'; cx.textAlign = p.al === 'ctr' ? 'center' : 'left';
    const src = (tx[p.idx] || '').split('\n'), rows = []; src.forEach((q, i) => lines(cx, q, p.w - 20 - ind).forEach((l, j) => rows.push([l, j ? '' : p.bu ? '•' : p.num ? `${i + 1}.` : '']))); if (!tx[p.idx]) continue;
    const hh = rows.length * lh; let y = p.v === 'b' ? p.y + p.h - hh - 5 : p.v === 'ctr' ? p.y + (p.h - hh) / 2 : p.y + 5;
    for (const [l, m] of rows) { if (m) cx.fillText(m, p.x + 10, y + lh / 2); cx.fillText(l, p.al === 'ctr' ? p.x + p.w / 2 : p.x + 10 + ind, y + lh / 2); y += lh; }
  }
}
function draw() { const L = layouts(), D = deck(); box.innerHTML = ''; D.forEach((d, i) => { const f = document.createElement('figure'), c = document.createElement('canvas'), n = document.createElement('figcaption'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${i + 1}쪽 ${NAMES[d[0]]}`); paint(c, d, L); n.textContent = `${i + 1}. ${NAMES[d[0]]}`; f.append(c, n); box.append(f); }); $('#pt-info').textContent = `${D.length}쪽`; }

/* pptx */
const X = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u001f]/g, ' ');
export async function build() {
  const enc = (s) => new TextEncoder().encode(s), HD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006', CTP = 'application/vnd.openxmlformats-officedocument.presentationml.';
  const NS = `xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${O}" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"`, es = [], add = async (n, d) => es.push(await newEntry(n, enc(HD + d)));
  const grp = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  const xf = (e) => `<a:xfrm><a:off x="${Math.round(e.x * E)}" y="${Math.round(e.y * E)}"/><a:ext cx="${Math.round(e.w * E)}" cy="${Math.round(e.h * E)}"/></a:xfrm>`, fill = (c) => `<a:solidFill><a:schemeClr val="${SCH[c]}"/></a:solidFill>`;
  const deco = (r, id) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="꾸밈 ${id}"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>${xf(r)}<a:prstGeom prst="${r.s}"><a:avLst/></a:prstGeom>${fill(r.c)}<a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
  const phx = (p) => `<p:ph type="${p.k}"${p.idx ? ` idx="${p.idx}"` : ''}/>`, label = (p) => ({ ctrTitle: '제목', title: '제목', subTitle: '작은 제목', pic: '그림' }[p.k] || '글');
  const lvl = (p) => `<a:lvl1pPr marL="${p.bu ? 285750 : p.num ? 514350 : 0}" indent="${p.bu ? -285750 : p.num ? -514350 : 0}" algn="${p.al || 'l'}">${p.sp ? '<a:lnSpc><a:spcPct val="130000"/></a:lnSpc>' : '<a:lnSpc><a:spcPct val="100000"/></a:lnSpc>'}<a:spcBef><a:spcPts val="${p.sp ? 600 : p.bu ? 400 : 0}"/></a:spcBef>${p.bu ? '<a:buFont typeface="Arial"/><a:buChar char="•"/>' : p.num ? '<a:buFont typeface="+mj-lt"/><a:buAutoNum type="arabicPeriod"/>' : '<a:buNone/>'}<a:defRPr sz="${p.z * 100}" b="${p.b ? 1 : 0}">${fill(p.c)}</a:defRPr></a:lvl1pPr>`;
  const para = (t) => (t ? `<a:p><a:r><a:rPr lang="ko-KR" altLang="en-US"/><a:t>${X(t)}</a:t></a:r></a:p>` : '<a:p><a:endParaRPr lang="ko-KR" altLang="en-US"/></a:p>');
  const phL = (p, id) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${label(p)} ${id}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr>${phx(p)}</p:nvPr></p:nvSpPr><p:spPr>${xf(p)}${p.k === 'pic' ? `${fill('bg')}` : ''}</p:spPr><p:txBody><a:bodyPr lIns="95250" tIns="47625" rIns="95250" bIns="47625" anchor="${p.v || 't'}"><a:normAutofit/></a:bodyPr><a:lstStyle>${lvl(p)}</a:lstStyle>${para(p.k === 'pic' ? '사진을 넣으세요' : `${label(p)}을 적으세요`.replace('글을', '내용을'))}</p:txBody></p:sp>`;
  const phS = (p, t, id) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${label(p)} ${id}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr>${phx(p)}</p:nvPr></p:nvSpPr><p:spPr/>${p.k === 'pic' ? '' : `<p:txBody><a:bodyPr/><a:lstStyle/>${(t || '').split('\n').map(para).join('')}</p:txBody>`}</p:sp>`;
  const L = layouts(), D = deck(), K = Object.keys(L), n = D.length, over = (p, t) => `<Override PartName="${p}" ContentType="${t}"/>`, rel = (i, t, g) => `<Relationship Id="rId${i}" Type="${O}/${t}" Target="${g}"/>`, rels = (s) => `<Relationships xmlns="${PK}/relationships">${s}</Relationships>`;
  await add('[Content_Types].xml', `<Types xmlns="${PK}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${over('/ppt/presentation.xml', `${CTP}presentation.main+xml`)}${over('/ppt/slideMasters/slideMaster1.xml', `${CTP}slideMaster+xml`)}${K.map((_, i) => over(`/ppt/slideLayouts/slideLayout${i + 1}.xml`, `${CTP}slideLayout+xml`)).join('')}${D.map((_, i) => over(`/ppt/slides/slide${i + 1}.xml`, `${CTP}slide+xml`)).join('')}${over('/ppt/theme/theme1.xml', 'application/vnd.openxmlformats-officedocument.theme+xml')}</Types>`);
  await add('_rels/.rels', rels(rel(1, 'officeDocument', 'ppt/presentation.xml')));
  await add('ppt/presentation.xml', `<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${D.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${W * E}" cy="${H * E}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  await add('ppt/_rels/presentation.xml.rels', rels(rel(1, 'slideMaster', 'slideMasters/slideMaster1.xml') + rel(2, 'theme', 'theme/theme1.xml') + D.map((_, i) => rel(i + 3, 'slide', `slides/slide${i + 1}.xml`)).join('')));
  const mt = T('title', 0, 70, 40, 1140, 80, 32, { b: 1, v: 'ctr' }), mb = T('body', 1, 70, 175, 1140, 470, 24, { bu: 1, sp: 1 }), five = (z, bu) => [1, 2, 3, 4, 5].map((i) => `<a:lvl${i}pPr marL="${bu ? 285750 + (i - 1) * 342900 : 0}" indent="${bu ? -285750 : 0}" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="1" hangingPunct="1"><a:spcBef><a:spcPts val="600"/></a:spcBef>${bu ? '<a:buFont typeface="Arial"/><a:buChar char="•"/>' : '<a:buNone/>'}<a:defRPr sz="${(z - (i - 1) * 2) * 100}" kern="1200">${fill('dk')}<a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl${i}pPr>`).join('');
  await add('ppt/slideMasters/slideMaster1.xml', `<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr>${fill('wh')}<a:effectLst/></p:bgPr></p:bg><p:spTree>${grp}${phL(mt, 2)}${phL(mb, 3)}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst>${K.map((_, i) => `<p:sldLayoutId id="${2147483649 + i}" r:id="rId${i + 1}"/>`).join('')}</p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="1" hangingPunct="1"><a:spcBef><a:spcPct val="0"/></a:spcBef><a:buNone/><a:defRPr sz="3200" b="1" kern="1200">${fill('dk')}<a:latin typeface="+mj-lt"/><a:ea typeface="+mj-ea"/><a:cs typeface="+mj-cs"/></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle>${five(24, 1)}</p:bodyStyle><p:otherStyle>${five(18, 0)}</p:otherStyle></p:txStyles></p:sldMaster>`);
  await add('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels(K.map((_, i) => rel(i + 1, 'slideLayout', `../slideLayouts/slideLayout${i + 1}.xml`)).join('') + rel(K.length + 1, 'theme', '../theme/theme1.xml')));
  for (const [i, k] of K.entries()) { let id = 2; await add(`ppt/slideLayouts/slideLayout${i + 1}.xml`, `<p:sldLayout ${NS}${k === 'cover' ? ' type="title"' : ''} preserve="1" userDrawn="1"><p:cSld name="${NAMES[k]}"><p:spTree>${grp}${L[k].sh.map((r) => deco(r, id++)).join('')}${L[k].ph.map((p) => phL(p, id++)).join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`); await add(`ppt/slideLayouts/_rels/slideLayout${i + 1}.xml.rels`, rels(rel(1, 'slideMaster', '../slideMasters/slideMaster1.xml'))); }
  for (let i = 0; i < n; i++) { const [k, t] = D[i]; await add(`ppt/slides/slide${i + 1}.xml`, `<p:sld ${NS}><p:cSld><p:spTree>${grp}${L[k].ph.map((p, j) => phS(p, t[p.idx], j + 2)).join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`); await add(`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels(rel(1, 'slideLayout', `../slideLayouts/slideLayout${K.indexOf(k) + 1}.xml`))); }
  const p = PAL[val('ptc')], clr = [['dk1', TXT.dk], ['lt1', 'FFFFFF'], ['dk2', TXT.mu], ['lt2', p[2]], ['accent1', p[0]], ['accent2', p[1]], ['accent3', '5B8C7B'], ['accent4', 'C46A4A'], ['accent5', '6C7A93'], ['accent6', 'A58BB5'], ['hlink', p[0]], ['folHlink', '6C7A93']], fnt = '<a:latin typeface="맑은 고딕"/><a:ea typeface="맑은 고딕"/><a:cs typeface=""/>', fl = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', ln = `<a:ln w="9525">${fl}</a:ln>`, ef = '<a:effectStyle><a:effectLst/></a:effectStyle>';
  await add('ppt/theme/theme1.xml', `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="파일첩"><a:themeElements><a:clrScheme name="파일첩">${clr.map(([k, c]) => `<a:${k}><a:srgbClr val="${c}"/></a:${k}>`).join('')}</a:clrScheme><a:fontScheme name="맑은 고딕"><a:majorFont>${fnt}</a:majorFont><a:minorFont>${fnt}</a:minorFont></a:fontScheme><a:fmtScheme name="기본"><a:fillStyleLst>${fl.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${ln.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${ef.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fl.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`);
  return writeZip(es, `${CTP}presentation`);
}
$$('input[name^=pt]').forEach((r) => r.addEventListener('change', draw)); ['#pt-t', '#pt-s', '#pt-toc', '#pt-sec'].forEach((s) => $(s).addEventListener('input', draw));
$('#pt-go').addEventListener('click', async () => { try { download(await build(), `${($('#pt-t').value.trim() || '발표자료').replace(/[\\/:*?"<>|]/g, ' ')}.pptx`); status(st, '저장했습니다. 파워포인트나 한쇼, 구글 슬라이드에서 여세요.', 'ok'); } catch (_) { status(st, '만들지 못했습니다. 브라우저를 새 판으로 올린 뒤 다시 해 보세요.', 'err'); } });
draw(); document.fonts?.ready.then(draw);
