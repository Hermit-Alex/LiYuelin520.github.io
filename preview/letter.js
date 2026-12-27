// 每一行依次是诗句和点击后显示的信件原文。
const poem = [
  ["Mine eye and heart are at a mortal war,","嘿，李玥林！"],
  ["How to divide the conquest of thy sight,","恭喜你发现了彩蛋！"],
  ["Mine eye my heart thy picture's sight would bar,","情人节快乐~"],
  ["My heart mine eye the freedom of that right.","喜欢是一个过于苍白的词来形容我对你的感受"],
  ["My heart doth plead that thou in him dost lie--","我生活在最平凡的世界里"],
  ["A closet never pierced with crystal eyes--","有着再寻常不过的喜怒哀乐"],
  ["But the defendant doth that plea deny","但因为身边有了你"],
  ["And says in him thy fair appearance lies.","连每次去见你的舟车劳顿，繁复琐碎"],
  ["To 'cide this title is impanneled","都变得无与伦比的浪漫"],
  ["A quest of thoughts, all tenants to the heart,","冬逝春至，幸于相逢"],
  ["And by their verdict is determined","愿我能够给予你撒娇任性的权利"],
  ["The clear eye's moiety and the dear heart's part:","给予你依赖和自由"],
  ["As thus; mine eye's due is thy outward part,","陪你度过热爱向往的漫长人生"],
  ["And my heart's right thy inward love of heart.","祝你今天快乐，明天的快乐，留给我明天再祝"]
];
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const two = number => String(number).padStart(2, '0');

const lines = poem.map(([english, chinese]) => {
  const button = document.createElement('button');
  function reveal(show) {
    button.setAttribute('aria-pressed', String(show));
    button.lang = show ? 'zh-CN' : 'en';
    button.textContent = show ? chinese : english;
  }
  reveal(false);
  button.onclick = () => {
    reveal(button.lang === 'en');
    updateLabel();
  };
  $('#lines').append(button);
  return { button, reveal };
});
const allOpen = () => lines.every(line => line.button.lang !== 'en');
function updateLabel() {
  $('#all').textContent = allOpen() ? '还原英文' : '全部揭晓';
}
$('#all').onclick = () => {
  const show = !allOpen();
  lines.forEach(line => line.reveal(show));
  updateLabel();
};

// 两个时间均按北京时间计算。
const dates = ['2020-12-24T16:00:00+08:00', '2021-12-24T19:35:00+08:00'];
const clocks = $$('.memory p').map((timer, i) => {
  const start = Date.parse(dates[i]);
  timer.previousElementSibling.querySelector('time').dateTime = dates[i];
  const digits = ['天','时','分','秒'].map(unit => {
    const part = document.createElement('span');
    const number = document.createElement('b');
    part.append(number, unit);
    timer.append(part);
    return number;
  });
  return now => {
    const seconds = Math.max(0, Math.floor((now - start) / 1000));
    const days = Math.floor(seconds / 86400);
    if (!i) $('#days').textContent = days;
    const values = [days, Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    digits.forEach((digit, j) => {
      if (digit.textContent !== two(values[j])) digit.textContent = two(values[j]);
    });
  };
});
function tick() {
  const now = Date.now();
  clocks.forEach(update => update(now));
}
tick();
setInterval(tick, 1000);

// 照片顺序只在 HTML 中定义。未解码完成前保留原来的照片和编号。
const photos = $$('#photo img');
let current = 0;
let requested = 0;
let revision = 0;
const dialog = $('dialog');
const zoom = $('.zoom');
async function showZoom(photo) {
  const preview = photo.cloneNode();
  preview.hidden = false;
  zoom.replaceChildren(preview);
  const full = new Image();
  full.draggable = false;
  full.alt = photo.alt;
  full.src = photo.dataset.large;
  try {
    await full.decode();
    if (zoom.firstChild === preview) zoom.replaceChildren(full);
  } catch {
    // 大图加载失败时仍可查看对应的预览图。
  }
}
async function turnPage(direction) {
  requested = (requested + direction + photos.length) % photos.length;
  const request = ++revision;
  const photo = photos[requested];
  if (requested === current) return;
  try {
    if (photo.complete && !photo.naturalWidth) photo.src = photo.src;
    await photo.decode();
  } catch {
    if (request !== revision) return;
    requested = current;
    showWarning('照片暂时无法加载，请稍后再试。');
    return;
  }
  if (request !== revision) return;
  photos[current].hidden = true;
  current = requested;
  photo.hidden = false;
  $('.controls b').textContent = two(current + 1);
  if (dialog.open) showZoom(photo);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('figure').animate([{opacity:.65,transform:'rotate(-3deg)'},{opacity:1,transform:'rotate(0)'}],{duration:320});
  }
}
$$('.controls button').forEach((button, i) => button.onclick = () => turnPage(i ? 1 : -1));
$('#photo').onclick = () => {
  showZoom(photos[current]);
  dialog.showModal();
};
dialog.onclick = event => {
  if (!zoom.contains(event.target)) dialog.close();
};

