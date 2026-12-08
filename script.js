const screens = [...document.querySelectorAll('.screen')];
const progressLabel = document.getElementById('progressLabel');
let currentStep = 1;

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
  const target = document.getElementById(id);
  currentStep = Number(target.dataset.step || 1);
  progressLabel.textContent = `${stepName(currentStep)} · ${currentStep} / 7`;
  window.scrollTo({top: 0, behavior: 'smooth'});
  if (id === 'scratch') setupScratch();
  if (id === 'forever') celebrate(35);
}
function stepName(n) {
  return ['البداية','السؤال','التحدّي','الهدايا','المفاجأة','الرسالة','الوعد'][n-1] || 'بكل الحب';
}
document.querySelectorAll('[data-next]').forEach(button => {
  button.addEventListener('click', () => showScreen(button.dataset.next));
});

const noButton = document.getElementById('noButton');
const noHint = document.getElementById('noHint');
let noMoves = 0;
function moveNoButton() {
  const area = document.querySelector('.answer-area');
  const rect = area.getBoundingClientRect();
  const maxX = Math.max(0, rect.width - noButton.offsetWidth);
  const maxY = Math.max(0, rect.height - noButton.offsetHeight);
  noButton.style.position = 'absolute';
  noButton.style.left = `${Math.random() * maxX}px`;
  noButton.style.top = `${Math.random() * maxY}px`;
  noMoves++;
  noHint.textContent = noMoves > 3 ? 'ههههه شكلك ما رح تقدري تمسكيه 😜' : 'أوووه! هربت منك 🙈';
}
noButton.addEventListener('pointerenter', moveNoButton);
noButton.addEventListener('touchstart', e => { e.preventDefault(); moveNoButton(); }, {passive:false});
noButton.addEventListener('click', moveNoButton);
document.getElementById('yesButton').addEventListener('click', () => {
  celebrate(28);
  setTimeout(() => showScreen('quiz'), 650);
});

// Short playful quiz. Answers are intentionally affectionate, not scored.
const quizItems = [
  {q:'شو أكتر شي بحبه فيكي؟', a:['ضحكتك الحلوة','كل تفاصيلك','لما تكوني مبسوطة'], correct:1, response:'الجواب الصح؟ كل تفصيلة فيكي! ♥'},
  {q:'إذا زعلتي، شو بدي أعمل؟', a:['أتركك لحالك','أسمعك وأراضيكي','أجيبلك شوكولا وبس'], correct:1, response:'بدي اسمعك وأكون جنبك دايماً.'},
  {q:'قديش إنتِ غالية؟', a:['كتير','أكتر مما بتتخيلي','ما في رقم يوصف'], correct:2, response:'هيك بدي ياكي تعرفي… ما في رقم يوصف!'}
];
let quizIndex = 0;
function renderQuiz() {
  const item = quizItems[quizIndex];
  document.getElementById('quizCount').textContent = `السؤال ${quizIndex+1} من ${quizItems.length}`;
  document.getElementById('quizQuestion').textContent = item.q;
  document.getElementById('quizFeedback').textContent = '';
  document.getElementById('quizNext').disabled = true;
  document.getElementById('quizNext').textContent = quizIndex === quizItems.length-1 ? 'خلصنا، للهدايا ←' : 'السؤال التالي ←';
  const answers = document.getElementById('quizAnswers');
  answers.innerHTML = '';
  item.a.forEach((answer, index) => {
    const button = document.createElement('button');
    button.className = 'answer-option';
    button.textContent = answer;
    button.addEventListener('click', () => {
      [...answers.children].forEach(b => b.disabled = true);
      button.classList.add(index === item.correct ? 'correct' : 'selected');
      document.getElementById('quizFeedback').textContent = item.response;
      document.getElementById('quizNext').disabled = false;
    });
    answers.appendChild(button);
  });
}
renderQuiz();
document.getElementById('quizNext').addEventListener('click', () => {
  if (quizIndex < quizItems.length - 1) { quizIndex++; renderQuiz(); }
  else { quizIndex = 0; renderQuiz(); showScreen('gifts'); }
});

const giftMessages = [
  'هدية الدلال: إنتِ بتستاهلي كل الأشياء الحلوة، مو بس اليوم… كل يوم. 🎀',
  'هدية الحضن: لو فيني، كنت بعثتلك حضن طويل يطمن قلبك. 🧸',
  'هدية مميزة: إنتِ مو صدفة حلوة… إنتِ من أحلى الأشياء بحياتي. 💎'
];
document.querySelectorAll('.gift-box').forEach(box => {
  box.addEventListener('click', () => {
    document.querySelectorAll('.gift-box').forEach(b => b.classList.remove('opened'));
    box.classList.add('opened');
    document.getElementById('giftReveal').textContent = giftMessages[Number(box.dataset.gift)];
    celebrate(8);
  });
});

