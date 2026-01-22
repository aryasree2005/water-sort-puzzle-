// ================== SOUND ==================
const pourSound = new Audio("fill.mp3");
let muted = false;

// ================== GAME STATE ==================
let level = 1;
let moves = 0;
let score = 0;
let lifelines = 3;
let selectedTube = null;
let history = [];
let tubesData = [];

// ================== ELEMENTS ==================
const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");

const tubesDiv = document.getElementById("tubes");
const levelText = document.getElementById("levelText");
const movesText = document.getElementById("movesText");
const scoreText = document.getElementById("scoreText");
const lifeText = document.getElementById("lifeText");

const overlay = document.getElementById("overlay");
const popupScore = document.getElementById("popupScore");

const failOverlay = document.getElementById("failOverlay");
const lifeInfo = document.getElementById("lifeInfo");

const muteBtn = document.getElementById("muteBtn");

// ================== START GAME ==================
function startGame() {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  loadLevel();
  render();
}

// ================== DIFFICULTY ==================
const COLORS = ["red", "blue", "green", "yellow", "purple", "orange"];

function getDifficulty(lvl) {
  if (lvl <= 3) return { colors: 2, moves: 25 };
  if (lvl <= 6) return { colors: 3, moves: 22 };
  if (lvl <= 10) return { colors: 4, moves: 20 };
  return { colors: 5, moves: 18 };
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ================== LOAD LEVEL ==================
function loadLevel() {
  const diff = getDifficulty(level);
  moves = diff.moves;
  history = [];

  let used = COLORS.slice(0, diff.colors);
  let mixed = [];
  used.forEach(c => {
    for (let i = 0; i < 4; i++) mixed.push(c);
  });
  shuffle(mixed);

  tubesData = [];
  for (let i = 0; i < diff.colors; i++) {
    tubesData.push(mixed.splice(0, 4));
  }
  tubesData.push([]);
  tubesData.push([]);
}

// ================== RENDER ==================
function render() {
  levelText.textContent = `Level: ${level}`;
  movesText.textContent = `Moves: ${moves}`;
  scoreText.textContent = `Score: ${score}`;
  lifeText.textContent = `❤️ ${lifelines}`;
  tubesDiv.innerHTML = "";

  tubesData.forEach((tube, i) => {
    const div = document.createElement("div");
    div.className = "tube";
    div.onclick = () => selectTube(i);

    tube.forEach(color => {
      const w = document.createElement("div");
      w.className = "water";
      w.style.color = color;
      div.appendChild(w);
    });

    tubesDiv.appendChild(div);
  });
}

// ================== SELECT / POUR ==================
function selectTube(i) {
  if (moves <= 0) return;
  if (selectedTube === null) {
    selectedTube = i;
  } else {
    pour(selectedTube, i);
    selectedTube = null;
  }
}

function pour(from, to) {
  if (from === to) return;
  if (!tubesData[from].length) return;
  if (tubesData[to].length === 4) return;

  const color = tubesData[from].at(-1);
  const top = tubesData[to].at(-1);

  if (!top || top === color) {
    history.push(JSON.stringify(tubesData));
    tubesData[from].pop();
    tubesData[to].push(color);
    moves--;
    score += 5;

    if (!muted) {
      pourSound.currentTime = 0;
      pourSound.play();
    }

    render();
    checkGameState();
  }
}

// ================== WIN / FAIL ==================
function checkGameState() {
  const win = tubesData.every(t =>
    t.length === 0 || (t.length === 4 && t.every(c => c === t[0]))
  );

  if (win) {
    popupScore.textContent = `Score: ${score}`;
    overlay.classList.remove("hidden");
    return;
  }

  if (moves === 0) {
    failOverlay.classList.remove("hidden");
    lifeInfo.textContent = `Lifelines left: ${lifelines}`;
  }
}

// ================== NEXT LEVEL ==================
function nextLevel() {
  overlay.classList.add("hidden");
  level++;
  loadLevel();
  render();
}

// ================== LIFELINES ==================
function useLifeline() {
  if (lifelines <= 0) return;
  lifelines--;
  failOverlay.classList.add("hidden");
  loadLevel();
  render();
}

function buyLifeline() {
  if (score < 100) {
    alert("Not enough score");
    return;
  }
  score -= 100;
  lifelines++;
  render();
}

// ================== CONTROLS ==================
function undo() {
  if (!history.length) return;
  tubesData = JSON.parse(history.pop());
  moves++;
  render();
}

function restartLevel() {
  loadLevel();
  render();
}

// ================== SOUND ==================
function toggleMute() {
  muted = !muted;
  muteBtn.textContent = muted ? "🔇 Muted" : "🔊 Sound";
}









































