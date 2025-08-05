const board = document.getElementById("board");
const message = document.getElementById("message");
const moveCounterDisplay = document.getElementById("moveCounter");
const timerDisplay = document.getElementById("timer");
const referenceImg = document.getElementById("referenceImg");
const imageInput = document.getElementById("imageInput");
const boardSizeSelect = document.getElementById("boardSize");

const clickSound = document.getElementById("clickSound");
const winSound = document.getElementById("winSound");

let tiles = [];
let moveCount = 0;
let timer = 0;
let interval;
let gridSize = 3;
let backgroundImage = "images/puzzle.jpg";

function createTiles() {
  tiles = Array.from({ length: gridSize * gridSize - 1 }, (_, i) => i);
  tiles.push(null); // one empty tile
  moveCount = 0;
  timer = 0;
  updateMoveCounter();
  updateTimer();
  clearInterval(interval);
  renderTiles();
}

function shuffleTiles() {
  do {
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
  } while (!isSolvable(tiles));

  moveCount = 0;
  timer = 0;
  updateMoveCounter();
  updateTimer();
  message.textContent = "";
  renderTiles();
  clearInterval(interval);
  interval = setInterval(() => {
    timer++;
    updateTimer();
  }, 1000);
}


function renderTiles() {
  board.innerHTML = '';
  board.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
  board.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;
  tiles.forEach((tile, i) => {
    const div = document.createElement('div');
    if (tile !== null) {
      div.className = 'tile';
      const x = tile % gridSize;
      const y = Math.floor(tile / gridSize);
      const tileSize = 100 * (3 / gridSize); // scale for bigger boards
      div.style.backgroundImage = `url(${backgroundImage})`;
      div.style.backgroundSize = `${gridSize * tileSize}px ${gridSize * tileSize}px`;
      div.style.backgroundPosition = `-${x * tileSize}px -${y * tileSize}px`;
      div.addEventListener("click", () => moveTile(i));
    } else {
      div.className = 'tile empty';
      const tileSize = 100 * (3 / gridSize);
      div.style.width = `${tileSize}px`;
      div.style.height = `${tileSize}px`;
    }
    board.appendChild(div);
  });
}

function moveTile(index) {
  const emptyIndex = tiles.indexOf(null);
  const validMoves = [index - 1, index + 1, index - gridSize, index + gridSize];

  if (validMoves.includes(emptyIndex) && isAdjacent(index, emptyIndex)) {
    [tiles[index], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[index]];
    moveCount++;
    updateMoveCounter();
    clickSound.play();
    renderTiles();
    checkWin();
  }
}

function isAdjacent(i1, i2) {
  const row1 = Math.floor(i1 / gridSize);
  const col1 = i1 % gridSize;
  const row2 = Math.floor(i2 / gridSize);
  const col2 = i2 % gridSize;
  return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
}

function checkWin() {
  for (let i = 0; i < tiles.length - 1; i++) {
    if (tiles[i] !== i) return;
  }
  clearInterval(interval);
  message.textContent = `🎉 You solved it in ${moveCount} moves and ${timer} seconds!`;
  winSound.play();
}

function updateMoveCounter() {
  moveCounterDisplay.textContent = moveCount;
}

function updateTimer() {
  timerDisplay.textContent = timer;
}

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (evt) {
      backgroundImage = evt.target.result;
      referenceImg.src = backgroundImage;
      renderTiles();
    };
    reader.readAsDataURL(file);
  }
});

boardSizeSelect.addEventListener("change", () => {
  gridSize = parseInt(boardSizeSelect.value);
  createTiles();
});

createTiles();

function isSolvable(array) {
  const arr = array.slice();
  const flat = arr.filter(n => n !== null);
  let inversions = 0;

  for (let i = 0; i < flat.length; i++) {
    for (let j = i + 1; j < flat.length; j++) {
      if (flat[i] > flat[j]) inversions++;
    }
  }

  if (gridSize % 2 === 1) {
    return inversions % 2 === 0;
  } else {
    const blankIndex = arr.indexOf(null);
    const rowFromBottom = gridSize - Math.floor(blankIndex / gridSize);
    return (inversions + rowFromBottom) % 2 === 0;
  }
}
