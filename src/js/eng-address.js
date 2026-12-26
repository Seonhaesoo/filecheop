/* 영문주소 변환 */
import { $, status } from './common.js';
import { convert } from './eng-address-core.js';

const t = $('#ea-t'), out = $('#ea-out'), st = $('#status');
const copy = async (v) => { try { await navigator.clipboard.writeText(v); status(st, '복사했습니다.', 'ok'); } catch (_) { status(st, '복사하지 못했습니다. 글자를 길게 눌러 복사하세요.', 'err'); } };
function run() {
  const v = t.value.trim(); st.hidden = true; out.hidden = true;
  if (!v) return;
  const r = convert(v);
  if (!r.ok) { status(st, '주소를 다 읽지 못했습니다. 시·도부터 건물 번호까지 적어 주세요. 보기: 서울 강남구 강남대로 396', 'err'); if (!r.road) return; }
  out.hidden = false; $('#ea-full').textContent = r.full; $('#ea-loan').hidden = !r.loan; $('#ea-bld').hidden = !r.bld;
  const rows = [['Address 1', r.f.line1], ['Address 2', r.f.line2], ['City', r.f.city], ['State', r.f.state], ['ZIP', r.f.zip || '우편번호를 앞에 적으면 들어갑니다'], ['Country', 'South Korea (Republic of Korea)']];
  $('#ea-f').replaceChildren(...rows.filter((x) => x[1]).map(([k, x]) => { const tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'), b = document.createElement('button'); th.textContent = k; b.type = 'button'; b.className = 'un-b ea-b'; b.textContent = x; b.title = '눌러서 복사'; b.addEventListener('click', () => copy(x)); td.append(b); tr.append(th, td); return tr; }));
}
t.addEventListener('input', run);
$('#ea-ex').addEventListener('click', () => { t.value = '06232 서울특별시 강남구 강남대로 396, 101동 1203호 (역삼동)'; run(); });
$('#ea-copy').addEventListener('click', () => copy($('#ea-full').textContent));
run();
