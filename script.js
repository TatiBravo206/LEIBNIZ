const world = document.getElementById('world');
const player = document.getElementById('player');
const viewport = document.getElementById('viewport');
const popup = document.getElementById('popup');
const qtext = document.getElementById('qtext');
const qtitle = document.getElementById('qtitle');
const answerInput = document.getElementById('answer');
const submitBtn = document.getElementById('submit');
const cancelBtn = document.getElementById('cancel');
const ui = document.getElementById('ui');
const celebrationImg = document.getElementById('celebration-img');

const menu = document.getElementById('menu');
const playBtn = document.getElementById('playBtn');
const instructionsBtn = document.getElementById('instructionsBtn');
const exitBtn = document.getElementById('exitBtn');
const instructions = document.getElementById('instructions');
const backBtn = document.getElementById('backBtn');

playBtn.onclick = () => {
  menu.classList.add('hidden');
  ui.classList.remove('hidden');
  viewport.classList.remove('hidden');
  startGame();
};
instructionsBtn.onclick = () => { instructions.classList.remove('hidden'); };
backBtn.onclick = () => { instructions.classList.add('hidden'); };
exitBtn.onclick = () => { location.reload(); };

//(nivel 1: Leibniz y vectores)
const puzzles_lvl1 = [
  { q: '¿En qué año nació Gottfried Wilhelm Leibniz?', r: '1646' },
  { q: '¿Qué símbolo introdujo Leibniz para la derivada?', r: 'dx' },
  { q: '¿Cuál fue el principal aporte de Leibniz al cálculo?', r: 'notacion diferencial' },
  { q: '¿Qué filósofo compartió con Leibniz la invención del cálculo?', r: 'newton' },
  { q: 'Un vector tiene magnitud y _______.', r: 'direccion' },
  { q: '¿Cómo se representa gráficamente un vector?', r: 'flecha' },
  { q: '¿Cuál es el resultado de multiplicar un vector por un escalar?', r: 'vector paralelo' },
  { q: '¿Cómo se llama el producto que da un escalar como resultado?', r: 'producto punto' },
  { q: '¿Cómo se llama el producto que da un vector perpendicular?', r: 'producto cruz' },
  { q: '¿Qué representa la magnitud de un vector?', r: 'longitud' }
];

// (nivel 2: derivadas y límites)
const puzzles_lvl2 = [
  { q: 'Derivada de f(x)=x^2.', r: '2x' },
  { q: 'Derivada de f(x)=3x^3.', r: '9x^2' },
  { q: 'Derivada de f(x)=sen(x) .', r: 'cos(x)' },
  { q: 'Límite: lim_{x->0} (sin x)/x = ?', r: '1' },
  { q: 'Límite: lim_{x->inf} 1/x = ?', r: '0' },
  { q: 'Derivada de f(x)=e^x.', r: 'e^x' },
  { q: 'Derivada de f(x)=ln(x).', r: '1/x' },
  { q: 'Límite: lim_{x->0} (1+x)^{1/x} = ?', r: 'e' },
  { q: 'Derivada de f(x)=ax).', r: 'a' },
  { q: 'Derivada de f(x)=const.', r: '0' }
];

// MUNDO
let level = 1; // 1 o 2
let puzzles = puzzles_lvl1.slice();

const doors = [];
for (let i = 0; i < 10; i++) doors.push(document.getElementById('door' + i));
const solids = Array.from(document.querySelectorAll('.platform, .wall'));

// prisionero Leibniz 
const leibniz = document.createElement('div');
leibniz.id = 'leibniz';
leibniz.style.position = 'absolute';
leibniz.style.left = '2180px';
leibniz.style.top = '185px';
leibniz.style.width = '60px';
leibniz.style.height = '80px';
leibniz.style.background = "url('img/leibniz.png') no-repeat center/contain";
leibniz.style.imageRendering = 'pixelated';
leibniz.style.transition = 'left 0.1s linear';
world.appendChild(leibniz);

let leibnizSaved = false;
let followingLeibniz = false;
let leibniz_vy = 0;
let currentPuzzle = null;

//MOVIMIENTO JUGADOR
let keys = { left: false, right: false, up: false };
let vx = 0, vy = 0, onGround = false;
let pos = { x: 40, y: 372 }; 
const gravity = 0.7, speed = 3.5, jump = -16;

window.addEventListener('keydown', e => {
  if (currentPuzzle !== null) return;
  if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') keys.up = true;
});
window.addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') keys.up = false;
});

function rect(el) { return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }; }
function updateCamera() {
  const vw = window.innerWidth;
  let tx = -pos.x + vw / 2 - player.offsetWidth / 2;
  tx = Math.min(0, tx);
  tx = Math.max(-(world.offsetWidth - vw), tx);
  world.style.transform = `translateX(${tx}px)`;
}

