// ==========================================
// 0. TOAST (утилита)
// ==========================================
function funToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'rpg-toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  void toast.offsetWidth;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// ==========================================
// 1. КАМЕНЬ НОЖНИЦЫ БУМАГА
// ==========================================
function initRPS() {
  const rpsBtns = document.querySelectorAll('.rps-btn');
  const rpsResult = document.getElementById('rps-result');
  if (!rpsBtns.length) return;

  const choices = { rock: '✊', scissors: '✌️', paper: '✋' };
  const beats = { rock: 'scissors', scissors: 'paper', paper: 'rock' };
  const names = { rock: 'Камень', scissors: 'Ножницы', paper: 'Бумага' };

  rpsBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const playerChoice = btn.dataset.choice;
      const keys = Object.keys(choices);
      const computerChoice = keys[Math.floor(Math.random() * keys.length)];

      let result = '';
      if (playerChoice === computerChoice) {
        result = `Ничья! Вы оба выбрали ${names[playerChoice]}`;
      } else if (beats[playerChoice] === computerChoice) {
        result = `Ты выиграл! ${names[playerChoice]} бьет ${names[computerChoice]}`;
      } else {
        result = `Ты проиграл! ${names[computerChoice]} бьет ${names[playerChoice]}`;
      }

      rpsResult.innerHTML = `
        <div>Твой выбор: <span>${choices[playerChoice]}</span></div>
        <div>Выбор ИИ: <span>${choices[computerChoice]}</span></div>
        <h3>${result}</h3>
      `;
    });
  });
}

// ==========================================
// 2. ВИСЕЛИЦА
// ==========================================
function initHangman() {
  const wordEl = document.getElementById('hangman-word');
  const lettersEl = document.getElementById('hangman-letters');
  const livesEl = document.getElementById('hangman-lives');
  const resetBtn = document.getElementById('hangman-reset');
  const canvas = document.getElementById('hangman-canvas');
  if (!wordEl || !canvas) return;

  const words = ['ПРОГРАММИСТ', 'КЛАВИАТУРА', 'ИНТЕРНЕТ', 'КОМПЬЮТЕР', 'ТЕЛЕФОН', 'ГИТХАБ', 'БРАУЗЕР'];
  let word = '';
  let guessed = [];
  let lives = 6;
  const maxLives = 6;

  function drawHangman() {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    if (lives < maxLives) {
      ctx.beginPath(); ctx.moveTo(20, canvas.height - 20); ctx.lineTo(canvas.width - 20, canvas.height - 20); ctx.stroke();
    }
    if (lives < maxLives - 1) {
      ctx.beginPath(); ctx.moveTo(40, canvas.height - 20); ctx.lineTo(40, 20); ctx.stroke();
    }
    if (lives < maxLives - 2) {
      ctx.beginPath(); ctx.moveTo(40, 20); ctx.lineTo(canvas.width - 40, 20); ctx.stroke();
    }
    if (lives < maxLives - 3) {
      ctx.beginPath(); ctx.moveTo(canvas.width - 40, 20); ctx.lineTo(canvas.width - 40, 50); ctx.stroke();
    }
    if (lives < maxLives - 4) {
      ctx.beginPath(); ctx.arc(canvas.width - 40, 70, 20, 0, Math.PI * 2); ctx.stroke();
    }
    if (lives < maxLives - 5) {
      ctx.beginPath(); ctx.moveTo(canvas.width - 40, 90); ctx.lineTo(canvas.width - 40, 140); ctx.stroke();
    }
    if (lives < maxLives - 6) {
      ctx.beginPath(); ctx.moveTo(canvas.width - 40, 100); ctx.lineTo(canvas.width - 70, 120); ctx.moveTo(canvas.width - 40, 100); ctx.lineTo(canvas.width - 10, 120); ctx.stroke();
    }
  }

  function render() {
    wordEl.textContent = word.split('').map(letter => guessed.includes(letter) ? letter : '_').join(' ');
    livesEl.textContent = `Жизни: ${lives}`;

    if (word.split('').every(letter => guessed.includes(letter))) {
      lettersEl.innerHTML = '<div class="win-msg">Ты победил!</div>';
      resetBtn.style.display = 'inline-block';
      return;
    }
    if (lives <= 0) {
      lettersEl.innerHTML = `<div class="lose-msg">Ты проиграл. Слово было: ${word}</div>`;
      resetBtn.style.display = 'inline-block';
      return;
    }
    drawHangman();
  }

  function createKeyboard() {
    lettersEl.innerHTML = '';
    const alphabet = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
    alphabet.split('').forEach(letter => {
      const btn = document.createElement('button');
      btn.className = 'letter-btn';
      btn.textContent = letter;
      btn.addEventListener('click', () => {
        if (guessed.includes(letter)) return;
        guessed.push(letter);
        if (!word.includes(letter)) lives--;
        btn.disabled = true;
        render();
      });
      lettersEl.appendChild(btn);
    });
  }

  function startGame() {
    word = words[Math.floor(Math.random() * words.length)];
    guessed = [];
    lives = maxLives;
    resetBtn.style.display = 'none';
    createKeyboard();
    render();
  }

  if (resetBtn) resetBtn.addEventListener('click', startGame);
  startGame();
}

