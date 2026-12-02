import './style.css'

const BOARD_SIZE = 6

type Cell = 'empty' | 'black' | 'white'
const EMPTY: Cell = 'empty'
const BLACK: Cell = 'black'
const WHITE: Cell = 'white'
const center = BOARD_SIZE / 2

const DIRECTIONS: [number, number][] = [
  [-1, 0],
  [0, -1],
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, -1],
  [-1, 1],
  [1, -1],
]

function createBoard(size: number): Cell[][] {
  const board: Cell[][] = []
  for (let i = 0; i < size; i++) {
    const row: Cell[] = []
    for (let j = 0; j < size; j++) {
      row.push(EMPTY)
    }
    board.push(row)
  }
  return board
}

function isInside(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE
}

function opponent(player: Cell): Cell {
  return player === BLACK ? WHITE : BLACK
}

function getFlipsInDirection(
  board: Cell[][],
  row: number,
  col: number,
  dr: number,
  dc: number,
  player: Cell,
): [number, number][] {
  const flips: [number, number][] = []
  let r = row + dr
  let c = col + dc
  while (isInside(r, c) && board[r][c] === opponent(player)) {
    flips.push([r, c])
    r += dr
    c += dc
  }
  if (isInside(r, c) && board[r][c] === player) {
    return flips
  } else {
    return []
  }
}

function getFlips(
  board: Cell[][],
  row: number,
  col: number,
  player: Cell,
): [number, number][] {
  if (board[row][col] !== EMPTY) {
    return []
  }
  const flips: [number, number][] = []
  for (const [dr, dc] of DIRECTIONS) {
    flips.push(...getFlipsInDirection(board, row, col, dr, dc, player))
  }
  return flips
}

function hasValidMove(board: Cell[][], player: Cell): boolean {
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (getFlips(board, i, j, player).length > 0) {
        return true
      }
    }
  }
  return false
}

function countStones(board: Cell[][], player: Cell): number {
  let count = 0
  for (const r of board) {
    for (const c of r) {
      if (c === player) {
        count++
      }
    }
  }
  return count
}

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
