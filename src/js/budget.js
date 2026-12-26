/* 엑셀 가계부 — 기록 한 장에 적으면 달마다·항목마다 합쳐 주는 xlsx 를 만든다. 수식과 서식을 직접 쓴다. 인쇄용 PDF 도 */
import { $, $$, status, download } from './common.js';
import { newEntry, writeZip } from './zipio.js';

export const SETS = {
  single: ['1인 가구', '월급, 부수입, 기타 수입', '월세·관리비, 식비, 외식·배달, 교통, 통신, 생활용품, 옷·미용, 병원·약, 구독, 모임·취미, 저축, 기타'],
  couple: ['부부', '남편 월급, 아내 월급, 기타 수입', '대출·월세, 관리비·공과금, 식비, 외식·배달, 교통·차, 통신, 생활용품, 옷·미용, 병원·약, 보험, 경조사·부모님, 저축, 기타'],
  family: ['아이 있는 집', '월급, 배우자 월급, 아동수당, 기타 수입', '대출·월세, 관리비·공과금, 식비, 외식·배달, 교통·차, 통신, 육아·교육, 생활용품, 옷·미용, 병원·약, 보험, 경조사·부모님, 저축, 기타'],
  shop: ['작은 가게', '카드 매출, 현금 매출, 배달 매출, 기타 수입', '재료비, 임차료, 인건비, 공과금, 배달 수수료, 카드 수수료, 소모품, 광고, 세금, 기타'],
};
if (typeof document !== 'undefined') start();
function start() {
  const st = $('#status'), split = (id) => [...new Set($(id).value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean))].slice(0, 20);
  const fill = (k) => { $('#bg-in').value = SETS[k][1]; $('#bg-out').value = SETS[k][2]; };
  $$('input[name=bgset]').forEach((r) => r.addEventListener('change', () => fill(r.value)));
  $('#bg-year').value = new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear();
  const opts = () => { const y = Math.round(+$('#bg-year').value); if (!(y >= 2000 && y <= 2100)) throw new Error('연도를 네 자리로 적으세요.'); const ins = split('#bg-in'), outs = split('#bg-out'); if (!ins.length || !outs.length) throw new Error('수입과 지출 항목을 하나 이상 적으세요.'); return { y, ins, outs }; };
  $('#bg-xlsx').addEventListener('click', async () => { try { const o = opts(); download(await workbook(o), `${o.y}년_가계부.xlsx`); status(st, `${o.y}년 가계부를 저장했습니다. 「기록」 시트에 적으면 「월별」 시트가 계산됩니다.`, 'ok'); } catch (e) { console.error(e); status(st, /[가-힣]/.test(e.message || '') ? e.message : '만들지 못했습니다.', 'err'); } });
  $('#bg-pdf').addEventListener('click', async () => {
    try {
      const o = opts(), H = (s) => ({ s, hd: 1 }), V = (s = '') => ({ s, al: 'c' }), out = await import('./doc-out.js'); status(st, 'PDF 만드는 중…', 'busy');
      const n = Math.max(o.ins.length, o.outs.length), pick = [[1, '이번 달'], [12, '열두 달']][$('#bg-12').checked ? 1 : 0][0], blocks = [];
      for (let m = 1; m <= pick; m++) {
        const label = pick === 12 ? `${m}월` : '      월';
        blocks.push({ p: `${o.y}년 ${label} 가계부`, sz: 20, b: 1, al: 'c', lh: 1.4, af: 10 }, { sz: 9.5, cols: [20, 15, 15, 20, 15, 15], rows: [{ h: 21, c: ['수입 항목', '예산', '실제', '지출 항목', '예산', '실제'].map(H) }, ...Array.from({ length: n }, (_, i) => ({ h: 20, c: [V(o.ins[i] || ''), V(), V(), V(o.outs[i] || ''), V(), V()] })), { h: 22, c: [H('수입 합계'), V(), V(), H('지출 합계'), V(), V()] }] }, { gap: 10 },
          { sz: 9.5, cols: [11, 17, 40, 16, 16], rows: [{ h: 21, c: ['날짜', '항목', '내용', '들어온 돈', '나간 돈'].map(H) }, ...Array.from({ length: Math.max(8, Math.floor((600 - n * 20) / 20)) }, () => ({ h: 20, c: [V('/'), V(), V(), V(), V()] }))] });
        if (m < pick) blocks.push({ brk: 1, gap: 2000 });
      }
      // 쪽 나눔 — 달마다 따로 만들어 붙인다
      const { PDFDocument } = await (await import('./common.js')).pdflib(), all = await PDFDocument.create(); let cur = [];
      for (const b of [...blocks, { brk: 1 }]) { if (!b.brk) { cur.push(b); continue; } const r = await out.toPdf(cur, '가계부', () => {}), d = await PDFDocument.load(await r.blob.arrayBuffer()); (await all.copyPages(d, d.getPageIndices())).forEach((p) => all.addPage(p)); cur = []; }
      all.setTitle(`${o.y}년 가계부`); download(new Blob([await all.save()], { type: 'application/pdf' }), `${o.y}년_가계부_인쇄용.pdf`); status(st, `인쇄용 ${all.getPageCount()}쪽을 저장했습니다.`, 'ok');
    } catch (e) { console.error(e); status(st, /[가-힣]/.test(e.message || '') ? e.message : '만들지 못했습니다.', 'err'); }
  });
}

