const BOARD_SIZE = 15;
const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;

let boardState = [];
let currentPlayer = BLACK;
let gameOver = false;
let turnCount = 0;

const boardElement = document.getElementById('board');
const statusTextElement = document.getElementById('status-text');
const restartBtn = document.getElementById('restart-btn');

// 天元與星位 (15x15標準盤)
const starPoints = [
    [3, 3], [3, 11], [11, 3], [11, 11], [7, 7]
];

function initGame() {
    boardState = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(EMPTY));
    currentPlayer = BLACK;
    gameOver = false;
    turnCount = 0;
    updateStatusText();
    renderBoard();
}

function renderBoard() {
    boardElement.innerHTML = '';
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = row;
            cell.dataset.col = col;

            // 繪製星位標記
            if (starPoints.some(p => p[0] === row && p[1] === col)) {
                const star = document.createElement('div');
                star.classList.add('star-point');
                cell.appendChild(star);
            }

            // 綁定點擊事件
            cell.addEventListener('click', () => handleCellClick(row, col));
            boardElement.appendChild(cell);
        }
    }
}

function handleCellClick(row, col) {
    // 遊戲結束或該位置已有棋子時，禁止落子
    if (gameOver || boardState[row][col] !== EMPTY) {
        return;
    }

    // 記錄狀態增長
    boardState[row][col] = currentPlayer;
    turnCount++;
    
    // UI 直接新增棋子元素 (優化效能，不需整盤重繪)
    const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
    cell.classList.add('has-piece');
    const piece = document.createElement('div');
    piece.classList.add('piece');
    piece.classList.add(currentPlayer === BLACK ? 'black' : 'white');
    cell.appendChild(piece);

    // 判斷勝負
    if (checkWin(row, col, currentPlayer)) {
        gameOver = true;
        updateStatusText(true);
        return;
    }

    // 判斷平手
    if (turnCount === BOARD_SIZE * BOARD_SIZE) {
        gameOver = true;
        statusTextElement.innerHTML = `<span class="draw-text">遊戲結束！平局！</span>`;
        return;
    }

    // 切換玩家
    currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
    updateStatusText();
}

function updateStatusText(isWin = false) {
    if (isWin) {
        const winnerName = currentPlayer === BLACK ? "黑子" : "白子";
        statusTextElement.innerHTML = `<span class="win-text">遊戲結束！${winnerName} 獲勝！🏆</span>`;
    } else {
        const playerName = currentPlayer === BLACK ? "黑子" : "白子";
        const playerClass = currentPlayer === BLACK ? "black-turn" : "white-turn";
        statusTextElement.innerHTML = `當前輪到：<span id="current-player" class="${playerClass}">${playerName}</span>`;
    }
}

function checkWin(row, col, player) {
    // 四個方向: 橫向、縱向、右下斜向、右上斜向
    const directions = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1]
    ];

    for (let [dx, dy] of directions) {
        let count = 1;

        // 向正方向檢查
        let r = row + dx;
        let c = col + dy;
        while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && boardState[r][c] === player) {
            count++;
            r += dx;
            c += dy;
        }

        // 向反方向檢查
        r = row - dx;
        c = col - dy;
        while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && boardState[r][c] === player) {
            count++;
            r -= dx;
            c -= dy;
        }

        // 任一方向連成 5 子即可判定勝利
        if (count >= 5) {
            return true;
        }
    }

    return false;
}

// 重新開始遊戲
restartBtn.addEventListener('click', () => {
    initGame();
});

// 啟動遊戲
initGame();
