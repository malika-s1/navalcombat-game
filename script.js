const playerBoard = document.getElementById("player-board");
const computerBoard = document.getElementById("computer-board");
const message = document.getElementById("message");
const rotateBtn = document.getElementById("rotate");
const startBtn = document.getElementById("start");
const resetBtn = document.getElementById("reset");

let playerCells = [];
let computerCells = [];
let ships = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
let currentShip = 0;
let isHorizontal = true;
let playerBoardData = Array(10).fill(0).map(() => Array(10).fill(0));
let computerBoardData = Array(10).fill(0).map(() => Array(10).fill(0));
let gameStarted = false;
let gameOver = false;

function createBoard(board, cellsArray) {
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.x = x;
      cell.dataset.y = y;
      board.appendChild(cell);
      cellsArray.push(cell);
    }
  }
}

createBoard(playerBoard, playerCells);
createBoard(computerBoard, computerCells);

rotateBtn.onclick = () => {
  isHorizontal = !isHorizontal;
  rotateBtn.textContent = isHorizontal ? "Повернуть корабль (горизонтально)" : "Повернуть корабль (вертикально)";
};

playerCells.forEach(cell => {
  cell.addEventListener("click", () => placePlayerShip(cell));
  cell.addEventListener("touchstart", e => {
    e.preventDefault();
    placePlayerShip(cell);
  });
});

function placePlayerShip(cell) {
  if (gameStarted || currentShip >= ships.length) return;

  const x = +cell.dataset.x;
  const y = +cell.dataset.y;
  const size = ships[currentShip];

  if (canPlaceShip(playerBoardData, x, y, size, isHorizontal)) {
    placeShip(playerBoardData, x, y, size, isHorizontal, true);
    currentShip++;
    if (currentShip >= ships.length) {
      message.textContent = "Все корабли размещены. Нажмите 'Начать бой'.";
    } else {
      message.textContent = `Размещен корабль длиной ${size}. Осталось: ${ships.length - currentShip}`;
    }
  } else {
    message.textContent = "Нельзя разместить корабль здесь!";
  }
}

function canPlaceShip(board, x, y, size, horizontal) {
  for (let i = 0; i < size; i++) {
    let xi = horizontal ? x + i : x;
    let yi = horizontal ? y : y + i;
    if (xi > 9 || yi > 9 || board[yi][xi] !== 0) return false;
    for (let yy = yi - 1; yy <= yi + 1; yy++) {
      for (let xx = xi - 1; xx <= xi + 1; xx++) {
        if (xx >= 0 && xx < 10 && yy >= 0 && yy < 10 && board[yy][xx] !== 0) return false;
      }
    }
  }
  return true;
}

function placeShip(board, x, y, size, horizontal, show) {
  for (let i = 0; i < size; i++) {
    let xi = horizontal ? x + i : x;
    let yi = horizontal ? y : y + i;
    board[yi][xi] = 1;
    if (show) playerCells[yi * 10 + xi].classList.add("ship");
  }
}

function randomBoard(board) {
  for (let size of ships) {
    let placed = false;
    while (!placed) {
      const x = Math.floor(Math.random() * 10);
      const y = Math.floor(Math.random() * 10);
      const horizontal = Math.random() < 0.5;
      if (canPlaceShip(board, x, y, size, horizontal)) {
        placeShip(board, x, y, size, horizontal, false);
        placed = true;
      }
    }
  }
}

function computerMove() {
  if (gameOver) return;

  let x, y, cell;
  do {
    x = Math.floor(Math.random() * 10);
    y = Math.floor(Math.random() * 10);
    cell = playerCells[y * 10 + x];
  } while (cell.classList.contains("hit") || cell.classList.contains("miss"));

  if (playerBoardData[y][x] === 1) {
    cell.classList.add("hit");
    playerBoardData[y][x] = 2;
    message.textContent = "Противник попал!";
    if (checkWin(playerBoardData)) endGame(false);
    else setTimeout(computerMove, 1000);
  } else {
    cell.classList.add("miss");
    message.textContent = "Противник промахнулся!";
  }
}

startBtn.onclick = () => {
  if (currentShip < ships.length) {
    message.textContent = "Сначала разместите все корабли!";
    return;
  }
  gameStarted = true;
  message.textContent = "Бой начался!";
  randomBoard(computerBoardData);
};

computerCells.forEach(cell => {
  const shoot = () => playerShoot(cell);
  cell.addEventListener("click", shoot);
  cell.addEventListener("touchstart", e => {
    e.preventDefault();
    shoot();
  });
});

function playerShoot(cell) {
  if (!gameStarted || gameOver) return;

  const x = +cell.dataset.x;
  const y = +cell.dataset.y;

  if (cell.classList.contains("hit") || cell.classList.contains("miss")) return;

  if (computerBoardData[y][x] === 1) {
    cell.classList.add("hit");
    computerBoardData[y][x] = 2;
    message.textContent = "Попадание!";
    if (checkWin(computerBoardData)) endGame(true);
  } else {
    cell.classList.add("miss");
    message.textContent = "Промах!";
    setTimeout(computerMove, 800);
  }
}

resetBtn.onclick = () => location.reload();

function checkWin(board) {
  return !board.flat().includes(1);
}


function endGame(win) {
  gameOver = true;
  const overlay = document.createElement("div");
  overlay.classList.add("overlay");
  overlay.innerHTML = win
    ? "<h1>Победа! Ты уничтожил флот противника!</h1><p>Окно закроется через 5 секунд...</p>"
    : "<h1>Поражение! Твой флот уничтожен!</h1><p>Окно закроется через 5 секунд...</p>";

  document.body.appendChild(overlay);

  const closeOverlay = () => {
    if (overlay.parentNode) overlay.remove();
  };

  overlay.addEventListener("click", closeOverlay);
  overlay.addEventListener("touchstart", e => {
    e.preventDefault();
    closeOverlay();
  });

  setTimeout(closeOverlay, 5000);
}