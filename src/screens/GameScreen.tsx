import { useState } from 'react'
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
import { type Question, isCorrect } from '../quiz/question'
import { assignQuestions } from '../quiz/assign'
import {
  addMistake,
  createMistakeBoard,
  MAX_MISTAKES,
} from '../quiz/mistakes'
import { Board } from '../components/Board'
import { QuestionPanel } from '../components/QuestionPanel'

// ---------- コンポーネントの外に置く関数(state を使わない、普通の関数) ----------

function playerName(player: Cell): string {
  return player === BLACK ? '先手(黒)' : '後手(白)'
}

// 2次元配列を行ごとにコピーする。<T> は「どんな型の要素でもよい」という意味
// (React では state の配列を直接書き換えず、コピーを書き換えて渡すため)
function copyGrid<T>(grid: T[][]): T[][] {
  return grid.map((row) => [...row])
}

// 石を置いた後の手番を決める。相手が置けず自分が置けるなら、相手はパス
// (main.ts の endTurn と同じ判定。こちらは変数を書き換えず、結果を返す)
function nextTurn(
  board: Cell[][],
  player: Cell,
): { player: Cell; message: string } {
  const next = opponent(player)
  if (!hasValidMove(board, next) && hasValidMove(board, player)) {
    return { player, message: `${playerName(next)}:パス` }
  }
  return { player: next, message: '' }
}

// 状態の欄に出す文字(main.ts の renderStatus と同じ内容)
function statusText(
  board: Cell[][],
  currentPlayer: Cell,
  message: string,
  loser: Cell | null,
): string {
  if (loser !== null) {
    return `${playerName(loser)}の負け(同じマスで${MAX_MISTAKES}回誤答)`
  }
  if (isGameOver(board)) {
    const bl = countStones(board, BLACK)
    const wh = countStones(board, WHITE)
    if (bl === wh) return '引き分け'
    return `${playerName(bl > wh ? BLACK : WHITE)}の勝ち`
  }
  const base = `${playerName(currentPlayer)}の番`
  return message === '' ? base : `${base} ${message}`
}

// ---------- ゲーム画面のコンポーネント ----------

type GameScreenProps = {
  questions: Question[]
}

export function GameScreen({ questions }: GameScreenProps) {
  // ゲームの状態。main.ts の let / const の変数が、ここでは state になる
  // (初期値を () => ... で渡すと、最初の1回だけ作られる)
  const [board, setBoard] = useState(() => createInitialBoard())
  const [questionBoard] = useState(() =>
    assignQuestions(createInitialBoard(), questions),
  )
  const [currentPlayer, setCurrentPlayer] = useState<Cell>(BLACK)
  const [selected, setSelected] = useState<[number, number] | null>(null)
  const [message, setMessage] = useState('')
  const [loser, setLoser] = useState<Cell | null>(null)
  const [blackMistakes, setBlackMistakes] = useState(() =>
    createMistakeBoard(createInitialBoard()),
  )
  const [whiteMistakes, setWhiteMistakes] = useState(() =>
    createMistakeBoard(createInitialBoard()),
  )

  // 今の手番のプレイヤーの誤答の記録と、それを変える set 関数
  // (main.ts の mistakesOf(currentPlayer) に当たる)
  const mistakes = currentPlayer === BLACK ? blackMistakes : whiteMistakes
  const setMistakes =
    currentPlayer === BLACK ? setBlackMistakes : setWhiteMistakes

  // マスがクリックされたとき(main.ts のマスの click 処理に当たる)
  function handleSelect(row: number, col: number) {
    if (loser !== null) return
    if (selected !== null) return
    if (!canPlace(board, row, col, currentPlayer)) return
    setSelected([row, col])
    setMessage('')
  }

  // 選択肢が押されたとき(main.ts の answerQuestion に当たる)
  function handleAnswer(choiceIndex: number) {
    if (selected === null) return
    const [row, col] = selected
    const q = questionBoard[row][col]
    if (q === null) return

    if (isCorrect(q, choiceIndex)) {
      // 盤面のコピーに石を置き、新しい盤面として state に入れる
      const nextBoard = copyGrid(board)
      placeStone(nextBoard, row, col, currentPlayer)
      const turn = nextTurn(nextBoard, currentPlayer)
      setBoard(nextBoard)
      setCurrentPlayer(turn.player)
      setMessage(turn.message)
    } else {
      // 誤答の記録も、コピーを書き換えてから state に入れる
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
  }

  // 選んでいるマスの問題(選んでいなければ null)
  const selectedQuestion =
    selected === null ? null : questionBoard[selected[0]][selected[1]]

  // ここから下が画面。state が変わるたびに、React がこの関数を呼び直して画面を作り直す
  return (
    <div className="game">
      <Board
        board={board}
        questionBoard={questionBoard}
        mistakes={mistakes}
        currentPlayer={currentPlayer}
        selected={selected}
        playing={loser === null}
        onSelect={handleSelect}
      />
      <div className="side">
        <p className="status">
          {statusText(board, currentPlayer, message, loser)}
        </p>
        {selectedQuestion !== null && (
          <QuestionPanel question={selectedQuestion} onAnswer={handleAnswer} />
        )}
      </div>
    </div>
  )
}