// POPUPS 
function openPuzzle(i) {
  if (currentPuzzle !== null) return;
  currentPuzzle = i;
  qtitle.textContent = `Tubería ${i + 1} (Nivel ${level})`;
  qtext.textContent = puzzles[i].q;
  answerInput.classList.remove('hidden');
  cancelBtn.classList.remove('hidden');
  submitBtn.textContent = 'Enviar';
  submitBtn.onclick = handleSubmit;
  celebrationImg.classList.add('hidden');
  popup.classList.remove('hidden');
  answerInput.value = '';
  answerInput.focus();
}

function openLeibnizPuzzle() {
  if (currentPuzzle !== null) return;
  currentPuzzle = 'leibniz';
  qtitle.textContent = '¡Leibniz está atrapado!';
  qtext.textContent = '¿En qué ciudad nació Leibniz?';
  answerInput.classList.remove('hidden');
  cancelBtn.classList.remove('hidden');
  submitBtn.textContent = 'Enviar';
  submitBtn.onclick = handleSubmit;
  celebrationImg.classList.add('hidden');
  popup.classList.remove('hidden');
  answerInput.value = '';
  answerInput.focus();
}

function openWinLossPopup(saved, final = false) {
  currentPuzzle = 'final';

  if (saved && final) {
    qtitle.textContent = '¡VICTORIA FINAL! 🎉';
    qtext.textContent = '¡Felicidades! Salvaste a Leibniz y completaste todos los niveles.';
    document.getElementById('hint').textContent = '¡Ganaste! 🎉';
    celebrationImg.classList.remove('hidden');
    answerInput.classList.add('hidden');
    cancelBtn.classList.add('hidden');
    submitBtn.textContent = 'Jugar de Nuevo';
    submitBtn.onclick = () => location.reload();
    popup.classList.remove('hidden');
  } else if (saved && !final) {

    openTransitionToLevel2();
  } else {
    qtitle.textContent = 'Llegaste a la Meta 😢';
    qtext.textContent = 'Llegaste a la meta, pero te faltó liberar a Leibniz. Intenta de nuevo.';
    document.getElementById('hint').textContent = 'Llegaste a la meta, pero te faltan prisioneros por salvar 😢';
    celebrationImg.classList.add('hidden');
    answerInput.classList.add('hidden');
    cancelBtn.classList.add('hidden');
    submitBtn.textContent = 'Jugar de Nuevo';
    submitBtn.onclick = () => location.reload();
    popup.classList.remove('hidden');
  }
}

function openTransitionToLevel2() {
  currentPuzzle = 'transition';
  qtitle.textContent = '¡Felicidades! 🎉';
  qtext.textContent = '¡Has liberado a Leibniz! 🧠<br><br>Con su ayuda podrás superar el último nivel lleno de retos sobre derivadas y límites.<br><br>¡Buena suerte!';
  document.getElementById('hint').textContent = 'Leibniz te acompaña al siguiente nivel...';
  celebrationImg.classList.remove('hidden');
  answerInput.classList.add('hidden');
  cancelBtn.classList.add('hidden');
  submitBtn.textContent = 'Continuar al Nivel 2';
  submitBtn.onclick = () => {
    popup.classList.add('hidden');
    currentPuzzle = null;
    openLevel2(); 
  };
  popup.classList.remove('hidden');
}


// CONFIGURACION DE RESPUESTAS
function handleSubmit() {
  const val = answerInput.value.trim().toLowerCase();

  if (currentPuzzle === 'leibniz') {
    if (val === 'leipzig' || val === 'leipzig, alemania' || val === 'alemania') {
      leibnizSaved = true;
      followingLeibniz = true;
      popup.classList.add('hidden');
      currentPuzzle = null;
    } else {
      alert('Respuesta incorrecta. ¡Inténtalo de nuevo!');
      return;
    }
  } else if (typeof currentPuzzle === 'number') {
    const valTrim = answerInput.value.trim().toLowerCase();
    if (valTrim === puzzles[currentPuzzle].r) {
      const d = doors[currentPuzzle];
      d.classList.remove('closed'); d.classList.add('open');
      popup.classList.add('hidden');
      currentPuzzle = null;
    } else {
      alert('Respuesta incorrecta. ¡Inténtalo de nuevo!');
      answerInput.value = '';
      answerInput.focus();
    }
  } else {
  }
}

submitBtn.onclick = handleSubmit;
cancelBtn.onclick = () => { popup.classList.add('hidden'); currentPuzzle = null; };

