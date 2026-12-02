import './style.css'
import {
  type Cell,
  BLACK,
  WHITE,
  EMPTY,
  opponent,
  hasValidMove,
  placeStone,
  countStones,
  createInitialBoard,
  canPlace,
} from './othello/rules'
import { loadQuestions, previewText } from './quiz/question'
import { assignQuestions } from './quiz/assign'

function playerName(player: Cell): string {
  return player === BLACK ? '先手(黒)' : '後手(白)'
}

const gameBoard: Cell[][] = createInitialBoard()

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

const questions = await loadQuestions('sample')
const questionBoard = assignQuestions(gameBoard, questions)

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
        if (!placeStone(board, i, j, currentPlayer)) {
          return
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
      const question = questionBoard[i][j]
      if (canPlace(board, i, j, currentPlayer) && question !== null) {
        const questionEl = document.createElement('div')
        questionEl.className = 'preview'
        questionEl.textContent = previewText(question, 6)
        cellEl.appendChild(questionEl)
      }
      container.appendChild(cellEl)
    }
  }
  renderStatus(board)
}

renderBoard(gameBoard, boardEl)
