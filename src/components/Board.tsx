import { type Cell, EMPTY, canPlace } from '../othello/rules'
import { type Question, previewText } from '../quiz/question'
import { Square } from './Square'

type BoardProps = {
  board: Cell[][]
  questionBoard: (Question | null)[][]
  mistakes: number[][] // 今の手番のプレイヤーの誤答の記録
  currentPlayer: Cell
  selected: [number, number] | null
  playing: boolean // まだ勝負がついていないか(誰も負けていないか)
  interactive: boolean // 人がマスを選べる状態か(CPU の番なら false)
  onSelect: (row: number, col: number) => void // マスがクリックされたときに呼ぶ関数
}

// 盤面全体。マスを CSS グリッドで並べる
export function Board({
  board,
  questionBoard,
  mistakes,
  currentPlayer,
  selected,
  playing,
  interactive,
  onSelect,
}: BoardProps) {
  return (
    <div
      className="board"
      style={{ gridTemplateColumns: `repeat(${board.length}, var(--cell-size))` }}
    >
      {board.flatMap((row, i) =>
        // { } で囲んだので、複数行の処理を書いて、最後に return で JSX を返す
        row.map((cell, j) => {
          const placeable = playing && canPlace(board, i, j, currentPlayer)
          const question = questionBoard[i][j]
          const isSelected =
            selected !== null && selected[0] === i && selected[1] === j
          return (
            <Square
              key={`${i}-${j}`}
              value={cell}
              selected={isSelected}
              clickable={interactive && placeable && selected === null}
              preview={
                placeable && question !== null ? previewText(question, 6) : null
              }
              mistakeCount={cell === EMPTY ? mistakes[i][j] : 0}
              onClick={() => onSelect(i, j)}
            />
          )
        }),
      )}
    </div>
  )
}