// LOOP PRINCIPAL
function loop() {
  if (currentPuzzle === 'final') return;

  vx = keys.left ? -speed : keys.right ? speed : 0;
  pos.x += vx;
  vy += gravity;
  pos.y += vy;
  onGround = false;

  solids.forEach(s => {
    const r = rect(s), pw = player.offsetWidth, ph = player.offsetHeight;
    if (pos.x < r.x + r.w && pos.x + pw > r.x && pos.y < r.y + r.h && pos.y + ph > r.y) {
      if (vy > 0) { pos.y = r.y - ph; vy = 0; onGround = true; }
      else if (vy < 0) { pos.y = r.y + r.h; vy = 0; }
    }
  });

  if (pos.y > 372) { pos.y = 372; vy = 0; onGround = true; }
  if (keys.up && onGround && currentPuzzle === null) { vy = jump; onGround = false; }

  player.style.left = pos.x + 'px';
  player.style.top = pos.y + 'px';
  player.className = vx !== 0 ? 'run' : 'idle';

  // Interacción con Leibniz
  const lr = rect(leibniz);
  const pr = rect(player);
  const touchingLeibniz = pos.x + pr.w > lr.x && pos.x < lr.x + lr.w && pos.y + pr.h > lr.y;
  if (touchingLeibniz && !leibnizSaved) {
    openLeibnizPuzzle();
    pos.x = lr.x - pr.w - 2;
  }

  if (followingLeibniz && leibnizSaved) {
    let lx = parseFloat(leibniz.style.left);
    let ly = parseFloat(leibniz.style.top);
    let targetX = pos.x - 80;
    lx += (targetX - lx) * 0.08;

    leibniz_vy += gravity;
    ly += leibniz_vy;
    const groundY = 420 - lr.h;
    if (ly >= groundY) { ly = groundY; leibniz_vy = 0; }
    leibniz.style.left = lx + 'px';
    leibniz.style.top = ly + 'px';
    if (keys.up && onGround && Math.abs(pos.x - lx) < 150) {
      leibniz_vy = jump * 0.8;
    }
  }

  // Interacción con las tuberías
  doors.forEach((d, i) => {
    const dr = rect(d), pw = player.offsetWidth, ph = player.offsetHeight;
    const overlap = pos.x < dr.x + dr.w && pos.x + pw > dr.x && pos.y < dr.y + dr.h && pos.y + ph > dr.y;
    if (overlap && !d.classList.contains('open')) {
      pos.x = d.offsetLeft - player.offsetWidth - 2;
      openPuzzle(i);
    }
  });

  // META
  const exit = document.getElementById('exit');
  if (pos.x + player.offsetWidth > exit.offsetLeft) {
    if (currentPuzzle === 'final') return;
    if (level === 1 && leibnizSaved) {
      openLevel2();
    } else if (level === 1 && !leibnizSaved) {
      openWinLossPopup(false);
    } else if (level === 2) {
      openWinLossPopup(leibnizSaved, true);
    }
  }

  updateCamera();
  requestAnimationFrame(loop);
}

function startGame() {
  submitBtn.onclick = handleSubmit;
  currentPuzzle = null;
  level = 1;
  puzzles = puzzles_lvl1.slice();
  doors.forEach(d => { d.classList.remove('open'); d.classList.add('closed'); });
  pos = { x: 40, y: 372 };
  player.style.left = pos.x + 'px';
  player.style.top = pos.y + 'px';
  leibniz.style.left = '2180px';
  leibniz.style.top = '185px';
  leibnizSaved = false;
  followingLeibniz = false;
  requestAnimationFrame(loop);
}

//FUNCION PARA INICIAR NIVEL 2 
function openLevel2() {
  popup.classList.add('hidden');
  currentPuzzle = null;
  level = 2;
  puzzles = puzzles_lvl2.slice();

  // Re-posicionar jugador al inicio del nivel 2
  pos = { x: 40, y: 372 };
  player.style.left = pos.x + 'px';
  player.style.top = pos.y + 'px';
  doors.forEach(d => { d.classList.remove('open'); d.classList.add('closed'); });
  document.getElementById('hint').textContent = 'Nivel 2: Preguntas de derivadas y límites';
  if (leibnizSaved) followingLeibniz = true;
  if (currentPuzzle !== 'final') requestAnimationFrame(loop);
}

// CONTROLES TÁCTILES
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnJump = document.getElementById('btnJump');

function bindButton(btn, key) {
  if (!btn) return;
  const press = () => { keys[key] = true; };
  const release = () => { keys[key] = false; };
  btn.addEventListener('touchstart', e => { e.preventDefault(); press(); }, { passive: false });
  btn.addEventListener('touchend', e => { e.preventDefault(); release(); }, { passive: false });
  btn.addEventListener('touchcancel', release, { passive: false });
  btn.addEventListener('mousedown', press);
  btn.addEventListener('mouseup', release);
  btn.addEventListener('mouseleave', release);
}

bindButton(btnLeft, 'left');
bindButton(btnRight, 'right');
bindButton(btnJump, 'up');
