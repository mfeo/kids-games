import { BOPOMOFO } from './bopomofo-data.js';

const ROUNDS_PER_MILESTONE = 10;

const positiveFeedback = ['好棒!', '答對了!', '太厲害了!', '你好聰明!', '超級棒!'];
const retryFeedback = ['再試試看!', '加油!', '沒關係,再來一次!'];

const state = {
  score: 0,
  round: 0,
  allowInput: false,
  speech: true,
  currentTarget: null,
};

const $id = (id) => document.getElementById(id);

const startScreen = $id('startScreen');
const gameScreen = $id('gameScreen');
const milestoneScreen = $id('milestoneScreen');
const instructionEl = $id('instruction');
const choicesEl = $id('choices');
const feedbackEl = $id('feedback');
const scoreEl = $id('score');
const startButton = $id('startButton');
const continueButton = $id('continueButton');
const restartButton = $id('restartButton');
const muteButton = $id('muteButton');
const replayButton = $id('replayButton');
const milestoneStarsEl = $id('milestoneStars');
const milestoneTextEl = $id('milestoneText');

startButton.addEventListener('click', startGame);
continueButton.addEventListener('click', () => showScreen('game'));
restartButton.addEventListener('click', () => { state.score = 0; state.round = 0; updateScore(); startGame(); });
muteButton.addEventListener('click', toggleMute);
replayButton.addEventListener('click', () => replayCurrentQuestion());

function startGame() {
  showScreen('game');
  nextRound();
}

function showScreen(name) {
  startScreen.hidden = true;
  gameScreen.hidden = true;
  milestoneScreen.hidden = true;
  if (name === 'start') startScreen.hidden = false;
  if (name === 'game') gameScreen.hidden = false;
  if (name === 'milestone') milestoneScreen.hidden = false;
}

function nextRound() {
  state.round += 1;
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  state.currentTarget = getRandomItem(BOPOMOFO);
  const choices = buildChoices(state.currentTarget);
  renderChoices(choices);
  setInstruction(`請找出：${state.currentTarget.symbol}`);
  replayButton.hidden = false;
  speak(`請找出 ${state.currentTarget.example}`);
  state.allowInput = true;
}

function replayCurrentQuestion() {
  if (!state.currentTarget) return;
  speak(`請找出 ${state.currentTarget.example}`);
}

function buildChoices(target) {
  const pool = [target];
  const others = BOPOMOFO.filter((b) => b.symbol !== target.symbol);
  shuffle(others);
  pool.push(others[0], others[1]);
  return shuffle(pool);
}

function renderChoices(choices) {
  choicesEl.innerHTML = '';
  const frag = document.createDocumentFragment();
  choices.forEach((item) => {
    const btn = document.createElement('button');
    btn.className = 'bopomofo-card';
    btn.type = 'button';
    btn.setAttribute('aria-label', `${item.symbol} ${item.example}`);

    const symbolEl = document.createElement('span');
    symbolEl.className = 'card-symbol';
    symbolEl.textContent = item.symbol;

    const emojiEl = document.createElement('span');
    emojiEl.className = 'card-emoji';
    emojiEl.textContent = item.emoji;

    const exampleEl = document.createElement('span');
    exampleEl.className = 'card-example';
    exampleEl.textContent = item.example;

    btn.append(symbolEl, emojiEl, exampleEl);
    btn.addEventListener('click', () => handleChoice(btn, item));
    frag.appendChild(btn);
  });
  choicesEl.appendChild(frag);
}

function handleChoice(btn, item) {
  if (!state.allowInput) return;
  state.allowInput = false;

  const isCorrect = item.symbol === state.currentTarget.symbol;
  if (isCorrect) {
    btn.classList.add('bopomofo-card--correct');
    handleSuccess();
  } else {
    btn.classList.add('bopomofo-card--wrong');
    handleRetry();
  }
}

function handleSuccess() {
  const msg = getRandomItem(positiveFeedback);
  feedbackEl.textContent = msg;
  feedbackEl.className = 'feedback feedback--positive';
  updateScore(state.score + 1);
  speak(`${msg} ${state.currentTarget.symbol} ${state.currentTarget.example}`);
  launchConfetti();

  if (state.round % ROUNDS_PER_MILESTONE === 0) {
    setTimeout(showMilestone, 1400);
  } else {
    setTimeout(nextRound, 1200);
  }
}

function handleRetry() {
  const msg = getRandomItem(retryFeedback);
  feedbackEl.textContent = msg;
  feedbackEl.className = 'feedback feedback--neutral';
  speak(msg);
  setTimeout(() => {
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    state.allowInput = true;
    document.querySelectorAll('.bopomofo-card--wrong').forEach((el) => el.classList.remove('bopomofo-card--wrong'));
  }, 900);
}

function showMilestone() {
  const stars = Math.min(Math.floor(state.score / ROUNDS_PER_MILESTONE) + (state.score % ROUNDS_PER_MILESTONE > 6 ? 1 : 0), 5);
  milestoneStarsEl.textContent = '⭐'.repeat(Math.max(stars, 1));
  milestoneTextEl.textContent = `你答對了 ${state.score} 題！太棒了！`;
  speak(`你答對了 ${state.score} 題！好厲害！`);
  showScreen('milestone');
}

function updateScore(value = state.score) {
  state.score = value;
  scoreEl.textContent = String(value);
}

function setInstruction(text) {
  instructionEl.textContent = text;
}

function speak(text) {
  if (!state.speech) return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'zh-TW';
  utt.rate = 0.85;
  synth.speak(utt);
}

function toggleMute() {
  state.speech = !state.speech;
  muteButton.textContent = state.speech ? '🔈' : '🔇';
  muteButton.setAttribute('aria-pressed', String(!state.speech));
  if (state.speech) speak('聲音開啟');
}

function launchConfetti() {
  const colors = ['#FFD93D', '#6BCBFF', '#6BCB77', '#FF6B9D', '#FF9F43'];
  for (let i = 0; i < 28; i++) {
    const el = document.createElement('span');
    el.className = 'confetti';
    el.style.setProperty('--confetti-color', colors[i % colors.length]);
    el.style.setProperty('--confetti-x', `${Math.random() * 280 - 140}px`);
    el.style.setProperty('--confetti-duration', `${2.2 + Math.random() * 0.8}s`);
    el.style.left = `${45 + Math.random() * 10}%`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
