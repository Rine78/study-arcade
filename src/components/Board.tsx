import type { Cell } from '../othello/rules'
import { Square } from './Square'

type BoardProps = {
  board: Cell[][]
}

// 盤面全体。マスを CSS グリッドで並べる
export function Board({ board }: BoardProps) {
  return (
    <div
      className="board"
      style={{ gridTemplateColumns: `repeat(${board.length}, var(--cell-size))` }}
    >
      {/* 2次元の盤面を、1列に並んだマスの配列にして表示する(折り返しは CSS グリッドが行う) */}
      {board.flatMap((row, i) =>
        row.map((cell, j) => <Square key={`${i}-${j}`} value={cell} />),
      )}
    </div>
  )
}