// ==========================================
// 3. 2048
// ==========================================
function init2048() {
  const boardEl = document.getElementById('game-2048');
  const scoreEl = document.getElementById('score-2048');
  const newGameBtn = document.getElementById('new-game-2048');
  if (!boardEl) return;

  let board = [];
  let score = 0;

  function init() {
    board = Array(4).fill(null).map(() => Array(4).fill(0));
    score = 0;
    addTile();
    addTile();
    render();
  }

  function addTile() {
    const empty = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board[r][c] === 0) empty.push({ r, c });
      }
    }
    if (empty.length) {
      const { r, c } = empty[Math.floor(Math.random() * empty.length)];
      board[r][c] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  function render() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = board[r][c];
        const cell = document.createElement('div');
        cell.className = 'cell';
        if (val > 0) {
          cell.textContent = val;
          cell.dataset.value = val > 2048 ? 'super' : val;
        }
        boardEl.appendChild(cell);
      }
    }
    if (scoreEl) scoreEl.textContent = score;
  }

  function move(dir) {
    const oldBoard = JSON.stringify(board);
    for (let i = 0; i < 4; i++) {
      let row = [];
      for (let j = 0; j < 4; j++) {
        if (dir === 'left') row.push(board[i][j]);
        if (dir === 'right') row.push(board[i][3 - j]);
        if (dir === 'up') row.push(board[j][i]);
        if (dir === 'down') row.push(board[3 - j][i]);
      }
      row = row.filter(v => v !== 0);
      for (let j = 0; j < row.length - 1; j++) {
        if (row[j] === row[j + 1]) {
          row[j] *= 2;
          score += row[j];
          row[j + 1] = 0;
        }
      }
      row = row.filter(v => v !== 0);
      while (row.length < 4) row.push(0);

      for (let j = 0; j < 4; j++) {
        if (dir === 'left') board[i][j] = row[j];
        if (dir === 'right') board[i][3 - j] = row[j];
        if (dir === 'up') board[j][i] = row[j];
        if (dir === 'down') board[3 - j][i] = row[j];
      }
    }
    if (JSON.stringify(board) !== oldBoard) {
      addTile();
      render();
    }
  }

  boardEl.setAttribute('tabindex', '0');
  boardEl.style.outline = 'none';
  boardEl.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') move('left');
      if (e.key === 'ArrowRight') move('right');
      if (e.key === 'ArrowUp') move('up');
      if (e.key === 'ArrowDown') move('down');
    }
  });

  let startX = 0;
  let startY = 0;
  let isSwiping = false;

  boardEl.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    isSwiping = true;
  }, { passive: true });

  boardEl.addEventListener('touchmove', (e) => {
    if (isSwiping) e.preventDefault();
  }, { passive: false });

  boardEl.addEventListener('touchend', (e) => {
    if (!isSwiping) return;
    isSwiping = false;

    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const dx = endX - startX;
    const dy = endY - startY;

    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) move('right');
      else move('left');
    } else {
      if (dy > 0) move('down');
      else move('up');
    }
  }, { passive: true });

  if (newGameBtn) newGameBtn.addEventListener('click', init);
  init();
}

