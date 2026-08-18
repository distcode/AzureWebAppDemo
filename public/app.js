const symbols = ['☀', '★', '◆', '☁', '✦', '☕', '♫', '☘'];

const boardElement = document.getElementById('game-board');
const drawCountElement = document.getElementById('draw-count');
const matchCountElement = document.getElementById('match-count');
const statusElement = document.getElementById('status-message');
const resetButton = document.getElementById('reset-button');
const sudokuBoardElement = document.getElementById('sudoku-board');
const sudokuControlsElement = document.getElementById('sudoku-controls');
const sudokuResetButton = document.getElementById('sudoku-reset-button');
const sudokuStatusElement = document.getElementById('sudoku-status');

let deck = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let drawCount = 0;
let matchedPairs = 0;

function shuffle(items) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

function createDeck() {
  const cardPairs = symbols.flatMap((symbol, index) => [
    { id: `${symbol}-${index}-a`, symbol, matched: false, revealed: false },
    { id: `${symbol}-${index}-b`, symbol, matched: false, revealed: false }
  ]);

  return shuffle(cardPairs);
}

function updateStats() {
  drawCountElement.textContent = String(drawCount);
  matchCountElement.textContent = `${matchedPairs} / ${symbols.length}`;
}

function setStatus(message) {
  statusElement.textContent = message;
}

function renderBoard() {
  boardElement.innerHTML = '';

  deck.forEach((card) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `card ${card.revealed || card.matched ? 'is-flipped' : ''} ${card.matched ? 'is-matched' : ''}`;
    button.setAttribute('aria-label', card.revealed || card.matched ? `Card showing ${card.symbol}` : 'Hidden card');
    button.dataset.cardId = card.id;

    const cardInner = document.createElement('span');
    cardInner.className = 'card-inner';

    const back = document.createElement('span');
    back.className = 'card-face card-back';
    back.textContent = '?';

    const front = document.createElement('span');
    front.className = 'card-face card-front';
    front.textContent = card.symbol;

    cardInner.append(back, front);
    button.appendChild(cardInner);
    button.addEventListener('click', () => handleCardClick(card.id));
    boardElement.appendChild(button);
  });
}

function resetGame() {
  deck = createDeck();
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  drawCount = 0;
  matchedPairs = 0;
  updateStats();
  setStatus('Find all matching pairs.');
  renderBoard();
}

function handleCardClick(cardId) {
  const card = deck.find((entry) => entry.id === cardId);

  if (!card || lockBoard || card.revealed || card.matched) {
    return;
  }

  card.revealed = true;
  renderBoard();

  if (!firstCard) {
    firstCard = card;
    setStatus('Choose one more card.');
    return;
  }

  secondCard = card;
  drawCount += 1;
  updateStats();

  if (firstCard.symbol === secondCard.symbol) {
    firstCard.matched = true;
    secondCard.matched = true;
    matchedPairs += 1;
    updateStats();

    if (matchedPairs === symbols.length) {
      setStatus(`You matched all pairs in ${drawCount} draws!`);
    } else {
      setStatus('Nice match! Keep going.');
    }

    firstCard = null;
    secondCard = null;
    renderBoard();
    return;
  }

  lockBoard = true;
  setStatus('Not a match. Try again.');

  window.setTimeout(() => {
    if (firstCard) {
      firstCard.revealed = false;
    }

    if (secondCard) {
      secondCard.revealed = false;
    }

    firstCard = null;
    secondCard = null;
    lockBoard = false;
    renderBoard();
    setStatus('Find all matching pairs.');
  }, 800);
}

const solvedSudoku = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9]
];

let selectedSudokuCell = null;
let sudokuBoard = [];
let sudokuPuzzle = [];

function cloneBoard(board) {
  return board.map((row) => [...row]);
}

function shuffle(items) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

function generateSudokuPuzzle() {
  const puzzle = cloneBoard(solvedSudoku);
  const positions = [];

  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      positions.push({ row, column });
    }
  }

  const shuffledPositions = shuffle(positions);
  const cellsToRemove = 40;

  for (let index = 0; index < cellsToRemove; index += 1) {
    const { row, column } = shuffledPositions[index];
    puzzle[row][column] = 0;
  }

  return puzzle;
}

