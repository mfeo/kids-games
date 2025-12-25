const colors = [
  { name: "Red", hex: "#ff6860" },
  { name: "Yellow", hex: "#f9d43a" },
  { name: "Blue", hex: "#5aa9ff" },
  { name: "Green", hex: "#7ed957" }
];

const shapes = [
  { name: "Circle", className: "circle" },
  { name: "Square", className: "square" },
  { name: "Triangle", className: "triangle" }
];

const positiveFeedback = [
  "Great job!",
  "You're so clever!",
  "Well done!",
  "Foxy is thrilled!"
];
const retryFeedback = [
  "Take another look!",
  "Keep trying!",
  "No worries, try again!"
];

const startButton = document.querySelector("#startButton");
const muteButton = document.querySelector("#muteButton");
const instructionEl = document.querySelector("#instruction");
const scoreEl = document.querySelector("#score");
const feedbackEl = document.querySelector("#feedback");
const choicesContainer = document.querySelector("#choices");

const state = {
  score: 0,
  round: 0,
  allowInput: false,
  speech: true,
  currentTarget: null
};

startButton?.addEventListener("click", () => {
  startGame();
});

muteButton?.addEventListener("click", () => {
  state.speech = !state.speech;
  muteButton.textContent = state.speech ? "🔈" : "🔇";
  muteButton.setAttribute("aria-pressed", String(!state.speech));
});

function startGame() {
  state.score = 0;
  state.round = 0;
  updateScore(0);
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  startButton.textContent = "Play Again";
  startButton.blur();
  nextRound();
}

function nextRound() {
  state.round += 1;
  const targetCombo = createCombo();
  const options = buildChoices(targetCombo);
  state.currentTarget = targetCombo;
  renderChoices(options);

  const instructionText = `Find the ${targetCombo.color.name.toLowerCase()} ${targetCombo.shape.name.toLowerCase()}`;
  setInstruction(instructionText);
  speak(instructionText);

  state.allowInput = true;
}

function renderChoices(options) {
  choicesContainer.innerHTML = "";
  const fragment = document.createDocumentFragment();

  options.forEach((combo, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shape-card";
    button.dataset.color = combo.color.name;
    button.dataset.shape = combo.shape.name;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${combo.color.name} ${combo.shape.name}`);
    button.addEventListener("click", () => handleChoice(button, combo));

    const figure = document.createElement("span");
    figure.className = `shape-card__figure ${combo.shape.className}`;
    figure.style.color = combo.color.hex;
    figure.style.setProperty("--shape-index", index);

    const label = document.createElement("span");
    label.className = "shape-card__label";
    label.textContent = `${combo.color.name} ${combo.shape.name}`;

    button.append(figure, label);
    fragment.appendChild(button);
  });

  choicesContainer.appendChild(fragment);
}

function handleChoice(button, combo) {
  if (!state.allowInput) return;
  state.allowInput = false;

  const isCorrect =
    combo.color.name === state.currentTarget.color.name &&
    combo.shape.name === state.currentTarget.shape.name;

  button.setAttribute("aria-pressed", "true");

  if (isCorrect) {
    button.classList.add("shape-card--correct");
    handleSuccess();
  } else {
    button.classList.add("shape-card--incorrect");
    handleRetry(combo);
  }
}

function handleSuccess() {
  const message = getRandomItem(positiveFeedback);
  feedbackEl.textContent = message;
  feedbackEl.className = "feedback feedback--positive";
  updateScore(state.score + 1);
  speak(message);
  launchConfetti();

  setTimeout(() => {
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    nextRound();
  }, 1200);
}

function handleRetry(combo) {
  const message = getRandomItem(retryFeedback);
  feedbackEl.textContent = message;
  feedbackEl.className = "feedback feedback--neutral";
  speak(message);

  setTimeout(() => {
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    state.allowInput = true;
  }, 900);
}

function updateScore(value) {
  state.score = value;
  scoreEl.textContent = String(value);
}

function setInstruction(text) {
  instructionEl.textContent = text;
}

function createCombo() {
  const color = getRandomItem(colors);
  const shape = getRandomItem(shapes);
  return {
    id: `${color.name}-${shape.name}`,
    color,
    shape
  };
}

function buildChoices(target) {
  const pool = new Map([[target.id, target]]);

  while (pool.size < 3) {
    const combo = createCombo();
    pool.set(combo.id, combo);
  }

  return shuffleArray([...pool.values()]);
}

function shuffleArray(list) {
  const array = [...list];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function getRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function launchConfetti() {
  const pieces = 22;
  const colorsHex = ["#ff9e7a", "#ffd84f", "#7ed957", "#5aa9ff", "#ff6fa5"];

  for (let i = 0; i < pieces; i += 1) {
    const confetti = document.createElement("span");
    confetti.className = "confetti";
    confetti.style.setProperty(
      "--confetti-color",
      colorsHex[i % colorsHex.length]
    );
    confetti.style.setProperty(
      "--confetti-x",
      `${Math.random() * 260 - 130}px`
    );
    confetti.style.setProperty(
      "--confetti-duration",
      `${2.4 + Math.random()}s`
    );

    confetti.style.left = `${50 + Math.random() * 20 - 10}%`;
    document.body.appendChild(confetti);

    setTimeout(() => {
      confetti.remove();
    }, 3200);
  }
}

function speak(text) {
  if (!state.speech) return;
  const synth = window.speechSynthesis;
  if (!synth) return;

  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  synth.speak(utterance);
}

if (startButton) {
  startButton.textContent = "Play";
}

// Provide a friendly prompt at startup to invite kids to begin.
setInstruction("Press Play to help the fox find the shapes!");
feedbackEl.textContent = "Ready to start?";
feedbackEl.className = "feedback feedback--neutral";
