document.addEventListener('DOMContentLoaded', () => {
    const startScreen = document.getElementById('start-screen');
    const difficultyScreen = document.getElementById('difficulty-screen');
    const gameBoard = document.getElementById('game-board');
    const status = document.getElementById('status');
    const cells = document.querySelectorAll('.cell');
    const resetBtn = document.getElementById('reset-btn');

    let board = Array(9).fill(null);
    let currentPlayer = 'X';
    let isGameActive = true;
    let gameMode = null;
    let difficulty = null;

    // Event listeners
    document.getElementById('single-player-btn').addEventListener('click', () => {
        gameMode = 'single';
        startScreen.classList.add('hidden');
        difficultyScreen.classList.remove('hidden');
    });

    document.getElementById('two-player-btn').addEventListener('click', () => {
        gameMode = 'two';
        startScreen.classList.add('hidden');
        gameBoard.classList.remove('hidden');
        updateStatus();
    });

    document.getElementById('easy-btn').addEventListener('click', () => {
        difficulty = 'easy';
        startGame();
    });

    document.getElementById('medium-btn').addEventListener('click', () => {
        difficulty = 'medium';
        startGame();
    });

    document.getElementById('hard-btn').addEventListener('click', () => {
        difficulty = 'hard';
        startGame();
    });

    resetBtn.addEventListener('click', resetGame);

    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });

    function startGame() {
        difficultyScreen.classList.add('hidden');
        gameBoard.classList.remove('hidden');
        updateStatus();
    }

    function handleCellClick(e) {
        const index = e.target.dataset.index;
        if (board[index] || !isGameActive) return;

        makeMove(index);
        if (gameMode === 'single' && isGameActive) {
            setTimeout(botMove, 500); // Delay for bot
        }
    }

    function makeMove(index) {
        board[index] = currentPlayer;
        cells[index].classList.add(currentPlayer.toLowerCase());
        if (checkWinner()) {
            status.textContent = `Player ${currentPlayer} wins!`;
            isGameActive = false;
            return;
        }
        if (board.every(cell => cell)) {
            status.textContent = "It's a draw!";
            isGameActive = false;
            return;
        }
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updateStatus();
    }

    function updateStatus() {
        status.textContent = gameMode === 'single' && currentPlayer === 'O' ? "Bot's turn" : `Player ${currentPlayer}'s turn`;
    }

    function checkWinner() {
        const winPatterns = [
            [0,1,2], [3,4,5], [6,7,8],
            [0,3,6], [1,4,7], [2,5,8],
            [0,4,8], [2,4,6]
        ];
        return winPatterns.some(pattern => {
            return pattern.every(index => board[index] === currentPlayer);
        });
    }

    function botMove() {
        let move;
        if (difficulty === 'easy') {
            move = getRandomMove();
        } else if (difficulty === 'medium') {
            move = getMediumMove();
        } else {
            move = getBestMove();
        }
        if (move !== null) makeMove(move);
    }

    function getRandomMove() {
        const available = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
        return available[Math.floor(Math.random() * available.length)];
    }

    function getMediumMove() {
        // Try to win or block
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'O';
                if (checkWinnerFor('O')) return i;
                board[i] = null;
            }
        }
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'X';
                if (checkWinnerFor('X')) {
                    board[i] = null;
                    return i;
                }
                board[i] = null;
            }
        }
        return getRandomMove();
    }

    function checkWinnerFor(player) {
        const winPatterns = [
            [0,1,2], [3,4,5], [6,7,8],
            [0,3,6], [1,4,7], [2,5,8],
            [0,4,8], [2,4,6]
        ];
        return winPatterns.some(pattern => pattern.every(index => board[index] === player));
    }

    function getBestMove() {
        // Minimax for hard difficulty
        let bestScore = -Infinity;
        let move = null;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'O';
                let score = minimax(board, 0, false);
                board[i] = null;
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move;
    }

    function minimax(board, depth, isMaximizing) {
        if (checkWinnerFor('O')) return 10 - depth;
        if (checkWinnerFor('X')) return depth - 10;
        if (board.every(cell => cell)) return 0;

        if (isMaximizing) {
            let maxEval = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === null) {
                    board[i] = 'O';
                    let eval = minimax(board, depth + 1, false);
                    board[i] = null;
                    maxEval = Math.max(maxEval, eval);
                }
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === null) {
                    board[i] = 'X';
                    let eval = minimax(board, depth + 1, true);
                    board[i] = null;
                    minEval = Math.min(minEval, eval);
                }
            }
            return minEval;
        }
    }

    function resetGame() {
        board = Array(9).fill(null);
        currentPlayer = 'X';
        isGameActive = true;
        cells.forEach(cell => {
            cell.classList.remove('x', 'o');
        });
        updateStatus();
    }
});