var rows = 9;
var cols = 9;
var totalMines = 10;

var grid = [];
var isRevealed = [];
var isFlagged = [];
var gameOver = false;
var gameStarted = false;
var seconds = 0;
var ticker = null;

function startNewGame() {
  grid = [];
  isRevealed = [];
  isFlagged = [];
  gameOver = false;
  gameStarted = false;
  seconds = 0;

  clearInterval(ticker);
  document.getElementById('timer').textContent = 0;
  document.getElementById('mineCount').textContent = totalMines;
  document.getElementById('msg').textContent = '';

  for (var i = 0; i < rows; i++) {
    grid[i] = [];
    isRevealed[i] = [];
    isFlagged[i] = [];
    for (var j = 0; j < cols; j++) {
      grid[i][j] = 0;
      isRevealed[i][j] = false;
      isFlagged[i][j] = false;
    }
  }

  dropMines();
  countNeighborMines();
  drawBoard();
}

function dropMines() {
  var placed = 0;
  while (placed < totalMines) {
    var row = Math.floor(Math.random() * rows);
    var col = Math.floor(Math.random() * cols);
    if (grid[row][col] != -1) {
      grid[row][col] = -1;
      placed++;
    }
  }
}

function countNeighborMines() {
  for (var i = 0; i < rows; i++) {
    for (var j = 0; j < cols; j++) {
      if (grid[i][j] === -1) continue;
      var nearby = getNeighbors(i, j);
      var mineCount = 0;
      for (var k = 0; k < nearby.length; k++) {
        var nr = nearby[k][0];
        var nc = nearby[k][1];
        if (grid[nr][nc] === -1) mineCount++;
      }
      grid[i][j] = mineCount;
    }
  }
}

function getNeighbors(r, c) {
  var result = [];
  for (var dr = -1; dr <= 1; dr++) {
    for (var dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      var nr = r + dr;
      var nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        result.push([nr, nc]);
      }
    }
  }
  return result;
}

function revealCell(r, c) {
  if (isRevealed[r][c] || isFlagged[r][c] || gameOver) return;
  isRevealed[r][c] = true;

  if (grid[r][c] === 0) {
    var nearby = getNeighbors(r, c);
    for (var i = 0; i < nearby.length; i++) {
      revealCell(nearby[i][0], nearby[i][1]);
    }
  }
}

function drawBoard() {
  var boardEl = document.getElementById('board');
  boardEl.innerHTML = '';

  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var cell = document.createElement('div');
      cell.className = 'cell';

      if (isRevealed[r][c]) {
        cell.classList.add('revealed');
        if (grid[r][c] === -1) {
          cell.classList.add('mine');
          cell.textContent = '💣';
        } else if (grid[r][c] > 0) {
          cell.textContent = grid[r][c];
          cell.classList.add('n' + grid[r][c]);
        }
      } else if (isFlagged[r][c]) {
        cell.classList.add('flagged');
        cell.textContent = 'flag';
      }

      (function(row, col) {
        cell.addEventListener('click', function() { handleClick(row, col); });
        cell.addEventListener('contextmenu', function(e) {
          e.preventDefault();
          handleRightClick(row, col);
        });
      })(r, c);

      boardEl.appendChild(cell);
    }
  }
}

function handleClick(r, c) {
  if (gameOver || isRevealed[r][c] || isFlagged[r][c]) return;

  if (!gameStarted) {
    gameStarted = true;
    ticker = setInterval(function() {
      seconds++;
      document.getElementById('timer').textContent = seconds;
    }, 1000);
  }

  if (grid[r][c] === -1) {
    isRevealed[r][c] = true;
    endGame(false);
  } else {
    revealCell(r, c);
    if (didWin()) endGame(true);
  }

  drawBoard();
}

function handleRightClick(r, c) {
  if (gameOver || isRevealed[r][c]) return;
  isFlagged[r][c] = !isFlagged[r][c];

  var flagCount = 0;
  for (var i = 0; i < rows; i++)
    for (var j = 0; j < cols; j++)
      if (isFlagged[i][j]) flagCount++;

  document.getElementById('mineCount').textContent = totalMines - flagCount;
  drawBoard();
}

function didWin() {
  for (var i = 0; i < rows; i++)
    for (var j = 0; j < cols; j++)
      if (grid[i][j] !== -1 && !isRevealed[i][j]) return false;
  return true;
}

function endGame(won) {
  gameOver = true;
  clearInterval(ticker);

  if (!won) {
    for (var i = 0; i < rows; i++)
      for (var j = 0; j < cols; j++)
        if (grid[i][j] === -1) isRevealed[i][j] = true;
  }

  document.getElementById('msg').textContent = won ? '🎉 You Win!' : '💥 Game Over!';
}

document.getElementById('restart').addEventListener('click', startNewGame);
startNewGame();