// 纵向交给浏览器滚动。滑动结束时忽略同一次手势产生的点击，避免误开放大图。
function enableSwipe(surface) {
  let start;
  let dragged = false;
  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    surface.setPointerCapture(event.pointerId);
  });
  surface.addEventListener('pointercancel', () => { start = null; });
  surface.addEventListener('pointerup', event => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    dragged = Math.hypot(dx, dy) > 12;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      turnPage(dx < 0 ? 1 : -1);
    }
  });
  surface.addEventListener('click', event => {
    if (dragged && event.detail > 0) event.stopImmediatePropagation();
  }, true);
}
enableSwipe($('#photo'));
enableSwipe(zoom);

const piano = $('#piano');
const voice = $('#voice');
function showPlayback() {
  $$('[data-sound]').forEach(button => {
    const isVoice = button.dataset.sound === 'voice';
    const playing = !(isVoice ? voice : piano).paused;
    button.setAttribute('aria-pressed', String(playing));
    if (isVoice) {
      button.querySelector('use').setAttribute('href', playing ? '#pause' : '#wave');
    } else {
      button.querySelector('.sound-label').textContent = playing ? '暂停音乐' : '背景音乐';
    }
  });
}
let warning;
function showWarning(message) {
  $('#status').textContent = message;
  clearTimeout(warning);
  warning = setTimeout(() => $('#status').textContent = '', 3500);
}
[piano,voice].forEach(audio => {
  audio.addEventListener('play', showPlayback);
  audio.addEventListener('pause', showPlayback);
});

// 浏览器可能禁止有声自动播放。首次有效交互时重试，手动操作优先。
const startEvents = ['click', 'touchend', 'keydown'];
const startOptions = {capture: true, passive: true};
function stopAutostart() {
  piano.autoplay = false;
  startEvents.forEach(type => document.removeEventListener(type, startMusic, startOptions));
}
async function startMusic(event) {
  if (event?.target.closest?.('[data-sound]')) return;
  if (!piano.paused || !voice.paused) return;
  try {
    await piano.play();
  } catch (error) {
    if (error.name !== 'NotAllowedError') stopAutostart();
    showPlayback();
  }
}
startEvents.forEach(type => document.addEventListener(type, startMusic, startOptions));
piano.addEventListener('play', stopAutostart, {once:true});
showPlayback();
if (piano.paused) startMusic();
else stopAutostart();

$$('[data-sound]').forEach(button => button.onclick = async () => {
  stopAutostart();
  const audio = button.dataset.sound === 'voice' ? voice : piano;
  if (!audio.paused) return audio.pause();
  (audio === voice ? piano : voice).pause();
  try {
    await audio.play();
  } catch (error) {
    if (error.name === 'AbortError') return;
    showWarning('这段声音暂时无法播放，请稍后再试。');
    showPlayback();
  }
});

const nav = $$('nav a');
function activeSection() {
  const active = nav.filter(link => $(link.hash).getBoundingClientRect().top <= innerHeight * .42).pop() || nav[0];
  nav.forEach(link => link === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
}
window.addEventListener('scroll', activeSection, {passive:true});
activeSection();
for (let i = 0; i < 16; i++) {
  const petal = document.createElement('i');
  petal.style.cssText = 'left:' + (i * 6.3) + '%; animation-duration:' + (15 + i % 7 * 2) + 's;animation-delay:-' + (i * 13 % 23) + 's';
  $('#petals').append(petal);
}