const X = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const col = (i) => { let s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };
/* 서식 번호: 0 기본 1 머리 2 돈 3 날짜 4 합계 돈 5 제목 6 항목 이름 7 적는 칸 8 적는 돈 9 합계 이름 10 % 11 안내 */
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0;[Red]-#,##0;&quot;-&quot;"/><numFmt numFmtId="165" formatCode="m&quot;/&quot;d"/></numFmts><fonts count="4"><font><sz val="10"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><name val="맑은 고딕"/></font><font><b/><sz val="16"/><name val="맑은 고딕"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF14213D"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF4CC"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF1F3F7"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FFD0D4DC"/></left><right style="thin"><color rgb="FFD0D4DC"/></right><top style="thin"><color rgb="FFD0D4DC"/></top><bottom style="thin"><color rgb="FFD0D4DC"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="12">${[[0, 0, 0, 0], [0, 1, 2, 1, 'c'], [164, 0, 0, 1], [165, 0, 0, 1, 'c'], [164, 2, 3, 1], [0, 3, 0, 0], [0, 0, 4, 1], [0, 0, 0, 1], [164, 0, 0, 1], [0, 2, 3, 1], [9, 0, 0, 1, 'c'], [0, 0, 0, 0]].map(([n, f, l, b, a]) => `<xf numFmtId="${n}" fontId="${f}" fillId="${l}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${a ? ' horizontal="center"' : ''}/></xf>`).join('')}</cellXfs></styleSheet>`;
const sheet = (rows, { widths, freeze, dv = '', merges = [], land = 0 }) => {
  const body = rows.map((r, i) => (r ? `<row r="${i + 1}"${r.h ? ` ht="${r.h}" customHeight="1"` : ''}>${r.map((c, j) => { if (c === null) return ''; const [v, s = 0, k] = Array.isArray(c) ? c : [c], ref = `${col(j)}${i + 1}`; if (v === '' || v === undefined) return `<c r="${ref}" s="${s}"/>`; if (typeof v === 'number') return `<c r="${ref}" s="${s}"><v>${v}</v></c>`; if (v[0] === '=' && k !== undefined) return `<c r="${ref}" s="${s}" t="str"><f>${X(v.slice(1))}</f><v>${X(k)}</v></c>`; if (v[0] === '=') return `<c r="${ref}" s="${s}"><f>${X(v.slice(1))}</f><v>0</v></c>`; return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; }).join('')}</row>` : '')).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0">${freeze ? `<pane${freeze[0] ? ` xSplit="${freeze[0]}"` : ''} ySplit="${freeze[1]}" topLeftCell="${col(freeze[0])}${freeze[1] + 1}" activePane="${freeze[0] ? 'bottomRight' : 'bottomLeft'}" state="frozen"/>` : ''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}${dv}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${land ? 'landscape' : 'portrait'}" fitToHeight="0"/></worksheet>`;
};
const serial = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5);
export async function workbook({ y, ins, outs, sample = [] }) {
  const ROWS = 3000, last = ROWS + 3, nI = ins.length, nO = outs.length;
  /* 기록 */
  const log = [[[`${y}년 가계부 기록`, 5]], [['날짜는 1/5처럼 적고, 구분과 항목은 칸을 누르면 고를 수 있습니다. 줄 순서는 상관없습니다.', 11]], ['날짜', '구분', '항목', '내용', '금액', '낸 방법'].map((s) => [s, 1])];
  for (let i = 0; i < 400 || i < sample.length; i++) { const s = sample[i]; log.push(s ? [[serial(y, s[0], s[1]), 3], [s[2], 7], [s[3], 7], [s[4], 7], [s[5], 8], [s[6], 7]] : [['', 3], ['', 7], ['', 7], ['', 7], ['', 8], ['', 7]]); }
  const q = (a, b) => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="목록에 없습니다" error="목록에서 고르세요. 항목은 「항목·예산」 시트에서 바꿉니다." sqref="${a}"><formula1>${X(b)}</formula1></dataValidation>`;
  const dv = `<dataValidations count="3">${q(`B4:B${last}`, '"수입,지출"')}${q(`C4:C${last}`, `IF($B4="수입",'항목·예산'!$A$4:$A$${3 + nI},'항목·예산'!$D$4:$D$${3 + nO})`)}${q(`F4:F${last}`, '"카드,현금,이체,자동이체"').replace(' showErrorMessage="1"', '')}</dataValidations>`;
  /* 항목·예산 */
  const set = [[['항목과 한 달 예산', 5]], [['이름을 바꾸면 「월별」 시트도 따라 바뀝니다. 이미 적은 기록의 항목 이름은 함께 고치세요.', 11]], [['수입 항목', 1], ['한 달 예산', 1], null, ['지출 항목', 1], ['한 달 예산', 1]]];
  for (let i = 0; i < Math.max(nI, nO); i++) set.push([i < nI ? [ins[i], 7] : null, i < nI ? ['', 8] : null, null, i < nO ? [outs[i], 7] : null, i < nO ? ['', 8] : null]);
  /* 월별 */
  const L = '기록!', rng = (c) => `${L}$${c}$4:$${c}$${last}`, B = "'항목·예산'!";
  const cell = (kind, r, m) => `=SUMIFS(${rng('E')},${rng('B')},"${kind}",${rng('C')},$A${r},${rng('A')},">="&DATE(${y},${m},1),${rng('A')},"<"&DATE(${y},${m + 1},1))`;
  const mon = [[[`${y}년 월별 합계`, 5]], [['적지 않아도 됩니다. 「기록」 시트를 보고 저절로 계산합니다.', 11]], [['항목', 1], ...Array.from({ length: 12 }, (_, i) => [`${i + 1}월`, 1]), ['한 해 합계', 1], ['한 해 예산', 1], ['쓴 비율', 1]]];
  const block = (kind, n, name) => { const first = mon.length + 1; for (let i = 0; i < n; i++) { const r = mon.length + 1; mon.push([[`=${B}$${name}$${4 + i}&""`, 6, (name === 'A' ? ins : outs)[i]], ...Array.from({ length: 12 }, (_, m) => [cell(kind, r, m + 1), 2]), [`=SUM(B${r}:M${r})`, 2], [`=${B}$${name === 'A' ? 'B' : 'E'}$${4 + i}*12`, 2], [`=IF(O${r}=0,"",N${r}/O${r})`, 10, '']]); } const t = mon.length + 1; mon.push([[`${kind} 합계`, 9], ...Array.from({ length: 14 }, (_, k) => [`=SUM(${col(k + 1)}${first}:${col(k + 1)}${t - 1})`, 4]), [`=IF(O${t}=0,"",N${t}/O${t})`, 10, '']]); return t; };
  const tI = block('수입', nI, 'A'); mon.push([]); const tO = block('지출', nO, 'D'); mon.push([]);
  const rr = mon.length + 1; mon.push([['남은 돈', 9], ...Array.from({ length: 13 }, (_, k) => [`=${col(k + 1)}${tI}-${col(k + 1)}${tO}`, 4])]);
  mon.push([['쌓인 돈', 9], ...Array.from({ length: 12 }, (_, k) => [`=SUM($B$${rr}:${col(k + 1)}$${rr})`, 4])]);
  const files = [['기록', sheet(log, { widths: [9, 9, 17, 34, 14, 11], freeze: [0, 3], dv })], ['월별', sheet(mon, { widths: [17, ...Array(12).fill(11), 13, 13, 9], freeze: [1, 3], land: 1 })], ['항목·예산', sheet(set, { widths: [20, 14, 4, 20, 14], freeze: [0, 3] })]];
  const P = 'http://schemas.openxmlformats.org/package/2006', O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', S = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', en = (s) => new TextEncoder().encode(s), es = [];
  for (const [n, t] of [
    ['[Content_Types].xml', `${head}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${S}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${S}styles+xml"/>${files.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${S}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${head}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${head}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${O}"><sheets>${files.map(([n], i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${head}<Relationships xmlns="${P}/relationships">${files.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${O}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId9" Type="${O}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', STYLES], ...files.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
  ]) es.push(await newEntry(n, en(t)));
  return writeZip(es, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
