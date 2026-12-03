import { useEffect, useState } from 'react'
import {
  type Cell,
  BLACK,
  WHITE,
  opponent,
  hasValidMove,
  placeStone,
  countStones,
  createInitialBoard,
  canPlace,
  isGameOver,
} from '../othello/rules'
import { type Question, isCorrect, shuffleChoices } from '../quiz/question'
import { assignQuestions } from '../quiz/assign'
import {
  addMistake,
  createMistakeBoard,
  MAX_MISTAKES,
} from '../quiz/mistakes'
import { randomInt } from '../quiz/random'
import { chooseAnswer, chooseMove } from '../cpu/cpu'
import type { GameMode, GameSettings } from '../settings'
import { Board } from '../components/Board'
import { Players } from '../components/Players'
import { CellInfo } from '../components/CellInfo'
import { QuestionPanel } from '../components/QuestionPanel'

// ---------- 定数 ----------

const CPU_PLAYER = WHITE
const CPU_ACCURACY = 0.7
// CPU の番になってからマスを選ぶまでの時間(ミリ秒)。直前の解答結果を読む時間を兼ねる
const CPU_SELECT_DELAY = 1500

// 直前の解答(誰が・どの問題に・どれを選んだか)。次にマスが選ばれるまで表示する
type LastAnswer = {
  player: Cell
  question: Question
  choiceIndex: number
}

// ---------- コンポーネントの外に置く関数(state を使わない、普通の関数) ----------

function playerName(player: Cell, mode: GameMode): string {
  if (mode === 'cpu') {
    return player === BLACK ? 'あなた(黒)' : 'CPU(白)'
  }
  return player === BLACK ? '先手(黒)' : '後手(白)'
}

// 2次元配列を行ごとにコピーする。<T> は「どんな型の要素でもよい」という意味
// (React では state の配列を直接書き換えず、コピーを書き換えて渡すため)
function copyGrid<T>(grid: T[][]): T[][] {
  return grid.map((row) => [...row])
}

// 石を置いた後の手番を決める。相手が置けず自分が置けるなら、相手はパス
function nextTurn(
  board: Cell[][],
  player: Cell,
  mode: GameMode,
): { player: Cell; message: string } {
  const next = opponent(player)
  if (!hasValidMove(board, next) && hasValidMove(board, player)) {
    return { player, message: `${playerName(next, mode)}:パス` }
  }
  return { player: next, message: '' }
}

// 状態の欄に出す文字
function statusText(
  board: Cell[][],
  currentPlayer: Cell,
  message: string,
  loser: Cell | null,
  isCpuTurn: boolean,
  mode: GameMode,
): string {
  if (loser !== null) {
    return `${playerName(loser, mode)}の負け(同じマスで${MAX_MISTAKES}回誤答)`
  }
  if (isGameOver(board)) {
    const bl = countStones(board, BLACK)
    const wh = countStones(board, WHITE)
    if (bl === wh) return '引き分け'
    return `${playerName(bl > wh ? BLACK : WHITE, mode)}の勝ち`
  }
  let text = `${playerName(currentPlayer, mode)}の番`
  if (isCpuTurn) text += '(考え中…)'
  if (message !== '') text += ` ${message}`
  return text
}

// ---------- ゲーム画面のコンポーネント ----------

type GameScreenProps = {
  settings: GameSettings
  questions: Question[]
  onRestart: () => void // 「もう一度遊ぶ」が押されたとき
  onBackToMenu: () => void // 「メニューに戻る」が押されたとき
}

