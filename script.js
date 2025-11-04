// Enhanced Tic Tac Toe with AI, themes, and animations
(function () {
  // DOM Elements
  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const resetBtn = document.getElementById('resetBtn');
  const swapBtn = document.getElementById('swapBtn');
  const themeToggle = document.getElementById('themeToggle');
  const modeToggle = document.getElementById('modeToggle');
  const cells = Array.from(boardEl.querySelectorAll('.cell'));
  
  // Audio elements
  const moveSound = new Audio('audio/move.mp3');
  const winSound = new Audio('audio/win.mp3');
  
  // Initialize scores
  const scores = {
    X: 0,
    O: 0,
    draws: 0
  };

  // Game state
  let board = Array(9).fill(null);
  let currentPlayer = 'X';
  let starter = 'X';
  let running = true;
  let isAIMode = false;
  let isLightTheme = false;

  const wins = [
    [0,1,2], [3,4,5], [6,7,8], // rows
    [0,3,6], [1,4,7], [2,5,8], // cols
    [0,4,8], [2,4,6]           // diagonals
  ];

  function updateStatus(text) {
    statusEl.textContent = text;
  }

  function updateScores() {
    document.getElementById('scoreX').textContent = scores.X;
    document.getElementById('scoreO').textContent = scores.O;
    document.getElementById('scoreDraws').textContent = scores.draws;
  }

  function renderCell(index) {
    const el = cells[index];
    el.classList.remove('x','o','win');
    const val = board[index];
    if (val === 'X') el.textContent = 'X', el.classList.add('x');
    else if (val === 'O') el.textContent = 'O', el.classList.add('o');
    else el.textContent = '';

    // Add pop-in animation
    if (val) {
      el.style.animation = 'none';
      el.offsetHeight; // Trigger reflow
      el.style.animation = 'popIn 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    }
  }

  // AI Move function
  function getAIMove() {
    // First check for winning move
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        if (checkWin()?.winner === 'O') {
          board[i] = null;
          return i;
        }
        board[i] = null;
      }
    }

    // Then check for blocking player's winning move
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'X';
        if (checkWin()?.winner === 'X') {
          board[i] = null;
          return i;
        }
        board[i] = null;
      }
    }

    // Try to take center
    if (!board[4]) return 4;

    // Try to take corners
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => !board[i]);
    if (availableCorners.length > 0) {
      return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // Take any available space
    const available = board.map((cell, i) => cell === null ? i : null).filter(i => i !== null);
    return available[Math.floor(Math.random() * available.length)];
  }

  function checkWin() {
    for (const combo of wins) {
      const [a,b,c] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], combo };
      }
    }
    if (board.every(cell => cell !== null)) return { winner: null, combo: null }; // draw
    return null; // game continues
  }

  function highlightWin(combo) {
    combo.forEach(i => cells[i].classList.add('win'));
  }

  async function handleMove(index) {
    if (!running) return;
    if (board[index]) return; // already taken

    // Player's move
    board[index] = currentPlayer;
    renderCell(index);
    moveSound.play();

    const result = checkWin();
    if (result) {
      running = false;
      if (result.winner) {
        updateStatus(`Player ${result.winner} wins!`);
        highlightWin(result.combo);
        winSound.play();
        scores[result.winner]++;
      } else {
        updateStatus("It's a draw!");
        scores.draws++;
      }
      updateScores();
      return;
    }

    // Switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus(`Player ${currentPlayer}'s turn`);

    // AI move if enabled and it's O's turn
    if (isAIMode && currentPlayer === 'O' && running) {
      // Add small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
      const aiMove = getAIMove();
      handleMove(aiMove);
    }
  }

  // add click + keyboard handlers
  cells.forEach((cell, idx) => {
    cell.addEventListener('click', () => handleMove(idx));
    cell.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleMove(idx);
      }
    });
  });

  resetBtn.addEventListener('click', startNewGame);

  swapBtn.addEventListener('click', () => {
    starter = starter === 'X' ? 'O' : 'X';
    swapBtn.textContent = `Starter: ${starter}`;
    startNewGame();
  });

  function startNewGame() {
    board.fill(null);
    cells.forEach((c) => { c.classList.remove('x','o','win'); c.textContent = ''; });
    currentPlayer = starter;
    running = true;
    updateStatus(`Player ${currentPlayer}'s turn`);
  }

  // Theme switching
  function toggleTheme() {
    isLightTheme = !isLightTheme;
    document.body.setAttribute('data-theme', isLightTheme ? 'light' : 'dark');
    themeToggle.textContent = isLightTheme ? '🌙' : '☀️';
    localStorage.setItem('theme', isLightTheme ? 'light' : 'dark');
  }

  // Game mode switching
  function toggleGameMode() {
    isAIMode = !isAIMode;
    modeToggle.textContent = isAIMode ? '👥' : '🤖';
    localStorage.setItem('gameMode', isAIMode ? 'ai' : 'human');
    startNewGame();
  }

  // Load saved preferences
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    toggleTheme();
  }

  const savedGameMode = localStorage.getItem('gameMode');
  if (savedGameMode === 'ai') {
    toggleGameMode();
  }

  // Event listeners for theme and mode toggles
  themeToggle.addEventListener('click', toggleTheme);
  modeToggle.addEventListener('click', toggleGameMode);

  // Add animation keyframes to the document
  const style = document.createElement('style');
  style.textContent = `
    @keyframes popIn {
      0% { transform: scale(0.3); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }
  `;
  document.head.appendChild(style);

  // Start initial game
  swapBtn.textContent = `Starter: ${starter}`;
  updateScores();
  startNewGame();
})();