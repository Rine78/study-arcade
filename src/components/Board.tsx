import { type Cell, EMPTY, canPlace } from '../othello/rules'
import { Square } from './Square'

type BoardProps = {
  board: Cell[][]
  mistakes: number[][] // 今の手番のプレイヤーの誤答の記録
  currentPlayer: Cell
  selected: [number, number] | null // 問題に答えているマス
  inspected: [number, number] | null // 情報を表示しているマス
  playing: boolean // まだ勝負がついていないか(誰も負けていないか)
  interactive: boolean // 人がマスを選べる状態か(CPU の番なら false)
  onCellClick: (row: number, col: number) => void // マスがクリックされたときに呼ぶ関数
}

// [row, col] がその位置と同じかどうか
function isAt(pos: [number, number] | null, row: number, col: number) {
  return pos !== null && pos[0] === row && pos[1] === col
}

// 盤面全体。マスを CSS グリッドで並べる
export function Board({
  board,
  mistakes,
  currentPlayer,
  selected,
  inspected,
  playing,
  interactive,
  onCellClick,
}: BoardProps) {
  return (
    <div
      className="board"
      style={{ gridTemplateColumns: `repeat(${board.length}, var(--cell-size))` }}
    >
      {board.flatMap((row, i) =>
        row.map((cell, j) => {
          const placeable = playing && canPlace(board, i, j, currentPlayer)
          return (
            <Square
              key={`${i}-${j}`}
              value={cell}
              selected={isAt(selected, i, j)}
              inspected={isAt(inspected, i, j)}
              // 石のない全てのマスをクリックできる(解答中・CPU の番・勝負がついた後は除く)
              clickable={
                interactive && playing && selected === null && cell === EMPTY
              }
              // 解答中でなければ、置けるマスにしるしを付ける
              marked={placeable && selected === null}
              mistakeCount={cell === EMPTY ? mistakes[i][j] : 0}
              onClick={() => onCellClick(i, j)}
            />
          )
        }),
      )}
    </div>
  )
}
