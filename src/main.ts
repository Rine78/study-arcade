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
import { isCorrect, loadQuestions, previewText } from './quiz/question'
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

const questionEl = document.createElement('div')
questionEl.className = 'question'
app.appendChild(questionEl)

let currentPlayer: Cell = BLACK
let message = ''
let selected: [number, number] | null = null

const questions = await loadQuestions('sample')
const questionBoard = assignQuestions(gameBoard, questions)

function endTurn(board: Cell[][]): void {
  currentPlayer = opponent(currentPlayer)
  message = ''
  if (
    !hasValidMove(board, currentPlayer) &&
    hasValidMove(board, opponent(currentPlayer))
  ) {
    message = `${playerName(currentPlayer)}:パス`
    currentPlayer = opponent(currentPlayer)
  }
}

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
      if (selected !== null && selected[0] === i && selected[1] === j) {
        cellEl.className = 'cell selected'
      }
      cellEl.addEventListener('click', () => {
        if (selected !== null) return
        if (!canPlace(board, i, j, currentPlayer)) return
        selected = [i, j]
        message = ''
        render()
      })
      if (board[i][j] !== EMPTY) {
        const stoneEl = document.createElement('div')
        stoneEl.className = `stone ${board[i][j]}`
        cellEl.appendChild(stoneEl)
      }
      const question = questionBoard[i][j]
      if (canPlace(board, i, j, currentPlayer) && question !== null) {
        const previewEl = document.createElement('div')
        previewEl.className = 'preview'
        previewEl.textContent = previewText(question, 6)
        cellEl.appendChild(previewEl)
      }
      container.appendChild(cellEl)
    }
  }
}

function renderQuestion(board: Cell[][]): void {
  questionEl.replaceChildren()
  const pos = selected
  if (pos === null) return
  const q = questionBoard[pos[0]][pos[1]]
  if (q === null) return
  const questionTextEl = document.createElement('div')
  questionTextEl.textContent = q.text
  questionEl.appendChild(questionTextEl)
  for (let k = 0; k < q.choices.length; k++) {
    const questionButtonEl = document.createElement('button')
    questionButtonEl.textContent = q.choices[k]
    questionEl.appendChild(questionButtonEl)
    questionButtonEl.addEventListener('click', () => {
      if (isCorrect(q, k)) {
        const [row, col] = pos
        placeStone(board, row, col, currentPlayer)
        selected = null
        endTurn(board)
      } else {
        message = '不正解'
        selected = null
      }
      render()
    })
  }
}

function render(): void {
  renderBoard(gameBoard, boardEl)
  renderStatus(gameBoard)
  renderQuestion(gameBoard)
}

render()