export function GameScreen({
  settings,
  questions,
  onRestart,
  onBackToMenu,
}: GameScreenProps) {
  const { mode } = settings

  // ゲームの状態(初期値を () => ... で渡すと、最初の1回だけ作られる)
  const [board, setBoard] = useState(() => createInitialBoard())
  // 問題の割り当てと選択肢の入れ替えは、ゲーム開始時に1回だけ行う
  // (state なので、ゲームの途中で並びが変わることはない)
  const [questionBoard] = useState(() =>
    assignQuestions(createInitialBoard(), questions).map((row) =>
      row.map((q) => (q === null ? null : shuffleChoices(q))),
    ),
  )
  const [currentPlayer, setCurrentPlayer] = useState<Cell>(BLACK)
  const [selected, setSelected] = useState<[number, number] | null>(null)
  // 情報を表示しているマス(クリックしたマス)
  const [inspected, setInspected] = useState<[number, number] | null>(null)
  const [message, setMessage] = useState('')
  const [loser, setLoser] = useState<Cell | null>(null)
  const [lastAnswer, setLastAnswer] = useState<LastAnswer | null>(null)
  const [blackMistakes, setBlackMistakes] = useState(() =>
    createMistakeBoard(createInitialBoard()),
  )
  const [whiteMistakes, setWhiteMistakes] = useState(() =>
    createMistakeBoard(createInitialBoard()),
  )

  // state から計算できる値(state にはせず、毎回計算する)
  const gameOver = loser !== null || isGameOver(board)
  const isCpuTurn = mode === 'cpu' && !gameOver && currentPlayer === CPU_PLAYER
  const mistakes = currentPlayer === BLACK ? blackMistakes : whiteMistakes
  const setMistakes =
    currentPlayer === BLACK ? setBlackMistakes : setWhiteMistakes
  const name = (player: Cell) => playerName(player, mode)

  // マスを選ぶ(人と CPU で共通)
  function selectCell(row: number, col: number) {
    if (loser !== null) return
    if (selected !== null) return
    if (!canPlace(board, row, col, currentPlayer)) return
    setSelected([row, col])
    setInspected(null)
    setLastAnswer(null)
    setMessage('')
  }

  // 人がマスをクリックしたとき:情報の表示を切り替える(同じマスなら閉じる)
  function handleCellClick(row: number, col: number) {
    if (inspected !== null && inspected[0] === row && inspected[1] === col) {
      setInspected(null)
    } else {
      setInspected([row, col])
    }
  }

  // 問題に答える(人と CPU で共通)
  function answer(choiceIndex: number) {
    if (selected === null) return
    const [row, col] = selected
    const q = questionBoard[row][col]
    if (q === null) return

    // 手番が変わる前に、誰の解答かを記録しておく
    setLastAnswer({ player: currentPlayer, question: q, choiceIndex })
    if (isCorrect(q, choiceIndex)) {
      const nextBoard = copyGrid(board)
      placeStone(nextBoard, row, col, currentPlayer)
      const turn = nextTurn(nextBoard, currentPlayer, mode)
      setBoard(nextBoard)
      setCurrentPlayer(turn.player)
      setMessage(turn.message)
    } else {
      const nextMistakes = copyGrid(mistakes)
      const count = addMistake(nextMistakes, row, col)
      setMistakes(nextMistakes)
      if (count < MAX_MISTAKES) {
        setMessage(`誤答(このマスであと${MAX_MISTAKES - count}回誤答で負け)`)
      } else {
        setLoser(currentPlayer)
      }
    }
    setSelected(null)
    setInspected(null)
  }

  // CPU:自分の番で、まだマスを選んでいなければ、少し待ってからマスを選ぶ
  useEffect(() => {
    if (!isCpuTurn || selected !== null) return
    const id = setTimeout(() => {
      const move = chooseMove(board, CPU_PLAYER)
      if (move !== null) selectCell(move[0], move[1])
    }, CPU_SELECT_DELAY)
    // 片付け:条件が変わったり、画面を離れたりしたら予約を取り消す
    return () => clearTimeout(id)
  }, [isCpuTurn, selected, board])

  // CPU:マスを選んだら、考える時間をおいてから答える
  useEffect(() => {
    if (!isCpuTurn || selected === null) return
    const id = setTimeout(
      () => {
        const q = questionBoard[selected[0]][selected[1]]
        if (q !== null) answer(chooseAnswer(q, CPU_ACCURACY))
      },
      randomInt(1000, 3000),
    )
    return () => clearTimeout(id)
  }, [isCpuTurn, selected])

  // 選んでいるマスの問題(選んでいなければ null)
  const selectedQuestion =
    selected === null ? null : questionBoard[selected[0]][selected[1]]

  return (
    <>
      {/* 画面の左上に「メニューに戻る」を置く */}
      <div className="game-header">
        <button className="back-button" onClick={onBackToMenu}>
          ← メニューに戻る
        </button>
      </div>
      <div className="game">
        <Board
          board={board}
          mistakes={mistakes}
          currentPlayer={currentPlayer}
          selected={selected}
          inspected={inspected}
          playing={loser === null}
          interactive={!isCpuTurn}
          onCellClick={handleCellClick}
        />
        <div className="side">
          <Players
            board={board}
            blackMistakes={blackMistakes}
            whiteMistakes={whiteMistakes}
            activePlayer={gameOver ? null : currentPlayer}
            name={name}
          />
          <p className="status">
            {statusText(board, currentPlayer, message, loser, isCpuTurn, mode)}
          </p>
          {gameOver && (
            <button className="primary-button" onClick={onRestart}>
              もう一度遊ぶ
            </button>
          )}

          {/* 表示の優先順位:解答中の問題 > マスの情報 > 直前の解答結果 */}
          {selectedQuestion !== null && (
            <QuestionPanel
              question={selectedQuestion}
              disabled={isCpuTurn}
              onAnswer={answer}
            />
          )}
          {selectedQuestion === null && inspected !== null && (
            <CellInfo
              row={inspected[0]}
              col={inspected[1]}
              question={questionBoard[inspected[0]][inspected[1]]}
              placeable={
                loser === null &&
                canPlace(board, inspected[0], inspected[1], currentPlayer)
              }
              blackMistakes={blackMistakes[inspected[0]][inspected[1]]}
              whiteMistakes={whiteMistakes[inspected[0]][inspected[1]]}
              name={name}
              onAnswer={() => selectCell(inspected[0], inspected[1])}
            />
          )}
          {selectedQuestion === null && inspected === null && lastAnswer !== null && (
            <QuestionPanel
              label={`${name(lastAnswer.player)}の解答`}
              question={lastAnswer.question}
              disabled={true}
              pickedIndex={lastAnswer.choiceIndex}
            />
          )}
        </div>
      </div>
    </>
  )
}
