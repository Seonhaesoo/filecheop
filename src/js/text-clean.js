/* 글 정리 — PDF에서 복사한 끊긴 줄 잇기, 빈칸·빈 줄·중복 줄 정리, 정렬, 번호, 찾아 바꾸기. 고치는 즉시 아래에 보인다 */
import { $, $$, download } from './common.js';

const src = $('#src'), out = $('#out');
const on = (id) => $('#' + id).checked;

/* 끊긴 줄 잇기 — 빈 줄은 문단 경계로 두고, 문장이 안 끝난 줄만 다음 줄과 잇는다 */
export function joinLines(t) {
  const paras = t.split(/\n(?:[ \t]*\n)+/).filter((x) => x.trim());
  return paras.map((p) => {
    const ls = p.split('\n').map((l) => l.trim()).filter(Boolean);
    let s = '';
    for (const l of ls) {
      if (!s) { s = l; continue; }
      // 글머리(•, -, 1., ①, 가.)로 시작하는 줄은 새 줄로 둔다
      if (/^([•·\-*▪■□○●◦※]|\d{1,2}[.)]\s|[①-⑳]|[가-하][.)]\s)/.test(l)) { s += '\n' + l; continue; }
      if (/[a-z]-$/i.test(s) && /^[a-z]/.test(l)) s = s.slice(0, -1) + l; // 영어 낱말 하이픈
      else s += ' ' + l;
    }
    return s;
  }).join('\n\n');
}

export function clean(t, o) {
  t = t.replace(/\r\n?/g, '\n').replace(/ /g, ' ');
  if (o.zw) t = t.replace(/[​-‍﻿]/g, '');
  if (o.full) t = t.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, ' ');
  if (o.join) t = joinLines(t);
  let ls = t.split('\n');
  if (o.trim) ls = ls.map((l) => l.trim());
  if (o.space) ls = ls.map((l) => l.replace(/[ \t]{2,}/g, ' '));
  if (o.bullet) ls = ls.map((l) => l.replace(/^\s*([•·\-*▪■□○●◦※►▶]|\(?\d{1,3}[.)]|[①-⑳]|[가-하][.)])\s*/, ''));
  if (o.blank) ls = ls.filter((l) => l.trim());
  else if (o.blank2) ls = ls.filter((l, i) => l.trim() || (i > 0 && ls[i - 1].trim()));
  if (o.dedupe) { const seen = new Set(); ls = ls.filter((l) => { const k = l.trim(); if (!k) return true; if (seen.has(k)) return false; seen.add(k); return true; }); }
  if (o.sort === 'asc') ls.sort((a, b) => a.localeCompare(b, 'ko', { numeric: true }));
  if (o.sort === 'desc') ls.sort((a, b) => b.localeCompare(a, 'ko', { numeric: true }));
  if (o.sort === 'rev') ls.reverse();
  if (o.find) {
    let re = null;
    try { re = o.regex ? new RegExp(o.find, 'g') : new RegExp(o.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'); } catch (_) { re = null; }
    if (re) ls = ls.join('\n').replace(re, ((r) => () => r)(o.repl.replace(/\\n/g, '\n'))).split('\n');
  }
  let n = 0;
  if (o.pre || o.post || o.num) ls = ls.map((l) => (l.trim() ? `${o.num ? `${++n}. ` : ''}${o.pre}${l}${o.post}` : l));
  return ls.join('\n');
}

function opts() {
  return {
    join: on('join'), trim: on('trim'), space: on('space'), blank: on('blank'), blank2: on('blank2'), dedupe: on('dedupe'),
    bullet: on('bullet'), zw: true, full: on('full'), num: on('num'),
    sort: $$('input[name=sort]').find((r) => r.checked).value,
    find: $('#fnd').value, repl: $('#repl').value, regex: on('regex'),
    pre: $('#pre').value, post: $('#post').value,
  };
}

const stat = (t) => { const ls = t ? t.split('\n') : []; return `${ls.length}줄 · ${t.length.toLocaleString()}자`; };
function run() {
  out.value = clean(src.value, opts());
  $('#s-in').textContent = stat(src.value);
  $('#s-out').textContent = stat(out.value);
}
$$('#tc input, #tc select').forEach((el) => el.addEventListener('input', run));
src.addEventListener('input', run);
$('#blank').addEventListener('change', () => { if (on('blank')) $('#blank2').checked = false; run(); });
$('#blank2').addEventListener('change', () => { if (on('blank2')) $('#blank').checked = false; run(); });

$('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(out.value); } catch (_) { out.select(); document.execCommand('copy'); }
  const b = $('#copy'); b.textContent = '복사됨'; setTimeout(() => { b.textContent = '결과 복사'; }, 1400);
});
$('#use').addEventListener('click', () => { src.value = out.value; run(); });
$('#txt').addEventListener('click', () => download(new Blob([out.value], { type: 'text/plain;charset=utf-8' }), '정리한글.txt'));
$('#paste').addEventListener('click', async () => { try { src.value = await navigator.clipboard.readText(); run(); } catch (_) { src.focus(); } });
run();
