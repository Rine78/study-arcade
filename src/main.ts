import './style.css'

const BOARD_SIZE = 6

type Cell = 'empty' | 'black' | 'white'
const EMPTY: Cell = 'empty'
const BLACK: Cell = 'black'
const WHITE: Cell = 'white'
const center = BOARD_SIZE / 2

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

function cellToText(cell: Cell): string {
  if (cell === EMPTY) {
    return '・'
  } else if (cell === BLACK) {
    return '●'
  } else {
    return '○'
  }
}

function printBoard(board: Cell[][]): void {
  for (const row of board) {
    let line = ''
    for (const cell of row) {
      line += cellToText(cell)
    }
    console.log(line)
  }
}

function isInside(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE
}

const gameBoard: Cell[][] = createBoard(BOARD_SIZE)

gameBoard[center][center] = WHITE
gameBoard[center - 1][center] = BLACK
gameBoard[center][center - 1] = BLACK
gameBoard[center - 1][center - 1] = WHITE

printBoard(gameBoard)

console.log(isInside(0, 0))
console.log(isInside(-1, 3))
console.log(isInside(2, 6))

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

function renderStatus(): void {
  currentPlayerEl.textContent =
    currentPlayer === BLACK ? '先手の番' : '後手の番'
}

function renderBoard(board: Cell[][], container: HTMLElement): void {
  container.style.gridTemplateColumns = `repeat(${board.length}, var(--cell-size))`
  container.replaceChildren()
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      const cellEl = document.createElement('span')
      cellEl.className = 'cell'
      cellEl.addEventListener('click', () => {
        if (board[i][j] !== EMPTY) {
          return
        }
        board[i][j] = currentPlayer
        currentPlayer = currentPlayer === BLACK ? WHITE : BLACK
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
  renderStatus()
}

renderBoard(gameBoard, boardEl)
