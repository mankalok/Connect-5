document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('board');
    const messageElement = document.getElementById('message');
    const resetBtn = document.getElementById('reset-button');
    const bombModeToggle = document.getElementById('bomb-mode-toggle');
    const bombCountXElement = document.getElementById('bomb-count-X');
    const bombCountOElement = document.getElementById('bomb-count-O');

    const ROWS = 6;
    const COLS = 7;
    let board = [];
    let currentPlayer = 'X';
    let gameOver = false;
    let bombMode = false; // 初始非炸彈模式
    let playerBombs = { 'X': 1, 'O': 1 }; // 每位玩家一顆炸彈

    function initializeGame() {
        board = Array(ROWS).fill(null).map(() => Array(COLS).fill(' '));
        boardElement.innerHTML = ''; // 清空棋盤
        gameOver = false;
        currentPlayer = 'X';
        playerBombs = { 'X': 1, 'O': 1 }; // 重置炸彈
        updateBombCounts();
        
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.addEventListener('click', () => handleCellClick(c)); // 只監聽欄位點擊
                boardElement.appendChild(cell);
            }
        }
        updateMessage();
        renderBoard();
    }

    function renderBoard() {
        const cells = boardElement.children;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cellIndex = r * COLS + c;
                const cell = cells[cellIndex];
                cell.className = 'cell'; // 重置所有 class
                if (board[r][c] === 'X') {
                    cell.classList.add('player-X');
                } else if (board[r][c] === 'O') {
                    cell.classList.add('player-O');
                }
            }
        }
    }

    function updateMessage() {
        if (gameOver) {
            messageElement.textContent = `遊戲結束！玩家 ${currentPlayer} 獲勝！`;
        } else {
            messageElement.innerHTML = `玩家 ${currentPlayer} 的回合 | 剩餘炸彈: <span id="bomb-count-X">${playerBombs['X']}</span> (X) | 剩餘炸彈: <span id="bomb-count-O">${playerBombs['O']}</span> (O)`;
            bombCountXElement.textContent = playerBombs['X'];
            bombCountOElement.textContent = playerBombs['O'];
        }
    }
    
    function updateBombCounts() {
        bombCountXElement.textContent = playerBombs['X'];
        bombCountOElement.textContent = playerBombs['O'];
    }

    function handleCellClick(col) {
        if (gameOver) return;

        if (bombMode) {
            // 炸彈模式
            if (playerBombs[currentPlayer] > 0) {
                if (board[ROWS - 1][col] === ' ') {
                    alert('這一行是空的，不能使用炸彈！');
                    return;
                }
                useBomb(col);
                playerBombs[currentPlayer]--;
                bombMode = false; // 用完炸彈後自動切回投棋模式
            } else {
                alert('你已經沒有炸彈了！');
                return;
            }
        } else {
            // 投棋模式
            let row = dropPiece(col);
            if (row === -1) {
                alert('這一欄已滿，請選擇其他欄位！');
                return;
            }
        }

        renderBoard();
        if (checkWin(board, currentPlayer)) {
            gameOver = true;
            highlightWinningPieces(board, currentPlayer); // 標示獲勝棋子
            updateMessage();
        } else if (isBoardFull()) {
            gameOver = true;
            messageElement.textContent = "平局！";
        } else {
            currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
            updateMessage();
        }
    }

    function dropPiece(col) {
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r][col] === ' ') {
                board[r][col] = currentPlayer;
                return r; // 返回落下的行號
            }
        }
        return -1; // 該欄已滿
    }

    function useBomb(col) {
        // 炸彈邏輯：移除底部的，上面的掉下來
        for (let r = ROWS - 1; r > 0; r--) {
            board[r][col] = board[r - 1][col];
        }
        board[0][col] = ' '; // 最頂部補空
    }

    function checkWin(currentBoard, player) {
        // 檢查橫向
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r][c + 1] === player &&
                    currentBoard[r][c + 2] === player &&
                    currentBoard[r][c + 3] === player) {
                    return true;
                }
            }
        }

        // 檢查縱向
        for (let r = 0; r <= ROWS - 4; r++) {
            for (let c = 0; c < COLS; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r + 1][c] === player &&
                    currentBoard[r + 2][c] === player &&
                    currentBoard[r + 3][c] === player) {
                    return true;
                }
            }
        }

        // 檢查正斜線 (由左下到右上)
        for (let r = 3; r < ROWS; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r - 1][c + 1] === player &&
                    currentBoard[r - 2][c + 2] === player &&
                    currentBoard[r - 3][c + 3] === player) {
                    return true;
                }
            }
        }

        // 檢查反斜線 (由左上到右下)
        for (let r = 0; r <= ROWS - 4; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r + 1][c + 1] === player &&
                    currentBoard[r + 2][c + 2] === player &&
                    currentBoard[r + 3][c + 3] === player) {
                    return true;
                }
            }
        }
        return false;
    }
    
    function highlightWinningPieces(currentBoard, player) {
        // 檢查橫向
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r][c + 1] === player &&
                    currentBoard[r][c + 2] === player &&
                    currentBoard[r][c + 3] === player) {
                    for (let i = 0; i < 4; i++) {
                        const cellIndex = r * COLS + (c + i);
                        boardElement.children[cellIndex].classList.add('winning-piece');
                    }
                    return;
                }
            }
        }

        // 檢查縱向
        for (let r = 0; r <= ROWS - 4; r++) {
            for (let c = 0; c < COLS; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r + 1][c] === player &&
                    currentBoard[r + 2][c] === player &&
                    currentBoard[r + 3][c] === player) {
                    for (let i = 0; i < 4; i++) {
                        const cellIndex = (r + i) * COLS + c;
                        boardElement.children[cellIndex].classList.add('winning-piece');
                    }
                    return;
                }
            }
        }

        // 檢查正斜線 (由左下到右上)
        for (let r = 3; r < ROWS; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r - 1][c + 1] === player &&
                    currentBoard[r - 2][c + 2] === player &&
                    currentBoard[r - 3][c + 3] === player) {
                    for (let i = 0; i < 4; i++) {
                        const cellIndex = (r - i) * COLS + (c + i);
                        boardElement.children[cellIndex].classList.add('winning-piece');
                    }
                    return;
                }
            }
        }

        // 檢查反斜線 (由左上到右下)
        for (let r = 0; r <= ROWS - 4; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                if (currentBoard[r][c] === player &&
                    currentBoard[r + 1][c + 1] === player &&
                    currentBoard[r + 2][c + 2] === player &&
                    currentBoard[r + 3][c + 3] === player) {
                    for (let i = 0; i < 4; i++) {
                        const cellIndex = (r + i) * COLS + (c + i);
                        boardElement.children[cellIndex].classList.add('winning-piece');
                    }
                    return;
                }
            }
        }
    }


    function isBoardFull() {
        return board[0].every(cell => cell !== ' ');
    }

    // 事件監聽
    resetBtn.addEventListener('click', initializeGame);
    bombModeToggle.addEventListener('change', (e) => {
        bombMode = e.target.checked;
        messageElement.textContent = `玩家 ${currentPlayer} 的回合 | ${bombMode ? '炸彈模式已啟用！' : '投棋模式！'}`;
        updateBombCounts();
    });

    initializeGame(); // 初始化遊戲
});