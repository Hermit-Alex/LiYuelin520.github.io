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

const photos = [
  ['0936', $('#photo img').alt],
  ['2021', '戴着墨镜，喝着椰子的玥林'],
  ['1495', '窗前的阳光和两只小熊']
];
let current = 0;
const photo = $('#photo img');
function turnPage(direction) {
  current = (current + direction + photos.length) % photos.length;
  const [id, description] = photos[current];
  photo.src = 'CountDown/images/IMG_' + id + '.JPG';
  photo.alt = description;
  $('.controls b').textContent = two(current + 1);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('figure').animate([{opacity:.65,transform:'rotate(-3deg)'},{opacity:1,transform:'rotate(0)'}],{duration:320});
  }
}
$$('.controls button').forEach((button, i) => button.onclick = () => turnPage(i ? 1 : -1));
const dialog = $('dialog');
$('#photo').onclick = () => {
  $('dialog img').src = photo.src;
  $('dialog img').alt = photo.alt;
  dialog.showModal();
};
dialog.onclick = event => {
  if (event.target !== $('dialog img')) dialog.close();
};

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
[piano,voice].forEach(audio => {
  audio.addEventListener('play', showPlayback);
  audio.addEventListener('pause', showPlayback);
});
$$('[data-sound]').forEach(button => button.onclick = async () => {
  const audio = button.dataset.sound === 'voice' ? voice : piano;
  if (!audio.paused) return audio.pause();
  (audio === voice ? piano : voice).pause();
  try {
    await audio.play();
  } catch (error) {
    if (error.name === 'AbortError') return;
    $('#status').textContent = '这段声音暂时无法播放，请稍后再试。';
    clearTimeout(warning);
    warning = setTimeout(() => $('#status').textContent = '', 3500);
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