// Scratch-card canvas: supports mouse and touch.
let scratchReady = false;
function setupScratch() {
  if (scratchReady) return;
  const canvas = document.getElementById('scratchCanvas');
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
  gradient.addColorStop(0, '#f6a6c0');
  gradient.addColorStop(1, '#e979a0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  for (let i=0;i<18;i++) {
    ctx.beginPath(); ctx.arc((i*53)%rect.width, (i*37)%rect.height, 18, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#fff';
  ctx.font = '800 17px Cairo';
  ctx.textAlign = 'center';
  ctx.fillText('اكشفي المفاجأة', rect.width/2, rect.height/2 - 5);
  ctx.font = '13px Cairo';
  ctx.fillText('♥  امسحي هنا  ♥', rect.width/2, rect.height/2 + 25);
  let drawing = false;
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return {x:e.clientX-r.left, y:e.clientY-r.top};
  }
  canvas.addEventListener('pointerdown', e => { drawing = true; canvas.setPointerCapture(e.pointerId); erase(e); });
  canvas.addEventListener('pointermove', e => { if (drawing) erase(e); });
  ['pointerup','pointercancel','pointerleave'].forEach(evt => canvas.addEventListener(evt, () => drawing = false));
  function erase(e) {
    const p = point(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(p.x,p.y,24,0,Math.PI*2); ctx.fill();
    document.getElementById('scratchHint').textContent = 'كمّلي… المفاجأة عم تبين! ✨';
    if (Math.random() < .08) checkScratched();
  }
  function checkScratched() {
    const data = ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let clear = 0;
    for (let i=3;i<data.length;i+=32) if (data[i] < 20) clear++;
    if (clear > (data.length/32)*.38) {
      canvas.style.transition = 'opacity .5s';
      canvas.style.opacity = '0';
      document.getElementById('scratchHint').textContent = 'يا سلام! وصلتي للمفاجأة 💗';
      setTimeout(() => canvas.style.display = 'none', 550);
    }
  }
  scratchReady = true;
}

// Music is optional: add your own licensed MP3 at assets/music.mp3.
const music = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
let musicOn = false;
musicToggle.addEventListener('click', async () => {
  if (!musicOn) {
    try {
      await music.play();
      musicOn = true;
      musicToggle.textContent = '♫';
      musicToggle.classList.add('playing');
    } catch {
      musicToggle.title = 'أضيفي ملف الموسيقى assets/music.mp3 أولاً';
      alert('لإضافة الموسيقى، ضعي ملف MP3 باسم music.mp3 داخل مجلد assets.');
    }
  } else {
    music.pause();
    musicOn = false;
    musicToggle.classList.remove('playing');
  }
});

function celebrate(count=20) {
  const symbols = ['♥','✦','♡','✿'];
  for (let i=0;i<count;i++) {
    const el = document.createElement('span');
    el.className = 'confetti';
    el.textContent = symbols[Math.floor(Math.random()*symbols.length)];
    el.style.left = `${Math.random()*100}vw`;
    el.style.bottom = `${10+Math.random()*20}vh`;
    el.style.color = ['#ed79a0','#f3abc4','#d99ab5','#e9b4c8'][i%4];
    el.style.setProperty('--x', `${(Math.random()-.5)*260}px`);
    el.style.animationDelay = `${Math.random()*.35}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2300);
  }
}
function floatingHeart() {
  const heart = document.createElement('span');
  heart.className = 'float-heart';
  heart.textContent = Math.random() > .5 ? '♥' : '♡';
  heart.style.left = `${Math.random()*100}%`;
  heart.style.fontSize = `${10+Math.random()*17}px`;
  heart.style.animationDuration = `${8+Math.random()*8}s`;
  document.querySelector('.floating-hearts').appendChild(heart);
  setTimeout(() => heart.remove(), 17000);
}
setInterval(floatingHeart, 1200);

document.getElementById('restartButton').addEventListener('click', () => {
  quizIndex = 0; renderQuiz();
  noButton.style.position = ''; noButton.style.left = ''; noButton.style.top = '';
  noMoves = 0; noHint.textContent = 'جرّبي اضغطي «لا» إذا بتقدري 😜';
  document.querySelectorAll('.gift-box').forEach(b => b.classList.remove('opened'));
  document.getElementById('giftReveal').textContent = 'اختاري صندوقاً لتكتشفي المفاجأة ✨';
  const canvas = document.getElementById('scratchCanvas');
  canvas.style.display = ''; canvas.style.opacity = '1'; scratchReady = false;
  showScreen('welcome');
});