// ==========================================
// 4. МЕМОРИ
// ==========================================
function initMemory() {
  const board = document.getElementById('memory-board');
  const movesEl = document.getElementById('memory-moves');
  const resetBtn = document.getElementById('memory-reset');
  const diffBtns = document.querySelectorAll('.diff-btn');
  if (!board) return;

  const emojis = [
    '🍎', '🍌', '🍇', '🍓', '🍒', '🍑', '🍍', '🥝',
    '🍉', '🍊', '🍋', '🍐', '🍏', '🍈', '🍅', '🥥',
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
    '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'
  ];

  let cards = [];
  let flipped = [];
  let matched = [];
  let moves = 0;
  let lock = false;
  let currentCols = 4;

  function initGame(cols) {
    currentCols = cols;
    const totalPairs = (cols * cols) / 2;
    const selectedEmojis = emojis.slice(0, totalPairs);
    cards = [...selectedEmojis, ...selectedEmojis];
    cards.sort(() => Math.random() - 0.5);

    flipped = [];
    matched = [];
    moves = 0;
    lock = false;
    if (movesEl) movesEl.textContent = `Ходы: ${moves}`;

    renderBoard();
  }

  function renderBoard() {
    board.innerHTML = '';
    board.style.gridTemplateColumns = `repeat(${currentCols}, 1fr)`;

    cards.forEach((emoji, index) => {
      const card = document.createElement('div');
      card.className = 'memory-card';
      if (matched.includes(index)) card.classList.add('matched');
      if (flipped.includes(index)) card.classList.add('flipped');

      card.dataset.index = index;
      card.innerHTML = `
        <div class="card-front">?</div>
        <div class="card-back">${emoji}</div>
      `;
      card.addEventListener('click', () => flipCard(index));
      board.appendChild(card);
    });
  }

  function flipCard(index) {
    if (lock || flipped.includes(index) || matched.includes(index)) return;

    flipped.push(index);
    updateCardVisuals();

    if (flipped.length === 2) {
      moves++;
      if (movesEl) movesEl.textContent = `Ходы: ${moves}`;

      const [i1, i2] = flipped;
      if (cards[i1] === cards[i2]) {
        matched.push(i1, i2);
        flipped = [];
        updateCardVisuals();
        if (matched.length === cards.length) {
          setTimeout(() => funToast(`🎉 Победа! Ходов: ${moves}`), 500);
        }
      } else {
        lock = true;
        setTimeout(() => {
          flipped = [];
          updateCardVisuals();
          lock = false;
        }, 1000);
      }
    }
  }

  function updateCardVisuals() {
    const cardElements = board.querySelectorAll('.memory-card');
    cardElements.forEach((el, index) => {
      if (flipped.includes(index) || matched.includes(index)) {
        el.classList.add('flipped');
      } else {
        el.classList.remove('flipped');
      }
      if (matched.includes(index)) {
        el.classList.add('matched');
      }
    });
  }

  diffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      diffBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const size = parseInt(btn.dataset.size, 10);
      initGame(size);
    });
  });

  if (resetBtn) resetBtn.addEventListener('click', () => initGame(currentCols));
  initGame(4);
}

