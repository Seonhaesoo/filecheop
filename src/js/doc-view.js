/* 서류 한 장의 틀(블록 목록)을 화면 미리보기 HTML 로 — 브라우저와 빌드(node)가 함께 쓴다.
 * 블록: { p:'글', sz, b, al:'l|c|r', bf, af, lh } · { gap:pt } · { cols:[비율], rows:[{ h, c:[{ s, hd, b, al, cs, rs, sz, img }] }], sz, nb } */
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const AL = { l: 'left', c: 'center', r: 'right' };
const em = (pt, base = 10) => `${+(pt / base).toFixed(3)}em`;
const txt = (s) => esc(s).replace(/ {2}/g, ' &nbsp;').replace(/\n/g, '<br>');

export function docHtml(blocks) {
  return blocks.map((k) => {
    if (k.gap) return `<div style="height:${em(k.gap)}"></div>`;
    if (k.rows) {
      const t = k.cols.reduce((a, b) => a + b, 0);
      return `<table class="${k.nb ? 'nb' : ''}" style="font-size:${em(k.sz || 10)}"><colgroup>${k.cols.map((c) => `<col style="width:${((c / t) * 100).toFixed(2)}%">`).join('')}</colgroup>${k.rows.map((r) => `<tr style="height:${em(r.h || 22, k.sz || 10)}">${r.c.map((c) => `<td${c.cs > 1 ? ` colspan="${c.cs}"` : ''}${c.rs > 1 ? ` rowspan="${c.rs}"` : ''}${c.hd ? ' class="hd"' : ''} style="text-align:${AL[c.al || (c.hd ? 'c' : 'l')]}${c.top ? ';vertical-align:top' : ''}${c.b || c.hd ? ';font-weight:700' : ''}${c.sz ? `;font-size:${em(c.sz, k.sz || 10)}` : ''}">${c.img ? `<img src="${c.img.url}" alt="">` : txt(c.s) || '&nbsp;'}</td>`).join('')}</tr>`).join('')}</table>`;
    }
    const sz = k.sz || 11;
    return `<p style="font-size:${em(sz)};text-align:${AL[k.al || 'l']};line-height:${k.lh || 1.7}${k.b ? ';font-weight:700' : ''};margin:${em(k.bf || 0, sz)} 0 ${em(k.af || 0, sz)}">${txt(k.p) || '&nbsp;'}</p>`;
  }).join('');
}
