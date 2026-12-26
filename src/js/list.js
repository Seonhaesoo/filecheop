/* 순서를 바꿀 수 있는 파일 목록 — 위·아래·빼기 (회전은 쓰는 쪽에서 켠다) */
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const IC = {
  up: svg('M6 15l6-6 6 6'), down: svg('M6 9l6 6 6-6'),
  rot: svg('M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5'), del: svg('M6 6l12 12M18 6L6 18'),
};

/* 파일 이름이 뒤섞여 들어왔을 때만 나오는 「이름순으로」 단추 — 사진1·사진2·사진10 순서 */
const byName = (a, b) => a.name.localeCompare(b.name, 'ko', { numeric: true });
export function sortBtn(ul, items, render) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn ghost sm pg-sort'; b.textContent = '이름순으로 놓기'; b.hidden = true;
  b.addEventListener('click', () => { items.sort(byName); render(); });
  ul.before(b);
  return () => { b.hidden = !items.some((x, i) => i && byName(items[i - 1], x) > 0); };
}

export function listUI(ul, items, sub, after, opts = {}) {
  const sorted = sortBtn(ul, items, () => render());
  function render() {
    ul.innerHTML = '';
    items.forEach((it, i) => {
      const li = document.createElement('li');
      li.className = 'pg';
      li.innerHTML = `<span class="pg-no">${i + 1}</span>${it.thumb ? `<img alt="" src="${it.thumb}" style="transform:rotate(${it.rot || 0}deg)">` : `<span class="pg-ic">${it.icon || opts.icon || 'PDF'}</span>`}
        <span class="pg-nm"><b></b><small></small></span>
        <span class="pg-bt"><button type="button" data-a="up" title="앞으로" aria-label="앞으로" ${i ? '' : 'disabled'}>${IC.up}</button><button type="button" data-a="down" title="뒤로" aria-label="뒤로" ${i < items.length - 1 ? '' : 'disabled'}>${IC.down}</button>${opts.rotate ? `<button type="button" data-a="rot" title="90° 회전" aria-label="90도 회전">${IC.rot}</button>` : ''}<button type="button" data-a="del" title="빼기" aria-label="빼기">${IC.del}</button></span>`;
      li.querySelector('b').textContent = it.name;
      li.querySelector('small').textContent = sub(it) || '';
      li.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const a = b.dataset.a;
        if (a === 'up') [items[i - 1], items[i]] = [items[i], items[i - 1]];
        if (a === 'down') [items[i + 1], items[i]] = [items[i], items[i + 1]];
        if (a === 'rot') it.rot = ((it.rot || 0) + 90) % 360;
        if (a === 'del') items.splice(i, 1);
        render();
      });
      ul.append(li);
    });
    sorted();
    after();
  }
  return { render };
}
