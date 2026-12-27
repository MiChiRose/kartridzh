'use strict';
const $ = s => document.querySelector(s);
const issue = location.pathname.split('/').at(-2);
const books = ['Kartridzh-'+issue, {'01':'Koholint-Atlas','02':'Pokedex-Kanto','03':'Sea-Atlas','04':'Star-Atlas','05':'Crash-Guide'}[issue]];
const number = $('#num'), part = $('#part'), photo = $('img'), screen = $('main');
let section, current, mono;
function link(i, p, bw=mono) {
  return '#' + (i ? 'extra' : 'journal') + (bw ? '-BW' : '') + '/' + p;
}
function go(p) {
  const valid = Math.min(pages[section].length, Math.max(1, Math.round(Number(p)) || current));
  number.value = valid;
  location.hash = link(section, valid);
}
function render() {
  const match = location.hash.match(/^#(journal|extra)(-BW)?\/(\d{1,3})$/);
  section = Number(match?.[1] === 'extra');
  mono = !!match?.[2];
  const count = pages[section].length;
  current = Math.min(count, Number(match?.[3]) || 1);
  const suffix = mono ? '-BW' : '';
  part.selectedIndex = section;
  number.value = current;
  $('#total').textContent = '/ ' + count;
  $('#prev').disabled = current === 1;
  $('#next').disabled = current === count;
  $('#bw').setAttribute('aria-pressed', String(mono));
  $('#home').href = 'index.html' + (mono ? '?bw' : '');
  $('#download').href = 'https://github.com/MiChiRose/kartridzh/releases/download/issue-'+issue+'/'+books[section]+suffix+'-A5.pdf';
  photo.alt = part.options[section].text+' № '+issue+' · стр. '+current+' из '+count;
  document.title = 'Картридж · '+photo.alt;
  $('aside').hidden = true;
  photo.src = link(section, current).slice(1)+'.webp';
  const layer = $('figure div');
  layer.replaceChildren();
  for (const [book, page, x, y, w, h] of pages[section][current-1]) {
    const a = document.createElement('a');
    a.href = link(book, page);
    a.title = part.options[book].text+' · стр. '+page;
    a.setAttribute('aria-label', a.title);
    Object.assign(a.style, {left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
    layer.append(a);
  }
  screen.scrollLeft = 0;
  window.scrollTo(0,0);
}
photo.onerror = () => { $('aside').hidden = false; };
$('#prev').onclick = () => go(current-1);
$('#next').onclick = () => go(current+1);
$('form').onsubmit = e => {e.preventDefault();go(number.value);number.blur();};
number.onfocus = () => number.select();
number.onchange = () => go(number.value);
part.onchange = () => {location.hash = link(part.selectedIndex, 1);};
$('#bw').onclick = () => {location.hash = link(section, current, !mono);};
$('#zoom').onclick = e => {
  const wide = screen.classList.toggle('wide');
  e.target.setAttribute('aria-pressed', String(wide));
  e.target.setAttribute('aria-label', wide?'Уместить по ширине':'Увеличить страницу');
  e.target.textContent = wide ? '−' : '＋';
};
addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('input,select')) return;
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault();
    go(current+(e.key==='ArrowRight'?1:-1));
  }
});
addEventListener('hashchange',render);
render();