function renderSudoku() {
  sudokuBoardElement.innerHTML = '';

  sudokuBoard.forEach((row, rowIndex) => {
    row.forEach((value, columnIndex) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'sudoku-cell';
      cell.textContent = value === 0 ? '' : String(value);

      if (sudokuPuzzle[rowIndex][columnIndex] !== 0) {
        cell.classList.add('fixed');
      }

      if (selectedSudokuCell && selectedSudokuCell.row === rowIndex && selectedSudokuCell.column === columnIndex) {
        cell.classList.add('selected');
      }

      cell.addEventListener('click', () => {
        selectedSudokuCell = { row: rowIndex, column: columnIndex };
        renderSudoku();
        sudokuStatusElement.textContent = 'Selected a cell. Use the number pad or keyboard.';
      });

      sudokuBoardElement.appendChild(cell);
    });
  });
}

function renderSudokuControls() {
  sudokuControlsElement.innerHTML = '';

  for (let value = 1; value <= 9; value += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sudoku-number';
    button.textContent = String(value);
    button.addEventListener('click', () => {
      if (!selectedSudokuCell) {
        sudokuStatusElement.textContent = 'Select a cell first.';
        return;
      }

      const { row, column } = selectedSudokuCell;

      if (sudokuPuzzle[row][column] !== 0) {
        sudokuStatusElement.textContent = 'That cell is fixed and cannot be changed.';
        return;
      }

      sudokuBoard[row][column] = value;
      renderSudoku();

      if (JSON.stringify(sudokuBoard) === JSON.stringify(solvedSudoku)) {
        sudokuStatusElement.textContent = 'Puzzle solved! Great job!';
      } else {
        sudokuStatusElement.textContent = `Placed ${value} in row ${row + 1}, column ${column + 1}.`;
      }
    });

    sudokuControlsElement.appendChild(button);
  }

  const clearButton = document.createElement('button');
  clearButton.type = 'button';
  clearButton.className = 'sudoku-number';
  clearButton.textContent = 'Clear';
  clearButton.addEventListener('click', () => {
    if (!selectedSudokuCell) {
      sudokuStatusElement.textContent = 'Select a cell first.';
      return;
    }

    const { row, column } = selectedSudokuCell;

    if (sudokuPuzzle[row][column] !== 0) {
      sudokuStatusElement.textContent = 'That cell is fixed and cannot be cleared.';
      return;
    }

    sudokuBoard[row][column] = 0;
    renderSudoku();
    sudokuStatusElement.textContent = 'Cell cleared.';
  });

  sudokuControlsElement.appendChild(clearButton);
}

function resetSudoku() {
  sudokuPuzzle = generateSudokuPuzzle();
  sudokuBoard = cloneBoard(sudokuPuzzle);
  selectedSudokuCell = null;
  sudokuStatusElement.textContent = 'New puzzle ready. Select a cell and enter a number.';
  renderSudoku();
}

function solveSudoku() {
  sudokuBoard = cloneBoard(solvedSudoku);
  selectedSudokuCell = null;
  sudokuStatusElement.textContent = 'Puzzle solved!';
  renderSudoku();
}

document.addEventListener('keydown', (event) => {
  if (!selectedSudokuCell) {
    return;
  }

  const { row, column } = selectedSudokuCell;

  if (sudokuPuzzle[row][column] !== 0) {
    return;
  }

  if (/^[1-9]$/.test(event.key)) {
    sudokuBoard[row][column] = Number(event.key);
    renderSudoku();

    if (JSON.stringify(sudokuBoard) === JSON.stringify(solvedSudoku)) {
      sudokuStatusElement.textContent = 'Puzzle solved! Great job!';
    } else {
      sudokuStatusElement.textContent = `Placed ${event.key} in row ${row + 1}, column ${column + 1}.`;
    }

    return;
  }

  if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
    sudokuBoard[row][column] = 0;
    renderSudoku();
    sudokuStatusElement.textContent = 'Cell cleared.';
  }
});

resetButton.addEventListener('click', resetGame);
sudokuResetButton.addEventListener('click', resetSudoku);
document.getElementById('sudoku-solve-button').addEventListener('click', solveSudoku);
resetGame();
resetSudoku();
renderSudokuControls();
