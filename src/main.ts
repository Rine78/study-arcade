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
  isGameOver,
} from './othello/rules'
import {
  type Question,
  isCorrect,
  loadQuestions,
  previewText,
} from './quiz/question'
import { assignQuestions } from './quiz/assign'
import {
  addMistake,
  createMistakeBoard,
  MAX_MISTAKES,
  totalMistakes,
} from './quiz/mistakes'
import { chooseAnswer, chooseMove } from './cpu/cpu'
import { randomInt } from './quiz/random'

function playerName(player: Cell): string {
  return player === BLACK ? '先手(黒)' : '後手(白)'
}

const gameBoard: Cell[][] = createInitialBoard()

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <h1>Study Arcade</h1>
`

const gameEl = document.createElement('div')
gameEl.className = 'game'
app.appendChild(gameEl)

const boardEl = document.createElement('div')
boardEl.className = 'board'
gameEl.appendChild(boardEl)

const sideEl = document.createElement('div')
sideEl.className = 'side'
gameEl.appendChild(sideEl)

const playersEl = document.createElement('div')
playersEl.className = 'players'
sideEl.appendChild(playersEl)

const currentPlayerEl = document.createElement('p')
currentPlayerEl.className = 'status'
sideEl.appendChild(currentPlayerEl)

// ゲームが終わったときだけ表示する「もう一度遊ぶ」ボタン
const restartButtonEl = document.createElement('button')
restartButtonEl.className = 'restart'
restartButtonEl.textContent = 'もう一度遊ぶ'
restartButtonEl.addEventListener('click', () => {
  resetGame()
})
sideEl.appendChild(restartButtonEl)

const questionEl = document.createElement('div')
questionEl.className = 'question'
sideEl.appendChild(questionEl)

let currentPlayer: Cell = BLACK
let message = ''
let selected: [number, number] | null = null

const blackMistakes = createMistakeBoard(gameBoard)
const whiteMistakes = createMistakeBoard(gameBoard)

const questions = await loadQuestions('sample')
const questionBoard = assignQuestions(gameBoard, questions)

let loser: Cell | null = null

const CPU_PLAYER = WHITE
const CPU_ACCURACY = 0.7
// CPU の番になってからマスを選ぶまでの時間(ミリ秒)。直前の解答結果を読む時間を兼ねる
const CPU_SELECT_DELAY = 1500

// 直前の解答(誰が・どの問題に・どれを選んだか)。次にマスが選ばれるまで問題の欄に表示する
type LastAnswer = {
  player: Cell
  question: Question
  choiceIndex: number
}
let lastAnswer: LastAnswer | null = null

function resetGame(): void {
  currentPlayer = BLACK
  message = ''
  selected = null
  loser = null
  lastAnswer = null
  const newGameBoard = createInitialBoard()
  const newBlackMistakes = createMistakeBoard(newGameBoard)
  const newWhiteMistakes = createMistakeBoard(newGameBoard)
  const newQuestionBoard = assignQuestions(newGameBoard, questions)
  for (let i = 0; i < newGameBoard.length; i++) {
    for (let j = 0; j < newGameBoard[i].length; j++) {
      gameBoard[i][j] = newGameBoard[i][j]
      blackMistakes[i][j] = newBlackMistakes[i][j]
      whiteMistakes[i][j] = newWhiteMistakes[i][j]
      questionBoard[i][j] = newQuestionBoard[i][j]
    }
  }
  render()
}

// CPU の番かどうか(CPU の番の間は、人の操作を受け付けない)
function isCpuTurn(): boolean {
  return currentPlayer === CPU_PLAYER
}

function mistakesOf(player: Cell): number[][] {
  return player === BLACK ? blackMistakes : whiteMistakes
}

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

function cpuTurn(board: Cell[][]): void {
  if (loser !== null || currentPlayer !== CPU_PLAYER || isGameOver(board))
    return
  setTimeout(() => {
    const move = chooseMove(board, CPU_PLAYER)
    if (move === null) return
    selected = move
    lastAnswer = null
    render()
    setTimeout(
      () => {
        const [row, col] = move
        const q = questionBoard[row][col]
        if (q === null) return
        answerQuestion(board, row, col, chooseAnswer(q, CPU_ACCURACY))
      },
      randomInt(1000, 3000),
    )
  }, CPU_SELECT_DELAY)
}

function answerQuestion(
  board: Cell[][],
  row: number,
  col: number,
  choiceIndex: number,
): void {
  const q = questionBoard[row][col]
  if (q === null) return
  // 手番が変わる前に、誰の解答かを記録しておく
  lastAnswer = { player: currentPlayer, question: q, choiceIndex }
  if (isCorrect(q, choiceIndex)) {
    placeStone(board, row, col, currentPlayer)
    endTurn(board)
  } else {
    const mistakeBoard = mistakesOf(currentPlayer)
    const count = addMistake(mistakeBoard, row, col)
    if (count < MAX_MISTAKES) {
      message = `誤答(このマスであと${MAX_MISTAKES - count}回誤答で負け)`
    } else {
      loser = currentPlayer
    }
  }
  selected = null
  render()
  cpuTurn(board)
}

function renderStatus(board: Cell[][]): void {
  if (loser !== null) {
    currentPlayerEl.textContent = `${playerName(loser)}の負け(同じマスで${MAX_MISTAKES}回誤答)`
  } else if (isGameOver(board)) {
    const bl = countStones(board, BLACK)
    const wh = countStones(board, WHITE)
    if (bl === wh) {
      currentPlayerEl.textContent = '引き分け'
    } else {
      const winPlayer = bl > wh ? playerName(BLACK) : playerName(WHITE)
      currentPlayerEl.textContent = `${winPlayer}の勝ち`
    }
  } else {
    currentPlayerEl.textContent = `${playerName(currentPlayer)}の番`
    if (isCpuTurn()) {
      currentPlayerEl.textContent += '(考え中…)'
    }
    if (message !== '') {
      currentPlayerEl.textContent += ` ${message}`
    }
  }
}

function renderPlayers(board: Cell[][]): void {
  playersEl.replaceChildren()
  for (const current of [BLACK, WHITE]) {
    const playerEl = document.createElement('div')
    playerEl.className = `player ${current}`
    if (loser === null && !isGameOver(board) && currentPlayer === current) {
      playerEl.classList.add('active')
    }
    playersEl.appendChild(playerEl)
    const stoneEl = document.createElement('span')
    stoneEl.className = `player-stone ${current}`
    playerEl.appendChild(stoneEl)

    const textEl = document.createElement('div')
    playerEl.appendChild(textEl)

    const nameEl = document.createElement('div')
    nameEl.className = 'player-name'
    nameEl.textContent = playerName(current)
    textEl.appendChild(nameEl)

    const infoEl = document.createElement('div')
    infoEl.className = 'player-info'
    infoEl.textContent = `石:${countStones(board, current)}個/誤答回数:${totalMistakes(mistakesOf(current))}回`
    textEl.appendChild(infoEl)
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
        cellEl.classList.add('selected')
      }
      if (
        loser === null &&
        selected === null &&
        !isCpuTurn() &&
        canPlace(board, i, j, currentPlayer)
      ) {
        cellEl.classList.add('placeable')
      }
      const count = mistakesOf(currentPlayer)[i][j]
      if (count > 0 && board[i][j] === EMPTY) {
        const mistakeMark = document.createElement('span')
        mistakeMark.className = 'mistake-mark'
        mistakeMark.textContent = '×'.repeat(count)
        cellEl.appendChild(mistakeMark)
      }
      cellEl.addEventListener('click', () => {
        if (loser !== null) return
        if (selected !== null) return
        if (isCpuTurn()) return
        if (!canPlace(board, i, j, currentPlayer)) return
        selected = [i, j]
        lastAnswer = null
        message = ''
        render()
      })
      if (board[i][j] !== EMPTY) {
        const stoneEl = document.createElement('div')
        stoneEl.className = `stone ${board[i][j]}`
        cellEl.appendChild(stoneEl)
      }
      const question = questionBoard[i][j]
      if (
        loser === null &&
        canPlace(board, i, j, currentPlayer) &&
        question !== null
      ) {
        const previewEl = document.createElement('div')
        previewEl.className = 'preview'
        previewEl.textContent = previewText(question, 6)
        cellEl.appendChild(previewEl)
      }
      container.appendChild(cellEl)
    }
  }
}

// 問題の欄。マスを選んでいれば解答用の問題を、選んでいなければ直前の解答結果を表示する
function renderQuestion(board: Cell[][]): void {
  questionEl.replaceChildren()
  const pos = selected
  if (pos !== null) {
    const [row, col] = pos
    const q = questionBoard[row][col]
    if (q === null) return
    const buttons = renderQuestionBody(q)
    for (let k = 0; k < buttons.length; k++) {
      // CPU が答えている間は、ボタンを押せないようにする
      buttons[k].disabled = isCpuTurn()
      buttons[k].addEventListener('click', () => {
        answerQuestion(board, row, col, k)
      })
    }
    return
  }

  const last = lastAnswer
  if (last === null) return
  const labelEl = document.createElement('p')
  labelEl.className = 'question-label'
  labelEl.textContent = `${playerName(last.player)}の解答`
  questionEl.appendChild(labelEl)
  const buttons = renderQuestionBody(last.question)
  for (let k = 0; k < buttons.length; k++) {
    // 結果の表示なので、どのボタンも押せない
    buttons[k].disabled = true
    if (k === last.choiceIndex) {
      buttons[k].classList.add(
        isCorrect(last.question, k) ? 'correct' : 'wrong',
      )
    }
  }
}

// 問題文と選択肢のボタンを問題の欄に追加し、作ったボタンを返す
function renderQuestionBody(q: Question): HTMLButtonElement[] {
  const questionTextEl = document.createElement('p')
  questionTextEl.className = 'question-text'
  questionTextEl.textContent = q.text
  questionEl.appendChild(questionTextEl)
  const choicesEl = document.createElement('div')
  choicesEl.className = 'choices'
  questionEl.appendChild(choicesEl)
  const buttons: HTMLButtonElement[] = []
  for (let k = 0; k < q.choices.length; k++) {
    const questionButtonEl = document.createElement('button')
    questionButtonEl.className = 'choice'
    questionButtonEl.textContent = q.choices[k]
    choicesEl.appendChild(questionButtonEl)
    buttons.push(questionButtonEl)
  }
  return buttons
}

// ゲームが終わっている(誰かが負けた、またはどちらも置けない)ときだけボタンを表示する
function renderRestart(board: Cell[][]): void {
  restartButtonEl.hidden = loser === null && !isGameOver(board)
}

function render(): void {
  renderBoard(gameBoard, boardEl)
  renderStatus(gameBoard)
  renderQuestion(gameBoard)
  renderPlayers(gameBoard)
  renderRestart(gameBoard)
}

render()
