const symbols = ['☀', '★', '◆', '☁', '✦', '☕', '♫', '☘'];

const boardElement = document.getElementById('game-board');
const drawCountElement = document.getElementById('draw-count');
const matchCountElement = document.getElementById('match-count');
const statusElement = document.getElementById('status-message');
const resetButton = document.getElementById('reset-button');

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

resetButton.addEventListener('click', resetGame);
resetGame();
