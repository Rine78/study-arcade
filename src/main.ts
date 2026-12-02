import './style.css'
import {
  type Cell,
  BOARD_SIZE,
  BLACK,
  WHITE,
  EMPTY,
  center,
  opponent,
  createBoard,
  hasValidMove,
  getFlips,
  countStones,
} from './othello/rules'

function playerName(player: Cell): string {
  return player === BLACK ? '先手(黒)' : '後手(白)'
}

const gameBoard: Cell[][] = createBoard(BOARD_SIZE)

gameBoard[center][center] = WHITE
gameBoard[center - 1][center] = BLACK
gameBoard[center][center - 1] = BLACK
gameBoard[center - 1][center - 1] = WHITE

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <h1>Study Arcade</h1>
`

const boardEl = document.createElement('div')
boardEl.className = 'board'
app.appendChild(boardEl)

const currentPlayerEl = document.createElement('h2')
app.appendChild(currentPlayerEl)

let currentPlayer: Cell = BLACK
let message = ''

function renderStatus(board: Cell[][]): void {
  if (!hasValidMove(board, BLACK) && !hasValidMove(board, WHITE)) {
    const bl = countStones(board, BLACK)
    const wh = countStones(board, WHITE)
    currentPlayerEl.textContent = `${playerName(BLACK)}/${bl}個 ${playerName(WHITE)}/${wh}個`
    if (bl === wh) {
      currentPlayerEl.textContent += ' 引き分け'
    } else {
      const winPlayer = bl > wh ? playerName(BLACK) : playerName(WHITE)
      currentPlayerEl.textContent += ` ${winPlayer}の勝ち`
    }
  } else {
    currentPlayerEl.textContent = `${playerName(currentPlayer)}の番`
    if (message !== '') {
      currentPlayerEl.textContent += ` ${message}`
    }
  }
}

function renderBoard(board: Cell[][], container: HTMLElement): void {
  container.style.gridTemplateColumns = `repeat(${board.length}, var(--cell-size))`
  container.replaceChildren()
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      const cellEl = document.createElement('span')
      cellEl.className = 'cell'
      cellEl.addEventListener('click', () => {
        const flips = getFlips(board, i, j, currentPlayer)
        if (flips.length === 0) {
          return
        }
        board[i][j] = currentPlayer
        for (const [r, c] of flips) {
          board[r][c] = currentPlayer
        }
        currentPlayer = opponent(currentPlayer)
        message = ''
        if (
          !hasValidMove(board, currentPlayer) &&
          hasValidMove(board, opponent(currentPlayer))
        ) {
          message = `${playerName(currentPlayer)}:パス`
          currentPlayer = opponent(currentPlayer)
        }
        renderBoard(board, container)
      })
      if (board[i][j] !== EMPTY) {
        const stoneEl = document.createElement('div')
        stoneEl.className = `stone ${board[i][j]}`
        cellEl.appendChild(stoneEl)
      }
      container.appendChild(cellEl)
    }
  }
  renderStatus(board)
}

renderBoard(gameBoard, boardEl)