// ==========================================
// 5. МОРСКОЙ БОЙ
// ==========================================
function initBattleship() {
  const playerBoard = document.getElementById('player-board');
  const enemyBoard = document.getElementById('enemy-board');
  const statusEl = document.getElementById('battleship-status');
  const resetBtn = document.getElementById('battleship-reset');
  const randomBtn = document.getElementById('battleship-random');
  const startBtn = document.getElementById('battleship-start');
  if (!playerBoard || !enemyBoard) return;

  const size = 10;
  const shipsConfig = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
  let playerShips = [];
  let enemyShips = [];
  let playerShots = [];
  let enemyShots = [];
  let playerTurn = true;
  let gameStarted = false;
  let placingShipIndex = 0;

  function renderBoard(container, ships, shots, hideShips = false) {
    container.innerHTML = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = document.createElement('div');
        cell.className = 'battle-cell';
        cell.dataset.r = r;
        cell.dataset.c = c;

        if (ships.some(s => s.r === r && s.c === c)) {
          if (!hideShips) cell.classList.add('ship');
        }

        const shot = shots.find(s => s.r === r && s.c === c);
        if (shot) {
          cell.classList.add(shot.hit ? 'hit' : 'miss');
          cell.textContent = shot.hit ? '💥' : '•';
        }
        container.appendChild(cell);
      }
    }
  }

  function isAreaFree(r, c, ships) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          if (ships.some(s => s.r === nr && s.c === nc)) return false;
        }
      }
    }
    return true;
  }

  function placeShip(r, c, length, horizontal, shipsArray) {
    const newShip = [];
    for (let i = 0; i < length; i++) {
      const nr = horizontal ? r : r + i;
      const nc = horizontal ? c + i : c;
      if (nr >= size || nc >= size) return false;
      if (!isAreaFree(nr, nc, shipsArray)) return false;
      newShip.push({ r: nr, c: nc });
    }
    shipsArray.push(...newShip);
    return true;
  }

  function handlePlacement(e) {
    if (gameStarted || placingShipIndex >= shipsConfig.length) return;
    const cell = e.target.closest('.battle-cell');
    if (!cell) return;
    const r = parseInt(cell.dataset.r);
    const c = parseInt(cell.dataset.c);

    const length = shipsConfig[placingShipIndex];
    if (placeShip(r, c, length, true, playerShips)) {
      placingShipIndex++;
      renderBoard(playerBoard, playerShips, playerShots);
      if (statusEl && placingShipIndex >= shipsConfig.length) {
        statusEl.textContent = 'Все корабли расставлены! Нажми "В бой!"';
      }
    } else {
      if (statusEl) statusEl.textContent = 'Сюда нельзя! Корабли не должны касаться друг друга.';
    }
  }

  playerBoard.addEventListener('click', handlePlacement);

  function randomPlacement() {
    playerShips = [];
    placingShipIndex = 0;
    shipsConfig.forEach(length => {
      let placed = false;
      while (!placed) {
        const horizontal = Math.random() > 0.5;
        const r = Math.floor(Math.random() * size);
        const c = Math.floor(Math.random() * size);
        placed = placeShip(r, c, length, horizontal, playerShips);
      }
      placingShipIndex++;
    });
    renderBoard(playerBoard, playerShips, playerShots);
    if (statusEl) statusEl.textContent = 'Корабли расставлены! Нажми "В бой!"';
  }

  if (randomBtn) randomBtn.addEventListener('click', randomPlacement);

  function enemyPlacement() {
    enemyShips = [];
    shipsConfig.forEach(length => {
      let placed = false;
      while (!placed) {
        const horizontal = Math.random() > 0.5;
        const r = Math.floor(Math.random() * size);
        const c = Math.floor(Math.random() * size);
        placed = placeShip(r, c, length, horizontal, enemyShips);
      }
    });
  }

  function startGame() {
    if (placingShipIndex < shipsConfig.length) {
      if (statusEl) statusEl.textContent = 'Сначала расставь все корабли!';
      return;
    }
    gameStarted = true;
    playerTurn = true;
    playerShots = [];
    enemyShots = [];
    enemyPlacement();
    if (statusEl) statusEl.textContent = 'Твой ход!';
    renderBoard(playerBoard, playerShips, playerShots);
    renderBoard(enemyBoard, [], []);
  }

  if (startBtn) startBtn.addEventListener('click', startGame);

  function checkAndMarkSunk(r, c, ships, shots) {
    const shipCells = [];
    const queue = [{ r, c }];
    const visited = new Set();

    while (queue.length) {
      const curr = queue.shift();
      const key = `${curr.r},${curr.c}`;
      if (visited.has(key)) continue;
      visited.add(key);

      if (ships.some(s => s.r === curr.r && s.c === curr.c)) {
        shipCells.push(curr);
        const dirs = [{ r: 1, c: 0 }, { r: -1, c: 0 }, { r: 0, c: 1 }, { r: 0, c: -1 }];
        dirs.forEach(d => {
          const nr = curr.r + d.r;
          const nc = curr.c + d.c;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            queue.push({ r: nr, c: nc });
          }
        });
      }
    }

    const isSunk = shipCells.every(cell =>
      shots.some(s => s.r === cell.r && s.c === cell.c && s.hit)
    );

    if (isSunk) {
      shipCells.forEach(cell => {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cell.r + dr;
            const nc = cell.c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
              if (!shots.some(s => s.r === nr && s.c === nc)) {
                shots.push({ r: nr, c: nc, hit: false });
              }
            }
          }
        }
      });
    }
  }

  enemyBoard.addEventListener('click', (e) => {
    if (!gameStarted || !playerTurn) return;
    const cell = e.target.closest('.battle-cell');
    if (!cell) return;
    const r = parseInt(cell.dataset.r);
    const c = parseInt(cell.dataset.c);

    if (playerShots.some(s => s.r === r && s.c === c)) return;

    const hit = enemyShips.some(s => s.r === r && s.c === c);
    playerShots.push({ r, c, hit });

    if (hit) {
      checkAndMarkSunk(r, c, enemyShips, playerShots);
    }

    renderBoard(enemyBoard, [], playerShots);
    checkWin();

    if (hit) {
      if (statusEl) statusEl.textContent = 'Попал! Стреляй еще!';
    } else {
      playerTurn = false;
      if (statusEl) statusEl.textContent = 'Мимо! Ход противника...';
      setTimeout(enemyMove, 1000);
    }
  });

  function enemyMove() {
    if (gameStarted) {
      let r, c;
      do {
        r = Math.floor(Math.random() * size);
        c = Math.floor(Math.random() * size);
      } while (enemyShots.some(s => s.r === r && s.c === c));

      const hit = playerShips.some(s => s.r === r && s.c === c);
      enemyShots.push({ r, c, hit });

      if (hit) {
        checkAndMarkSunk(r, c, playerShips, enemyShots);
      }

      renderBoard(playerBoard, playerShips, enemyShots);
      checkWin();

      if (hit) {
        if (statusEl) statusEl.textContent = 'Противник попал! Его ход...';
        setTimeout(enemyMove, 1000);
      } else {
        playerTurn = true;
        if (statusEl) statusEl.textContent = 'Твой ход!';
      }
    }
  }

  function checkWin() {
    const playerHitAll = enemyShips.every(s => playerShots.some(shot => shot.r === s.r && shot.c === s.c && shot.hit));
    const enemyHitAll = playerShips.every(s => enemyShots.some(shot => shot.r === s.r && shot.c === s.c && shot.hit));

    if (playerHitAll) {
      if (statusEl) statusEl.textContent = 'Ты победил! 🎉';
      gameStarted = false;
    } else if (enemyHitAll) {
      if (statusEl) statusEl.textContent = 'Ты проиграл! 💀';
      gameStarted = false;
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      playerShips = [];
      enemyShips = [];
      playerShots = [];
      enemyShots = [];
      placingShipIndex = 0;
      gameStarted = false;
      playerTurn = true;
      renderBoard(playerBoard, [], []);
      renderBoard(enemyBoard, [], []);
      if (statusEl) statusEl.textContent = 'Расставь корабли (или нажми "Рандом")';
    });
  }

  renderBoard(playerBoard, [], []);
  renderBoard(enemyBoard, [], []);
  if (statusEl) statusEl.textContent = 'Расставь корабли (или нажми "Рандом")';
}

// ==========================================
// ИНИЦИАЛИЗАЦИЯ ВСЕГО ПРИ ЗАГРУЗКЕ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initRPS();
  initHangman();
  init2048();
  initMemory();
  initBattleship();
});