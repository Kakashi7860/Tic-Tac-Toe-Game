// Simple Tic Tac Toe for kids. No libraries, easy to read.
(function () {
  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const resetBtn = document.getElementById('resetBtn');
  const swapBtn = document.getElementById('swapBtn');
  const cells = Array.from(boardEl.querySelectorAll('.cell'));

  // game state
  let board = Array(9).fill(null); // 'X' or 'O' or null
  let currentPlayer = 'X';
  let starter = 'X'; // who starts the next/new game
  let running = true;

  const wins = [
    [0,1,2], [3,4,5], [6,7,8], // rows
    [0,3,6], [1,4,7], [2,5,8], // cols
    [0,4,8], [2,4,6]           // diagonals
  ];

  function updateStatus(text) {
    statusEl.textContent = text;
  }

  function renderCell(index) {
    const el = cells[index];
    el.classList.remove('x','o','win');
    const val = board[index];
    if (val === 'X') el.textContent = 'X', el.classList.add('x');
    else if (val === 'O') el.textContent = 'O', el.classList.add('o');
    else el.textContent = '';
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

  function handleMove(index) {
    if (!running) return;
    if (board[index]) return; // already taken

    board[index] = currentPlayer;
    renderCell(index);

    const result = checkWin();
    if (result) {
      running = false;
      if (result.winner) {
        updateStatus(`Player ${result.winner} wins!`);
        highlightWin(result.combo);
      } else {
        updateStatus("It's a draw!");
      }
      return;
    }

    // switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus(`Player ${currentPlayer}'s turn`);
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

  // Start initial game
  swapBtn.textContent = `Starter: ${starter}`;
  startNewGame();
})();